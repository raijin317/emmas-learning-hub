/* The rules a lesson must pass before a child can see it. Messages are written for the person who prepares lessons. */
import { z } from 'zod';
import { vi } from 'zod/locales';
import { DEFAULT_STRUCTURE, Lesson, type Activity, type Program, type StopKind, type Structure, type Subject } from './schema.ts';
import { PLANK } from './edits.ts';
import { exercisesOf, scoredItems } from './items.ts';
import { joined, namesOf, ONSETS, partsFor, partsOf, rhymesOf } from './rhymes.ts';
import { checkSums } from './sums.ts';
import { countSentences, looksVietnamese, syllables, texts } from './text.ts';

export interface Issue { where: string; message: string }
export interface Context {
  subject: Subject;
  program: Program;
  /** Names that can be drawn. */
  pictures: ReadonlySet<string>; covers: ReadonlySet<string>; scenes: ReadonlySet<string>;
  /** Syllables taught by earlier lessons of the same program, each with the lesson that taught it. */
  learnt: ReadonlyMap<string, string>;
  /** Rhymes taught by earlier lessons of the same program, each with the lesson that taught it. */
  rhymes: ReadonlyMap<string, string>;
  /** Recordings that lie next to the lesson. */
  audio: ReadonlySet<string>;
}

const vietnamese = vi().localeError;
/** Runs a schema and reports problems in Vietnamese. */
export function parse<T extends z.ZodType>(schema: T, data: unknown): { data: z.output<T>; issues: [] } | { data: null; issues: Issue[] } {
  const r = schema.safeParse(data, { error: vietnamese });
  return r.success ? { data: r.data, issues: [] } : { data: null, issues: r.error.issues.map(i => ({ where: i.path.join('.') || 'cả file', message: i.message })) };
}

const KIND_NAMES: Record<StopKind, string> = { 'warm-up': 'Khởi động', learn: 'Học', practice: 'Luyện tập', read: 'Đọc', comprehension: 'Hiểu bài', game: 'Trò chơi', finish: 'Về đích' };
const road = (kinds: readonly StopKind[]) => kinds.map(k => KIND_NAMES[k]).join(' → ');

/** Every road a structure allows, from the shortest to the longest. */
export function roads(s: Structure): StopKind[][] {
  const all: StopKind[][] = [];
  for (let n = s.cycle.min; n <= s.cycle.max; n++) for (const middle of s.middle ? (s.middle.optional ? [[], s.middle.stops] : [s.middle.stops]) : [[]])
    all.push([...s.opening, ...Array.from({ length: n }, () => s.cycle.stops).flat(), ...middle, ...s.closing]);
  return all;
}
export const structureOf = (subject: Subject, program: Program): Structure => program.structure ?? subject.structure ?? DEFAULT_STRUCTURE;

/* Which activities may stand at which stop. */
const ALLOWED: Record<StopKind, readonly Activity['type'][]> = {
  'warm-up': ['tap-count', 'picture-explore', 'word-cards', 'choose', 'listen-choose', 'match'],
  learn: ['tap-count', 'merge-groups', 'number-line', 'picture-explore', 'word-cards', 'rhyme-cards', 'sentence-cards'],
  practice: ['choose', 'listen-choose', 'drag-drop', 'match', 'order', 'build-word', 'open-question'],
  read: ['passage'], comprehension: ['choose', 'open-question'], game: ['game'], finish: ['finish'],
};

const repeated = (list: readonly string[]) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
function canAddUp(goal: number, numbers: readonly number[]): boolean {
  let sums = new Set([0]);
  for (const n of numbers) sums = new Set([...sums, ...[...sums].map(s => s + n)]);
  return sums.has(goal);
}

