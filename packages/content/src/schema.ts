/* The shape of everything in library/. Rules that need more than one field are in check.ts. Design: docs/PLAN.md section 5. */
import { z } from 'zod';
import { RHYMES, TONES } from './rhymes.ts';

const Id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Mã chỉ gồm chữ thường không dấu, số và dấu gạch ngang');
/* Accented letters can be stored in two ways that look the same; everything is kept in one of them so texts can be compared. */
const Text = z.string().normalize('NFC').trim().min(1, 'Chưa có nội dung');
const Names = z.strictObject({ vi: Text, en: Text });
const Range = z.tuple([z.number().int().min(0), z.number().int().min(1)]).refine(([a, b]) => a <= b, 'Số đầu phải nhỏ hơn hoặc bằng số sau');

export const GAMES = ['load-the-boat', 'lantern-pairs', 'bridge-builder', 'market-stall', 'sort-baskets', 'treasure-path', 'odd-one-out', 'balance-scale', 'missing-piece', 'catch-by-ear'] as const;
export type GameName = (typeof GAMES)[number];

/* ---------- subjects, programs, sets ---------- */
/** sheet: a worksheet of a review or a test; ordinary lessons have none. */
export const STOP_KINDS = ['warm-up', 'learn', 'practice', 'read', 'comprehension', 'game', 'sheet', 'finish'] as const;
const Kind = z.enum(STOP_KINDS);
/** opening, then the cycle repeated min to max times, then middle (may be left out when optional), then closing. */
export const Structure = z.strictObject({
  opening: z.array(Kind),
  cycle: z.strictObject({ stops: z.array(Kind).min(1), min: z.number().int().min(1), max: z.number().int().min(1) }),
  middle: z.strictObject({ stops: z.array(Kind).min(1), optional: z.boolean() }).optional(),
  closing: z.array(Kind),
});
export const DEFAULT_STRUCTURE: Structure = { opening: ['warm-up'], cycle: { stops: ['learn', 'practice'], min: 2, max: 3 }, closing: ['game', 'game', 'finish'] };

export const Subject = z.strictObject({
  id: Id, names: Names, order: z.number().int(),
  uiLanguage: z.enum(['vi', 'en']), speechLanguage: z.string().regex(/^[a-z]{2}-[A-Z]{2}$/, 'Ví dụ: vi-VN'),
  color: z.enum(['sky', 'berry', 'grass', 'sun', 'orange', 'grape']), icon: Id,
  structure: Structure.optional(),
  /** The games this subject may use. All of them when left out. */
  games: z.array(z.enum(GAMES)).min(2).optional(),
  /** Pictures that stand along the road of this subject. */
  decor: z.array(Id).min(1).optional(),
  skills: z.array(z.strictObject({ id: Id, label: Names })).min(1),
});
/** A rhyme (vần) as it is written without a tone: "an", "uyên". */
const Rhyme = z.string().normalize('NFC').refine(r => RHYMES.has(r), { error: issue => `"${String(issue.input)}" không phải một vần tiếng Việt. Vần viết bằng chữ thường, không có dấu thanh, ví dụ "an"` });
const Rhymes = z.array(Rhyme).refine(all => new Set(all).size === all.length, 'Có vần ghi hai lần');
/** Limits for children who are just learning to read. A program without this block is not checked word by word. */
export const Reading = z.strictObject({
  /** New words on the word cards, and how many syllables one word may have. */
  words: Range, wordSyllables: z.number().int().min(1),
  /** Length of the passage, and words in it that are explained instead of learnt. */
  sentences: Range.optional(), syllables: Range, maxNewWords: z.number().int().min(0),
  /** Questions about the passage. pictureAnswers: every answer needs a picture. */
  questions: Range, pictureAnswers: z.boolean(),
  /** known: what a child can read before the first rhyme lesson. order: the rhymes in the order in which they are taught; empty while nobody has decided it. */
  rhymes: z.strictObject({ known: Rhymes, order: Rhymes }).optional(),
});
export const Program = z.strictObject({
  id: Id, names: Names, order: z.number().int(), ages: Range, maxMinutes: z.number().int().min(1),
  structure: Structure.optional(), reading: Reading.optional(),
});
export const LessonSet = z.strictObject({
  id: Id, name: Text, createdAt: z.iso.date(),
  source: z.discriminatedUnion('type', [
    z.strictObject({ type: z.literal('file'), files: z.array(Text).min(1) }),
    z.strictObject({ type: z.literal('description'), text: Text }),
  ]),
});