export function checkLesson(data: unknown, ctx: Context): { lesson: Lesson | null; issues: Issue[] } {
  const parsed = parse(Lesson, data);
  if (!parsed.data) return { lesson: null, issues: parsed.issues };
  const lesson = parsed.data, issues: Issue[] = [], say = (where: string, message: string) => { issues.push({ where, message }); };
  const { subject, program } = ctx, kinds = lesson.stops.map(s => s.kind), structure = structureOf(subject, program);

  /* ----- road ----- */
  const allowed = roads(structure);
  if (!allowed.some(r => r.length === kinds.length && r.every((k, i) => k === kinds[i]))) say('stops', `Đường đi chưa đúng. Bài đang là: ${road(kinds)}. Được phép: ${allowed.map(road).join(' | ')}`);
  lesson.stops.forEach((s, i) => { if (s.kind === 'learn' && kinds[i + 1] !== 'practice') say(`stops.${i}`, `Sau chặng Học "${s.title}" phải là một chặng Luyện tập`); });
  const templates = lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'game' ? [a.template] : [])));
  if (templates.length && !allowed.some(r => r.includes('game'))) say('stops', 'Chương trình này không có trò chơi');
  for (const t of repeated(templates)) say('stops', `Hai trò chơi phải khác loại, "${t}" đang dùng hai lần`);
  for (const t of new Set(templates)) if (subject.games && !subject.games.includes(t)) say('stops', `Môn ${subject.names.vi} không dùng trò chơi "${t}". Được dùng: ${subject.games.join(', ')}`);

  /* ----- names and ids ----- */
  const ids = lesson.stops.flatMap(s => [s.id, ...s.activities.flatMap(a => [a.id, ...('items' in a ? a.items.map(i => i.id) : [])])]);
  for (const id of repeated(ids)) say('stops', `Mã "${id}" bị dùng hai lần trong bài`);
  const declared = new Set(subject.skills.map(s => s.id)), used = new Set(scoredItems(lesson).map(i => i.skill));
  for (const skill of new Set([...lesson.skillTags, ...used])) if (!declared.has(skill)) say('skillTags', `Kỹ năng "${skill}" chưa khai báo trong môn ${subject.names.vi}`);
  for (const skill of used) if (!lesson.skillTags.includes(skill)) say('skillTags', `Bài có câu hỏi về "${skill}" nhưng skillTags chưa ghi`);
  for (const skill of lesson.skillTags) if (declared.has(skill) && !used.has(skill)) say('skillTags', `skillTags ghi "${skill}" nhưng không có câu hỏi nào`);

  /* ----- each activity ----- */
  if (!ctx.covers.has(lesson.cover)) say('cover', `Chưa có ảnh bìa "${lesson.cover}"`);
  /* Every place where a name can stand, found by its field name, so a new activity cannot be forgotten here. */
  for (const [where, value] of texts(lesson)) {
    if (/\.(image|icon|reveal|rower|customer)$|\.(images|cast|owners)\.\d+$/.test(where) && !ctx.pictures.has(value)) say(where, `Chưa có hình "${value}" trong bộ hình`);
    if (/\.scene$/.test(where) && !ctx.scenes.has(value)) say(where, `Chưa có cảnh "${value}" trong bộ hình`);
    if (/\.audio$/.test(where) && !ctx.audio.has(value)) say(where, `Không thấy file âm thanh "${value}" trong thư mục audio của bài`);
  }
  lesson.stops.forEach((stop, s) => {
    if (stop.kind === 'game' && stop.activities.length > 1) say(`stops.${s}`, 'Mỗi chặng Trò chơi chỉ có một trò chơi');
    stop.activities.forEach((a, k) => {
      const at = `stops.${s}.activities.${k}`;
      if (!ALLOWED[stop.kind].includes(a.type)) say(at, `Chặng ${KIND_NAMES[stop.kind]} không dùng được dạng "${a.type}"`);
      checkActivity(a, at, say);
    });
  });

  issues.push(...checkSums(lesson));

  /* ----- wording, time, age ----- */
  for (const [where, value] of texts(lesson)) if (/\[\s*cần\s+kiểm\s+tra/iu.test(value)) say(where, 'Còn chữ [cần kiểm tra]');
  if (subject.uiLanguage === 'en') for (const [where, value] of texts({ title: lesson.title, newWords: lesson.newWords, stops: lesson.stops })) if (looksVietnamese(value)) say(where, `Bài Tiếng Anh còn chữ tiếng Việt: "${value}"`);
  if (lesson.durationMinutes > program.maxMinutes) say('durationMinutes', `Bài dài ${lesson.durationMinutes} phút, chương trình ${program.names.vi} chỉ cho tối đa ${program.maxMinutes} phút`);
  if (lesson.ages[0] < program.ages[0] || lesson.ages[1] > program.ages[1]) say('ages', `Độ tuổi phải nằm trong ${program.ages.join('–')} tuổi`);

  if (program.reading) { checkReading(lesson, program.reading, ctx.learnt, reached(lesson, ctx.rhymes), say); checkRhymes(lesson, program.reading, ctx.rhymes, say); }
  else checkQuotes(lesson, say);
  if (!program.reading?.rhymes && (rhymesOf(lesson).length || exercisesOf(lesson).includes('build-word'))) say('stops', `Chương trình ${program.names.vi} chưa khai báo phần học vần (reading.rhymes trong program.json)`);
  return { lesson, issues };
}