/* ---------- activities ---------- */
/** text is seen; speech is what the voice reads when that differs ("năm cộng hai" for "5 + 2"); audio is a recording that replaces the voice. */
export const Block = z.strictObject({ text: Text, speech: Text.nullish(), audio: z.string().regex(/^[\w-]+\.(mp3|m4a|ogg|wav)$/, 'Tên file âm thanh chưa đúng').nullish(), image: Id.nullish() });
const Option = z.strictObject({ id: Id, text: Text.nullish(), speech: Text.nullish(), images: z.array(Id).min(1).nullish(), label: Text.nullish() })
  .refine(o => o.text || o.images, 'Lựa chọn cần có chữ hoặc hình').refine(o => o.text || o.label, 'Lựa chọn chỉ có hình cần thêm label cho trình đọc màn hình');
const hints = z.array(Text).min(1, 'Câu hỏi chưa có gợi ý');
/** Only a test may leave its hints out; check.ts looks after that. */
const helps = z.array(Text).default([]);
const Question = { id: Id, skill: Id, hints: helps };
/** A side with an image shows only the picture; its text is then the name for screen readers. */
const Pair = z.strictObject({ id: Id, skill: Id, a: Block, b: Block, praise: Text.nullish(), hint: Text.nullish() });
const activity = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => z.strictObject({ id: Id, type: z.literal(type), instruction: Block, praise: Text.nullish(), ...shape });

/** groups: baskets drawn next to the question, with a plus sign between them only when the question is a sum. reveal: picture shown after the right answer. quote: the sentence to read again after a wrong answer. */
const Groups = z.strictObject({ image: Id, counts: z.array(z.number().int().min(1).max(10)).min(1).max(3) });
const choice = { items: z.array(z.strictObject({ ...Question, prompt: Block, groups: Groups.nullish(), options: z.array(Option).min(2).max(4), answer: Id, reveal: Id.nullish(), quote: Text.nullish(), praise: Text.nullish() })).min(1) };
const Choose = activity('choose', choice);
const ListenChoose = activity('listen-choose', choice);
/** prompt replaces the instruction when every question needs its own words. */
const ownPrompt = Block.nullish();
/** have, total and image draw a tray that is partly full. */
const DragDrop = activity('drag-drop', { items: z.array(z.strictObject({ ...Question, prompt: ownPrompt, before: z.string().normalize('NFC'), after: z.string().normalize('NFC'), pieces: z.array(Text).min(2).max(5), answer: Text, have: z.number().int().min(0).nullish(), total: z.number().int().min(1).nullish(), image: Id.nullish(), praise: Text.nullish() })).min(1) });
const Match = activity('match', { items: z.array(Pair).min(2).max(6), hints: helps });
/** pieces are in the right order here; the player shuffles them. */
const Order = activity('order', { items: z.array(z.strictObject({ ...Question, prompt: ownPrompt, pieces: z.array(Text).min(2).max(8), images: z.array(Id).nullish(), praise: Text.nullish() })).min(1) });