/** A lesson a parent has changed: the child must still be able to solve it. Pictures, skills and the road come from the original, which was checked before. */
export function checkEdited(data: Lesson, english: boolean): Issue[] {
  /* The website stores a lesson without its status, and names recordings by their content instead of by file. */
  const { data: lesson, issues } = parse(Lesson, JSON.parse(JSON.stringify({ ...data, status: 'published' }), (key, value: unknown) => (key === 'audio' && value ? 'recording.mp3' : value)));
  if (!lesson) return issues;
  const found: Issue[] = [], say: Say = (where, message) => { found.push({ where, message }); };
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => checkActivity(a, `stops.${s}.activities.${k}`, say)));
  if (english) for (const [where, value] of texts({ title: lesson.title, stops: lesson.stops })) if (looksVietnamese(value)) say(where, `Bé học bài này bằng tiếng Anh nên không dùng chữ tiếng Việt: "${value}"`);
  return found;
}

type Say = (where: string, message: string) => void;
type Thing = { text: string; image?: string | null };
/** The most letters that fit on a lantern, a tile, a wagon or a bubble, on a small phone. */
const TILE = 8;
/** How many things fit in the basket of the market stall. */
const BASKET = 10;
function checkActivity(a: Activity, at: string, say: Say) {
  /* An introduction is only written. The voice reads what the child has to do. */
  const said = a.instruction.speech ?? a.instruction.text; if (/^(Hôm nay (mình|con|chúng mình) (học|ôn)|(Xin )?[Cc]hào)(?!\p{L})/u.test(said)) say(at, `"${said}" mở đầu bằng lời giới thiệu, máy không đọc lời đó. Hãy thêm speech vào instruction, chỉ ghi phần hướng dẫn`);
  /* Where a picture stands for the words, a number in the words is never seen by the child. */
  const unseen = (where: string, things: readonly Thing[]) => { for (const t of things) if (t.image && /\d/.test(t.text)) say(where, `Bé chỉ thấy hình, không thấy số trong "${t.text}". Hãy bỏ hình đi hoặc dùng dạng khác`); };
  /* The child sees the picture when there is one; a screen reader reads the text. Neither may come twice. */
  const pairs = (items: { a: Thing; b: Thing }[]) => {
    for (const side of ['a', 'b'] as const) for (const look of [...repeated(items.map(i => i[side].text.toLowerCase())), ...repeated(items.flatMap(i => (i[side].image ? [`hình ${i[side].image}`] : [])))]) say(at, `"${look}" có ở hai cặp, bé sẽ không biết nối cặp nào`);
    unseen(at, items.flatMap(i => [i.a, i.b]));
  };
  /* The same piece may come twice ("The cow sees the cow"); the player compares what is written on it. */
  /* Things next to each other must differ for the eye and for the ear, and fit on their tile. */
  const apart = (where: string, things: readonly Thing[], what = 'ô', most = TILE) => {
    for (const t of repeated(things.map(t => t.text.toLowerCase()))) say(where, `"${t}" bị lặp`);
    for (const p of repeated(things.flatMap(t => (t.image ? [t.image] : [])))) say(where, `Hai món cùng hình "${p}" nên bé không phân biệt được`);
    unseen(where, things);
    for (const t of things) if (!t.image && t.text.length > most) say(where, `Chữ "${t.text}" quá dài để viết trên ${what} (tối đa ${most} ký tự), hãy dùng từ ngắn hơn`);
  };
  const ordered = (items: { pieces: string[] }[]) => items.forEach((item, n) => { if (new Set(item.pieces).size < 2) say(`${at}.items.${n}`, 'Các mảnh giống hệt nhau nên không có gì để xếp'); });
  switch (a.type) {
    case 'choose': case 'listen-choose':
      a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        if (!item.options.some(o => o.id === item.answer)) say(where, `Đáp án "${item.answer}" không nằm trong các lựa chọn`);
        for (const id of repeated(item.options.map(o => o.id))) say(where, `Hai lựa chọn cùng mã "${id}"`);
        for (const look of repeated(item.options.map(o => `${o.text ?? ''} ${o.images?.join(', ') ?? ''}`.trim()))) say(where, `Hai lựa chọn giống hệt nhau: "${look}"`);
        for (const o of item.options) if (!o.text && /\d/.test(o.label ?? '') && !/^\p{L}+( (số|tranh|hình|ảnh))? \d+$/iu.test(o.label!) && !o.label!.match(/\d+/g)!.every(n => Number(n) === o.images?.length)) say(where, `Bé chỉ thấy hình, không thấy số trong "${o.label}". Hãy viết số vào text hoặc dùng groups`);
        if (a.type === 'listen-choose' && !item.prompt.speech && !item.prompt.audio) say(where, 'Câu nghe cần có lời đọc hoặc file thu âm để bé nghe');
      });
      break;
    case 'drag-drop':
      a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        if (!item.pieces.includes(item.answer)) say(where, `Đáp án "${item.answer}" không nằm trong các mảnh để kéo`);
        for (const p of repeated(item.pieces)) say(where, `Hai mảnh giống nhau: "${p}"`);
        if ((item.have ?? null) === null !== ((item.total ?? null) === null)) say(where, 'Số hình đã có trong khay (have) và số chỗ trong khay (total) phải đi cùng nhau');
        if (item.have != null && item.total != null && item.have >= item.total) say(where, 'Số hình đã có trong khay phải ít hơn số chỗ trong khay');
      });
      break;
    case 'match': pairs(a.items); break;
    case 'rhyme-cards':
      for (const r of repeated(a.rhymes.map(r => r.text))) say(at, `Vần "${r}" có hai lần`);
      for (const w of repeated(a.rhymes.flatMap(r => r.words.map(w => w.text.toLowerCase())))) say(at, `Từ "${w}" có hai lần`);
      a.rhymes.forEach((r, n) => {
        for (const w of r.words) if (!syllables(w.text).some(x => rhymeNames(x).includes(r.text))) say(`${at}.rhymes.${n}`, `Từ "${w.text}" không có vần "${r.text}"`);
      });
      break;
    case 'build-word':
      a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`, p = partsFor(item.word, item.rhymes);
        if (!p) { say(where, `"${item.word}" phải là đúng một tiếng tiếng Việt, ví dụ "bàn"`); return; }
        for (const o of item.onsets ?? []) if (!(ONSETS as readonly string[]).includes(o)) say(where, `"${o}" không phải âm đầu của tiếng Việt`);
        const lists: [string, readonly string[] | null | undefined, string][] = [['âm đầu', item.onsets, p.onset], ['vần', item.rhymes, p.rhyme], ['dấu thanh', item.tones, p.tone]];
        for (const [name, list, right] of lists) {
          if (!list) continue;
          for (const x of repeated(list)) say(where, `Phần ${name} có "${x}" hai lần`);
          if (!right) say(where, `Tiếng "${item.word}" không có âm đầu, hãy bỏ onsets`); else if (!list.includes(right)) say(where, `Phần ${name} thiếu "${right}" nên bé không ghép được "${item.word}"`);
        }
      });
      break;
    case 'order': ordered(a.items); break;
    case 'number-line': if (a.from + a.by > a.max) say(at, `Nhảy tới ${a.from + a.by} nhưng tia số chỉ có đến ${a.max}`); break;
    case 'picture-explore': for (const w of repeated(a.spots.map(s => s.word))) say(at, `Từ "${w}" có ở hai chỗ`); break;
    case 'game':
      if (a.template === 'lantern-pairs') {
        pairs(a.items);
        for (const b of a.items.flatMap(i => [i.a, i.b])) if (!b.image && b.text.length > TILE) say(at, `Chữ "${b.text}" quá dài để viết trên đèn lồng (tối đa ${TILE} ký tự), hãy dùng từ ngắn hơn`);
      }
      if (a.template === 'bridge-builder') for (const p of a.items.flatMap(i => i.pieces)) if (p.length > PLANK) say(at, `Chữ "${p}" quá dài để viết trên tấm ván (tối đa ${PLANK} ký tự), hãy dùng cụm từ ngắn hơn`);
      if (a.template === 'load-the-boat') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        if (item.mode === 'sum') { if (!canAddUp(item.goal, item.choices)) say(where, `Không có cách nào cộng các số ${item.choices.join(', ')} thành ${item.goal}`); }
        else {
          const names = item.choices.map(c => c.text);
          for (const g of item.goal) if (!names.includes(g)) say(where, `Đề cần "${g}" nhưng không có để chọn`);
          for (const c of [...repeated(names), ...repeated(item.goal)]) say(where, `"${c}" bị lặp`);
          for (const c of repeated(item.choices.map(c => c.image))) say(where, `Hai món cùng hình "${c}" nên bé không phân biệt được`);
          unseen(where, item.choices);
          if (item.goal.length === item.choices.length) say(where, 'Đề cần tất cả món nên bé không phải chọn');
        }
      });
      if (a.template === 'bridge-builder') ordered(a.items);
      if (a.template === 'market-stall') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`, all = item.goods.reduce((sum, g) => sum + g.want, 0);
        apart(where, item.goods);
        if (!all) say(where, 'Khách chưa cần món nào, ít nhất một món phải có want từ 1 trở lên');
        if (all > BASKET) say(where, `Khách cần ${all} món, giỏ chỉ vừa ${BASKET} món`);
      });
      if (a.template === 'sort-baskets') {
        const ids = a.baskets.map(b => b.id);
        for (const id of repeated(ids)) say(at, `Hai giỏ cùng mã "${id}"`);
        for (const t of repeated(a.baskets.map(b => b.text.toLowerCase()))) say(at, `Hai giỏ cùng tên "${t}"`);
        apart(at, a.items.map(i => i.thing), 'thẻ', PLANK); // one at a time, so there is room
        a.items.forEach((item, n) => { if (!ids.includes(item.basket)) say(`${at}.items.${n}`, `Không có giỏ "${item.basket}"`); });
        for (const b of a.baskets) if (!a.items.some(i => i.basket === b.id)) say(at, `Giỏ "${b.text}" không có món nào`);
      }
      if (a.template === 'treasure-path') a.items.forEach((item, n) => { if (item.start) apart(`${at}.items.${n}.start`, [item.start]); item.steps.forEach((s, k) => apart(`${at}.items.${n}.steps.${k}`, [s.right, ...s.wrong])); });
      if (a.template === 'odd-one-out') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        apart(where, item.things, 'thẻ', 12);
        if (!item.things.some(t => t.text === item.odd)) say(where, `"${item.odd}" không nằm trong các món đang hiện`);
        if (!item.reasons.includes(item.reason)) say(where, `Lý do đúng "${item.reason}" không nằm trong các lý do để chọn`);
        for (const r of repeated(item.reasons)) say(where, `Hai lý do giống nhau: "${r}"`);
      });
      if (a.template === 'balance-scale') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`, left = item.left.reduce((sum, x) => sum + x, 0);
        if (left > BASKET) say(where, `Bên trái có ${left}, mỗi bên cân chỉ vừa ${BASKET}`);
        if (left === item.right) say(where, 'Hai bên đã bằng nhau từ đầu nên bé không phải làm gì');
      });
      if (a.template === 'missing-piece') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`, right = item.cells[item.gap];
        if (!right) { say(where, `Toa còn thiếu (gap: ${item.gap}) phải từ 0 đến ${item.cells.length - 1}`); return; }
        apart(where, [right, ...item.others], 'toa tàu');
        for (const c of item.cells) apart(where, [c], 'toa tàu');
      });
      if (a.template === 'catch-by-ear') {
        apart(at, a.things, 'bong bóng');
        a.items.forEach((item, n) => {
          if (!a.things.some(t => t.text === item.answer)) say(`${at}.items.${n}`, `"${item.answer}" không nằm trong các món đang bay`);
          if (item.answer === a.items[n - 1]?.answer) say(`${at}.items.${n}`, `"${item.answer}" được hỏi hai lần liền nhau`);
        });
      }
  }
}

const rhymeNames = (syllable: string): string[] => { const p = partsOf(syllable); return p ? namesOf(p) : []; };

/** A word as it is remembered between lessons: "Con đò" -> "con đò". */
const wordKey = (text: string) => syllables(text).join(' ');
const cardsOf = (a: Activity): readonly { text: string }[] => (a.type === 'word-cards' ? a.words : a.type === 'rhyme-cards' ? a.rhymes.flatMap(r => r.words) : []);
/** Words taught with cards, and the syllables they are made of. */
export const taught = (lesson: Lesson): string[] => [...new Set(lesson.stops.flatMap(s => s.activities.flatMap(a => cardsOf(a).flatMap(w => [wordKey(w.text), ...syllables(w.text)]))))];
/** From the first lesson that teaches a rhyme, a child spells: every word is allowed whose rhyme has been taught. */
const reached = (lesson: Lesson, rhymes: ReadonlyMap<string, string>) => rhymes.size > 0 || rhymesOf(lesson).length > 0;
/** For a person to look over: where the child learnt each syllable of the sentences and the passage, or its rhyme once rhymes are taught. */
export function wordTable(lesson: Lesson, learnt: ReadonlyMap<string, string>, rhymes: ReadonlyMap<string, string> = new Map()): { syllable: string; from: string }[] {
  if (reached(lesson, rhymes)) {
    const now = new Set(rhymesOf(lesson));
    return [...new Set(lesson.stops.flatMap(s => s.activities.flatMap(a => readingOf(a).flatMap(([, text]) => syllables(text)))))].filter(x => partsOf(x)).map(syllable => {
      const names = rhymeNames(syllable), name = names.find(r => now.has(r) || rhymes.has(r)) ?? names[0]!;
      return { syllable, from: now.has(name) ? `vần ${name}, bài này` : rhymes.has(name) ? `vần ${name}, ${rhymes.get(name)}` : 'vần biết sẵn' };
    });
  }
  const here = new Set(taught(lesson));
  const read = lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'sentence-cards' ? a.sentences.map(x => x.text) : a.type === 'passage' ? a.sentences : [])));
  return [...new Set(read.flatMap(syllables))].map(syllable => ({ syllable, from: here.has(syllable) ? 'bài này' : learnt.get(syllable) ?? 'từ mới' }));
}