const TapCount = activity('tap-count', { image: Id, count: z.number().int().min(1).max(10) });
/** owners: who stands next to each basket. */
const MergeGroups = activity('merge-groups', { image: Id, owners: z.tuple([Id, Id]).nullish(), a: z.number().int().min(1).max(10), b: z.number().int().min(1).max(10) });
const NumberLine = activity('number-line', { from: z.number().int().min(0), by: z.number().int().min(1).max(10, 'Ếch nhảy tối đa 10 bước, xa hơn thì chạy ra ngoài tia số'), max: z.number().int().min(5).max(20) });
const PictureExplore = activity('picture-explore', { scene: Id, spots: z.array(z.strictObject({ word: Text, x: z.number().min(0).max(100), y: z.number().min(0).max(100) })).min(2).max(8) });
const WordCards = activity('word-cards', { words: z.array(z.strictObject({ text: Text, image: Id, note: Text.nullish(), audio: Block.shape.audio })).min(1) });
/** A rhyme, then words that hold it. The voice reads the rhyme and whole words; spelling is what the child does. */
const RhymeCards = activity('rhyme-cards', { rhymes: z.array(z.strictObject({ text: Rhyme, speech: Text.nullish(), audio: Block.shape.audio, words: z.array(z.strictObject({ text: Text, image: Id, speech: Text.nullish(), audio: Block.shape.audio })).min(2, 'Mỗi vần cần ít nhất 2 từ').max(6, 'Mỗi vần tối đa 6 từ') })).min(1).max(3, 'Mỗi lượt học tối đa 3 vần') });
/** The child hears a word and puts it together. A part that is left out already stands in its place. */
const BuildWord = activity('build-word', { items: z.array(z.strictObject({ ...Question, word: Text, image: Id, speech: Text.nullish(), audio: Block.shape.audio, onsets: z.array(z.string().min(1)).min(2).max(4).nullish(), rhymes: z.array(Rhyme).min(2).max(4), tones: z.array(z.enum(TONES)).min(2).max(6).nullish(), praise: Text.nullish() })).min(1) });
/* ----- worksheets. A word with a slip in it is never shown, not even after a wrong try. ----- */
/** Two columns that are joined by lines: two syllables to a word, or two halves to a sentence. The pictures appear when a pair is found. */
const Columns = activity('columns', { look: z.enum(['words', 'sentences']), items: z.array(z.strictObject({ id: Id, skill: Id, a: Text, b: Text, images: z.array(Id).min(1).max(3) })).min(2).max(4), hints: helps });
/** The same few letters for the beginning of several words. rule stands on a note above them. */
const FillLetters = activity('fill-letters', { letters: z.array(z.string().min(1)).min(2).max(3), rule: Text.nullish(), items: z.array(z.strictObject({ ...Question, word: Text, image: Id })).min(2).max(4) });
const Shown = z.strictObject({ word: Text, image: Id });
/** One part of a word is changed and it becomes the word of the second picture. choices: the words the tiles make, the right one among them. */
const SwapPart = activity('swap-part', { part: z.enum(['onset', 'rhyme', 'tone']), items: z.array(z.strictObject({ id: Id, skill: Id, from: Shown, to: Shown, choices: z.array(Text).min(2).max(3) })).min(1) });
const SentenceCards = activity('sentence-cards', { sentences: z.array(z.strictObject({ text: Text, images: z.array(Id).min(1), audio: Block.shape.audio })).min(1) });
const Passage = activity('passage', { scene: Id.nullish(), sentences: z.array(Text).min(1) });
const OpenQuestion = activity('open-question', { suggestions: z.array(Text).nullish() });

const game = <T extends GameName, S extends z.ZodRawShape>(template: T, shape: S) => z.strictObject({ id: Id, type: z.literal('game'), template: z.literal(template), instruction: Block, praise: Text.nullish(), hints, ...shape });
/** Most games are three rounds. hints of a round replace those of the game, for a round that asks for something else (from big to small, for example). */
const rounds = <S extends z.ZodRawShape>(name: string, shape: S) => z.array(z.strictObject({ id: Id, skill: Id, prompt: Block, ...shape, hints: hints.nullish() })).length(3, `Game ${name} cần đúng 3 lượt`);
const Game = z.discriminatedUnion('template', [
  /* sum: the baskets on the boat must add up to the goal. pick: exactly the things named in the goal must be on the boat. */
  game('load-the-boat', { rower: Id.nullish(), items: z.array(z.discriminatedUnion('mode', [
    z.strictObject({ id: Id, skill: Id, mode: z.literal('sum'), prompt: Block, image: Id, unit: Text, goal: z.number().int().min(1), choices: z.array(z.number().int().min(1)).min(3).max(6) }),
    z.strictObject({ id: Id, skill: Id, mode: z.literal('pick'), prompt: Block, goal: z.array(Text).min(1), choices: z.array(z.strictObject({ text: Text, image: Id })).min(3).max(6) }),
  ])).length(3, 'Game thuyền cần đúng 3 lượt') }),
  game('lantern-pairs', { items: z.array(Pair).min(4).max(6) }),
  game('bridge-builder', { items: rounds('bắc cầu', { pieces: z.array(Text).min(3).max(6) }) }),
  /* want: how many of it the customer asks for; 0 is there to be left on the shelf. */
  game('market-stall', { items: rounds('quầy hàng', { customer: Id.nullish(), goods: z.array(z.strictObject({ text: Text, image: Id, want: z.number().int().min(0).max(10) })).min(2).max(4) }) }),
  /* The things come one after another, in an order of the player's own. basket: the id of the basket where it belongs. */
  game('sort-baskets', { baskets: z.array(z.strictObject({ id: Id, text: Text.max(20, 'Tên giỏ dài quá 20 chữ'), image: Id.nullish() })).min(2).max(3), items: z.array(z.strictObject({ id: Id, skill: Id, thing: Block, basket: Id, hint: Text.nullish() })).min(6).max(9) }),
  /* Rows of tiles up to the treasure; in every row one tile is right. start: the stone where the child already stands. */
  game('treasure-path', { items: rounds('tìm đường', { start: Block.nullish(), steps: z.array(z.strictObject({ right: Block, wrong: z.array(Block).min(1).max(2) })).min(3).max(4) }) }),
  /* First the thing that does not belong, then why. odd is the text of that thing, reason is one of the reasons. */
  game('odd-one-out', { items: rounds('ai lạc đàn', { things: z.array(Block).min(3).max(5), odd: Text, reasons: z.array(Text.max(60, 'Lý do dài quá 60 chữ')).min(2).max(3), reason: Text }) }),
  /* left: one or two baskets that stay. right: how many the other side holds before the child begins. */
  game('balance-scale', { items: rounds('cân thăng bằng', { image: Id, unit: Text, left: z.array(z.number().int().min(1).max(10)).min(1).max(2), right: z.number().int().min(0).max(10) }) }),
  /* A train with one wagon missing. cells are complete here; gap tells which one the child has to find. image: a picture of what the train says. */
  game('missing-piece', { items: rounds('mảnh còn thiếu', { image: Id.nullish(), cells: z.array(Block).min(3).max(6), gap: z.number().int().min(0).max(5), others: z.array(Block).min(1).max(3) }) }),
  /* The prompt is only heard, never shown. answer is the text of one of the things that float by. */
  game('catch-by-ear', { things: z.array(Block).min(4).max(6), items: z.array(z.strictObject({ id: Id, skill: Id, prompt: Block, answer: Text, hint: Text.nullish() })).min(4).max(6) }),
]);
const Finish = activity('finish', { effort: Text, badge: Text, cast: z.array(Id).min(1).max(4) });