/** Pieces of one word are read together, wherever the word is cut. */
const spelt = (text: string): string => { const words = syllables(text), whole = joined(words); return whole.length < words.length ? whole.join(' ') : text; };
/** Every text of an activity that the child reads without help, with its place. Instructions and questions are read by the voice. */
function readingOf(a: Activity): [where: string, text: string][] {
  switch (a.type) {
    case 'word-cards': return a.words.flatMap((w, i): [string, string][] => [[`words.${i}`, w.text], ...(w.note ? [[`words.${i}.note`, w.note] as [string, string]] : [])]);
    case 'rhyme-cards': return a.rhymes.flatMap((r, n) => r.words.map((w, i): [string, string] => [`rhymes.${n}.words.${i}`, w.text]));
    case 'sentence-cards': return a.sentences.map((s, i) => [`sentences.${i}`, s.text]);
    case 'passage': return a.sentences.map((s, i) => [`sentences.${i}`, s]);
    case 'picture-explore': return a.spots.map((s, i) => [`spots.${i}`, s.word]);
    case 'order': return a.items.map((x, i) => [`items.${i}`, spelt(x.pieces.join(' '))]);
    case 'drag-drop': return a.items.flatMap((x, i): [string, string][] => {
      const put = (piece: string) => spelt(`${x.before} ${piece} ${x.after}`), right = put(x.answer), read = syllables(right);
      return [[`items.${i}`, right], ...x.pieces.flatMap((p): [string, string][] => { const more = syllables(put(p)).filter(w => !read.includes(w)); return more.length ? [[`items.${i}`, more.join(' ')]] : []; })];
    });
    case 'choose': case 'listen-choose': return a.items.flatMap((x, i) => x.options.flatMap((o): [string, string][] => (o.text ? [[`items.${i}`, o.text]] : [])));
    case 'match': return a.items.flatMap((x, i) => [x.a, x.b].flatMap((b): [string, string][] => (b.image ? [] : [[`items.${i}`, b.text]])));
    case 'build-word': return a.items.map((x, i) => [`items.${i}`, `${x.word} ${x.rhymes.join(' ')}`]);
    default: return [];
  }
}
/** Rhymes are taught in the order of the program, and nothing a child reads may hold a rhyme that comes later. */
function checkRhymes(lesson: Lesson, limits: NonNullable<Program['reading']>, before: ReadonlyMap<string, string>, say: Say) {
  if (!limits.rhymes || !reached(lesson, before)) return;
  const known = new Set([...limits.rhymes.known, ...before.keys()]), here = rhymesOf(lesson), order = limits.rhymes.order;
  if (order.length) for (const r of here) {
    if (known.has(r)) continue;
    const at = order.indexOf(r), skipped = order.slice(0, Math.max(0, at)).filter(x => !known.has(x) && !here.includes(x));
    if (at < 0) say('stops', `Vần "${r}" không có trong trình tự học vần của chương trình`); else if (skipped.length) say('stops', `Vần "${r}" học sớm quá, trước đó còn vần chưa học: ${skipped.join(', ')}`);
  }
  /* The warm-up leads into the lesson: a word with every new rhyme is heard there. "vần ia" on its own is no word. */
  const first = lesson.stops.findIndex(s => s.kind === 'warm-up'), heard = new Set(lesson.stops.filter(s => s.kind === 'warm-up').flatMap(s => s.activities.flatMap(a => [...texts({ ...a, instruction: null })].filter(([path]) => /(^|\.)(text|speech|word|praise)$/.test(path)).flatMap(([, text]) => syllables(text).filter(x => !here.includes(x)).flatMap(rhymeNames)))));
  const unheard = here.filter(r => !known.has(r) && !heard.has(r)); if (first >= 0 && unheard.length) say(`stops.${first}`, `Phần khởi động chưa có từ nào chứa vần sẽ học: ${unheard.join(', ')}. Bé chưa đọc được vần này, nên cho bé nghe từ rồi tìm hình, hoặc giải câu đố bằng hình`);
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => {
    if (a.type === 'rhyme-cards') for (const r of a.rhymes) known.add(r.text);
    /* In the picture of the warm-up the voice names what the child touches, so those names may already hold the rhymes of this very lesson. */
    const may = stop.kind === 'warm-up' && a.type === 'picture-explore' ? new Set([...known, ...here]) : known;
    for (const [where, text] of readingOf(a)) {
      /* A lone "tr" in front of a gap is no syllable yet. */
      const bad = [...new Set(syllables(text).filter(x => !(ONSETS as readonly string[]).includes(x) && !/^\d+$/.test(x) && !rhymeNames(x).some(r => may.has(r))))];
      if (bad.length) say(`stops.${s}.activities.${k}.${where}`, `"${text}" có vần bé chưa học: ${bad.map(x => { const r = rhymeNames(x)[0]; return r && r !== x ? `${r} (${x})` : x; }).join(', ')}`);
    }
  }));
}

const passageOf = (lesson: Lesson) => lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'passage' ? a.sentences : [])));
/** After a wrong answer the child is shown a sentence, so it must be a sentence the child has read. */
function checkQuotes(lesson: Lesson, say: Say) {
  const passage = passageOf(lesson).join(' ');
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => { if (a.type === 'choose') a.items.forEach((item, n) => { if (item.quote && !passage.includes(item.quote)) say(`stops.${s}.activities.${k}.items.${n}`, `Câu trích "${item.quote}" không có trong đoạn văn`); }); }));
}

/** Pre-primary and grade 1: words, then sentences, then a passage, using only words the child has met. spells: the child already spells, so checkRhymes looks at the words instead. */
function checkReading(lesson: Lesson, limits: NonNullable<Program['reading']>, learnt: ReadonlyMap<string, string>, spells: boolean, say: Say) {
  const inRange = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;
  const known = new Set(learnt.keys()), fresh = new Set((lesson.newWords ?? []).flatMap(w => syllables(w.text))), met = new Set<string>();
  const cards = new Set<string>(); // words this lesson teaches for the first time
  let sawCards = false, sawSentences = false;
  const oneWord = (text: string, where: string) => { const n = syllables(text).length; if (n < 1 || n > limits.wordSyllables) say(where, `"${text}" có ${n} tiếng, mỗi từ chỉ có 1–${limits.wordSyllables} tiếng`); };
  const oneSentence = (text: string, where: string) => { if (countSentences(text) !== 1) say(where, `"${text}" có ${countSentences(text)} câu, mỗi dòng phải là đúng một câu`); };
  const read = (text: string, where: string) => {
    const missing = [...new Set(syllables(text).filter(w => { if (fresh.has(w)) met.add(w); return !known.has(w) && !fresh.has(w); }))];
    if (missing.length && !spells) say(where, `Câu "${text}" có từ bé chưa học: ${missing.join(', ')}. Thêm vào thẻ từ hoặc newWords`);
  };
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => {
    const at = `stops.${s}.activities.${k}`;
    if (a.type === 'word-cards' || a.type === 'rhyme-cards') {
      sawCards = true;
      cardsOf(a).forEach((w, n) => {
        oneWord(w.text, a.type === 'word-cards' ? `${at}.words.${n}` : at);
        if (a.type === 'word-cards' && !learnt.has(wordKey(w.text))) cards.add(wordKey(w.text));
        for (const x of [wordKey(w.text), ...syllables(w.text)]) known.add(x);
      });
    }
    if (a.type === 'sentence-cards') { if (!sawCards && !spells) say(at, 'Đọc câu phải đứng sau Đọc từ'); sawSentences = true; a.sentences.forEach((x, n) => { oneSentence(x.text, `${at}.sentences.${n}`); read(x.text, `${at}.sentences.${n}`); }); }
    if (a.type === 'order') a.items.forEach((x, n) => read(x.pieces.join(' '), `${at}.items.${n}`));
    if (a.type === 'drag-drop') a.items.forEach((x, n) => read(`${x.before} ${x.pieces.join(' ')} ${x.after}`.trim(), `${at}.items.${n}`));
    if (a.type === 'passage') {
      if (!sawSentences) say(at, 'Đọc đoạn phải đứng sau Đọc câu');
      const count = a.sentences.reduce((n, x) => n + syllables(x).length, 0);
      if (limits.sentences && !inRange(a.sentences.length, limits.sentences)) say(at, `Đoạn văn có ${a.sentences.length} câu, cho phép ${limits.sentences.join('–')} câu`);
      if (!inRange(count, limits.syllables)) say(at, `Đoạn văn có ${count} tiếng, cho phép ${limits.syllables.join('–')} tiếng`);
      a.sentences.forEach((x, n) => { oneSentence(x, `${at}.sentences.${n}`); read(x, `${at}.sentences.${n}`); });
    }
  }));
  if (!inRange(cards.size, spells ? [0, limits.words[1]] : limits.words)) say('stops', `Các thẻ từ dạy ${cards.size} từ mới, cho phép ${limits.words.join('–')} từ. Từ lặp lại hoặc đã học ở bài trước không được tính`);
  lesson.stops.forEach((stop, s) => {
    if (stop.kind !== 'comprehension') return;
    const questions = stop.activities.flatMap(a => (a.type === 'choose' ? a.items : []));
    if (!inRange(questions.length, limits.questions)) say(`stops.${s}`, `Phần Hiểu bài có ${questions.length} câu chọn đáp án, cho phép ${limits.questions.join('–')} câu`);
    if (limits.pictureAnswers) for (const q of questions) if (q.options.some(o => !o.images)) say(`stops.${s}`, `Câu "${q.prompt.text}" có lựa chọn chưa có hình. Bé tiền tiểu học cần hình để chọn`);
    if (limits.pictureAnswers) for (const q of questions) for (const look of repeated(q.options.flatMap(o => (o.images ? [o.images.join(', ')] : [])))) say(`stops.${s}`, `Câu "${q.prompt.text}" có hai lựa chọn cùng hình "${look}"`);
  });
  const news = lesson.newWords ?? [];
  if (news.length > limits.maxNewWords) say('newWords', `Có ${news.length} từ mới, tối đa ${limits.maxNewWords}`);
  news.forEach((w, i) => {
    oneWord(w.text, `newWords.${i}`);
    if (!w.note && !w.image) say(`newWords.${i}`, `Từ mới "${w.text}" chưa có hình hoặc lời giải thích`);
    if (syllables(w.text).every(x => known.has(x))) say(`newWords.${i}`, `"${w.text}" đã học rồi, không cần khai báo là từ mới`);
    else if (!syllables(w.text).some(x => met.has(x))) say(`newWords.${i}`, `Từ mới "${w.text}" không có trong câu hay đoạn văn nào`);
  });
  checkQuotes(lesson, say);
}