export const Activity = z.union([z.discriminatedUnion('type', [Choose, ListenChoose, DragDrop, Match, Order, TapCount, MergeGroups, NumberLine, PictureExplore, WordCards, RhymeCards, BuildWord, Columns, FillLetters, SwapPart, SentenceCards, Passage, OpenQuestion, Finish]), Game]);

/* ---------- lesson ---------- */
export const Lesson = z.strictObject({
  schemaVersion: z.literal(1), id: Id, subject: Id, program: Id, setId: Id, order: z.number().int().min(1),
  status: z.enum(['draft', 'published']),
  title: Text.max(40, 'Tên bài dài quá 40 chữ'), description: Text, cover: Id, ages: Range, objective: Text,
  curriculumRef: z.strictObject({ source: Text, text: Text.nullable(), verified: z.boolean() }),
  skillTags: z.array(Id).min(1), durationMinutes: z.number().int().min(1),
  /** Left out in an ordinary lesson. review: goes over earlier lessons, with hints. test: the same without hints. Their rules are in forms.ts. */
  form: z.enum(['review', 'test']).optional(),
  /** Ids of the lessons that a review or a test goes over. */
  reviews: z.array(Id).min(1).optional(),
  /** The worksheets that are done in one go, with the minutes they take. The finish line belongs to none of them. */
  parts: z.array(z.strictObject({ title: Text.max(24, 'Tên buổi dài quá 24 chữ'), minutes: z.number().int().min(1), stops: z.array(Id).min(1) })).min(1).optional(),
  /** Words in the sentences or passage that the child has not learnt yet, each with a picture or an explanation. */
  newWords: z.array(z.strictObject({ text: Text, note: Text.nullish(), image: Id.nullish() })).optional(),
  stops: z.array(z.strictObject({ id: Id, kind: Kind, title: Text.max(30, 'Tên chặng dài quá 30 chữ'), icon: Id, activities: z.array(Activity).min(1) })).min(3),
});

/** Something seen, heard or both. */
export type Block = z.infer<typeof Block>;
export type StopKind = z.infer<typeof Kind>;
export type Structure = z.infer<typeof Structure>;
export type Subject = z.infer<typeof Subject>;
export type Program = z.infer<typeof Program>;
export type LessonSet = z.infer<typeof LessonSet>;
export type Activity = z.infer<typeof Activity>;
export type Lesson = z.infer<typeof Lesson>;
