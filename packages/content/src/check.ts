/* The rules a lesson must pass before a child can see it. Messages are written for the person who prepares lessons. */
import { z } from 'zod';
import { vi } from 'zod/locales';
import { DEFAULT_STRUCTURE, Lesson, type Activity, type Program, type StopKind, type Structure, type Subject } from './schema.ts';
import { looksVietnamese, syllables, texts } from './text.ts';

export interface Issue { where: string; message: string }
export interface Context {
  subject: Subject;
  program: Program;
  /** Names that can be drawn. */
  pictures: ReadonlySet<string>; covers: ReadonlySet<string>; scenes: ReadonlySet<string>;
  /** Syllables taught by earlier lessons of the same program, each with the lesson that taught it. */
  learnt: ReadonlyMap<string, string>;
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
  learn: ['tap-count', 'merge-groups', 'number-line', 'picture-explore', 'word-cards', 'sentence-cards'],
  practice: ['choose', 'listen-choose', 'drag-drop', 'match', 'order', 'open-question'],
  read: ['passage'], comprehension: ['choose', 'open-question'], game: ['game'], finish: ['finish'],
};

export interface ScoredItem { id: string; skill: string; source: 'practice' | 'comprehension' | 'game' }
/** Every question whose answer is recorded. */
export function scoredItems(lesson: Lesson): ScoredItem[] {
  return lesson.stops.flatMap(stop => stop.activities.flatMap(a => 'items' in a
    ? a.items.map(i => ({ id: i.id, skill: i.skill, source: a.type === 'game' ? 'game' as const : stop.kind === 'comprehension' ? 'comprehension' as const : 'practice' as const })) : []));
}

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

  /* ----- names and ids ----- */
  const ids = lesson.stops.flatMap(s => [s.id, ...s.activities.flatMap(a => [a.id, ...('items' in a ? a.items.map(i => i.id) : [])])]);
  for (const id of repeated(ids)) say('stops', `Mã "${id}" bị dùng hai lần trong bài`);
  const declared = new Set(subject.skills.map(s => s.id)), used = new Set(scoredItems(lesson).map(i => i.skill));
  for (const skill of new Set([...lesson.skillTags, ...used])) if (!declared.has(skill)) say('skillTags', `Kỹ năng "${skill}" chưa khai báo trong môn ${subject.names.vi}`);
  for (const skill of used) if (!lesson.skillTags.includes(skill)) say('skillTags', `Bài có câu hỏi về "${skill}" nhưng skillTags chưa ghi`);
  for (const skill of lesson.skillTags) if (declared.has(skill) && !used.has(skill)) say('skillTags', `skillTags ghi "${skill}" nhưng không có câu hỏi nào`);

  /* ----- each activity ----- */
  const picture = (where: string, name: string | null | undefined) => { if (name && !ctx.pictures.has(name)) say(where, `Chưa có hình "${name}" trong bộ hình`); };
  const scene = (where: string, name: string | null | undefined) => { if (name && !ctx.scenes.has(name)) say(where, `Chưa có cảnh "${name}" trong bộ hình`); };
  if (!ctx.covers.has(lesson.cover)) say('cover', `Chưa có ảnh bìa "${lesson.cover}"`);
  lesson.newWords?.forEach((w, i) => picture(`newWords.${i}`, w.image));
  lesson.stops.forEach((stop, s) => {
    picture(`stops.${s}.icon`, stop.icon);
    stop.activities.forEach((a, k) => {
      const at = `stops.${s}.activities.${k}`;
      if (!ALLOWED[stop.kind].includes(a.type)) say(at, `Chặng ${KIND_NAMES[stop.kind]} không dùng được dạng "${a.type}"`);
      picture(at, a.instruction.image);
      checkActivity(a, at, say, picture, scene);
    });
  });
  for (const [where, value] of texts(lesson.stops, 'stops')) if (/\.audio$/.test(where) && !ctx.audio.has(value)) say(where, `Không thấy file âm thanh "${value}" trong thư mục audio của bài`);

  /* ----- wording, time, age ----- */
  for (const [where, value] of texts(lesson)) if (/\[\s*cần kiểm tra\s*\]/i.test(value.normalize('NFC'))) say(where, 'Còn chữ [cần kiểm tra]');
  if (subject.uiLanguage === 'en') for (const [where, value] of texts({ title: lesson.title, stops: lesson.stops })) if (looksVietnamese(value)) say(where, `Bài Tiếng Anh còn chữ tiếng Việt: "${value}"`);
  if (lesson.durationMinutes > program.maxMinutes) say('durationMinutes', `Bài dài ${lesson.durationMinutes} phút, chương trình ${program.names.vi} chỉ cho tối đa ${program.maxMinutes} phút`);
  if (lesson.ages[0] < program.ages[0] || lesson.ages[1] > program.ages[1]) say('ages', `Độ tuổi phải nằm trong ${program.ages.join('–')} tuổi`);

  if (program.reading) checkReading(lesson, program.reading, ctx.learnt, say);
  else checkQuotes(lesson, say);
  return { lesson, issues };
}

type Say = (where: string, message: string) => void;
function checkActivity(a: Activity, at: string, say: Say, picture: (where: string, name: string | null | undefined) => void, scene: (where: string, name: string | null | undefined) => void) {
  const pairs = (items: { a: { text: string; image?: string | null }; b: { text: string; image?: string | null } }[]) => {
    for (const side of ['a', 'b'] as const) for (const text of repeated(items.map(i => i[side].text))) say(at, `"${text}" có ở hai cặp, bé sẽ không biết nối cặp nào`);
    items.forEach((i, n) => { picture(`${at}.items.${n}.a`, i.a.image); picture(`${at}.items.${n}.b`, i.b.image); });
  };
  switch (a.type) {
    case 'choose': case 'listen-choose':
      a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        picture(where, item.prompt.image); picture(where, item.groups?.image); picture(where, item.reveal);
        item.options.forEach(o => o.images?.forEach(name => picture(where, name)));
        if (!item.options.some(o => o.id === item.answer)) say(where, `Đáp án "${item.answer}" không nằm trong các lựa chọn`);
        for (const id of repeated(item.options.map(o => o.id))) say(where, `Hai lựa chọn cùng mã "${id}"`);
        for (const look of repeated(item.options.map(o => `${o.text ?? ''} ${o.images?.join(', ') ?? ''}`.trim()))) say(where, `Hai lựa chọn giống hệt nhau: "${look}"`);
        if (a.type === 'listen-choose' && !item.prompt.speech && !item.prompt.audio) say(where, 'Câu nghe cần speech hoặc audio để bé nghe');
      });
      break;
    case 'drag-drop':
      a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        picture(where, item.image);
        if (!item.pieces.includes(item.answer)) say(where, `Đáp án "${item.answer}" không nằm trong các mảnh để kéo`);
        for (const p of repeated(item.pieces)) say(where, `Hai mảnh giống nhau: "${p}"`);
        if ((item.have ?? null) === null !== ((item.total ?? null) === null)) say(where, 'have và total phải đi cùng nhau');
        if (item.have != null && item.total != null && item.have >= item.total) say(where, 'have phải nhỏ hơn total');
      });
      break;
    case 'match': pairs(a.items); break;
    case 'order': a.items.forEach((item, n) => { item.images?.forEach(name => picture(`${at}.items.${n}`, name)); if (new Set(item.pieces).size < 2) say(`${at}.items.${n}`, 'Các mảnh giống hệt nhau nên không có gì để xếp'); }); break;
    case 'tap-count': case 'merge-groups': picture(at, a.image); break;
    case 'number-line': if (a.from + a.by > a.max) say(at, `Nhảy tới ${a.from + a.by} nhưng tia số chỉ có đến ${a.max}`); break;
    case 'picture-explore': scene(at, a.scene); for (const w of repeated(a.spots.map(s => s.word))) say(at, `Từ "${w}" có ở hai chỗ`); break;
    case 'word-cards': a.words.forEach((w, n) => picture(`${at}.words.${n}`, w.image)); break;
    case 'sentence-cards': a.sentences.forEach((x, n) => x.images.forEach(name => picture(`${at}.sentences.${n}`, name))); break;
    case 'passage': scene(at, a.scene); break;
    case 'finish': a.cast.forEach(name => picture(at, name)); break;
    case 'game':
      if (a.template === 'lantern-pairs') pairs(a.items);
      if (a.template === 'load-the-boat') a.items.forEach((item, n) => {
        const where = `${at}.items.${n}`;
        if (item.mode === 'sum') { picture(where, item.image); if (!canAddUp(item.goal, item.choices)) say(where, `Không có cách nào cộng các số ${item.choices.join(', ')} thành ${item.goal}`); }
        else {
          const names = item.choices.map(c => c.text);
          item.choices.forEach(c => picture(where, c.image));
          for (const g of item.goal) if (!names.includes(g)) say(where, `Đề cần "${g}" nhưng không có để chọn`);
          for (const c of [...repeated(names), ...repeated(item.goal)]) say(where, `"${c}" bị lặp`);
          if (item.goal.length === item.choices.length) say(where, 'Đề cần tất cả món nên bé không phải chọn');
        }
      });
      if (a.template === 'bridge-builder') a.items.forEach((item, n) => { for (const p of repeated(item.pieces)) say(`${at}.items.${n}`, `Hai tấm ván giống nhau: "${p}"`); });
  }
}

/** Syllables taught with word cards. */
export const taught = (lesson: Lesson): string[] => [...new Set(lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'word-cards' ? a.words.flatMap(w => syllables(w.text)) : []))))];
/** For a person to look over: where the child learnt each syllable of the sentences and the passage. */
export function wordTable(lesson: Lesson, learnt: ReadonlyMap<string, string>): { syllable: string; from: string }[] {
  const here = new Set(taught(lesson));
  const read = lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'sentence-cards' ? a.sentences.map(x => x.text) : a.type === 'passage' ? a.sentences : [])));
  return [...new Set(read.flatMap(syllables))].map(syllable => ({ syllable, from: here.has(syllable) ? 'bài này' : learnt.get(syllable) ?? 'từ mới' }));
}

const passageOf = (lesson: Lesson) => lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'passage' ? a.sentences : [])));
/** After a wrong answer the child is shown a sentence, so it must be a sentence the child has read. */
function checkQuotes(lesson: Lesson, say: Say) {
  const passage = passageOf(lesson).join(' ');
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => { if (a.type === 'choose') a.items.forEach((item, n) => { if (item.quote && !passage.includes(item.quote)) say(`stops.${s}.activities.${k}.items.${n}`, `Câu trích "${item.quote}" không có trong đoạn văn`); }); }));
}

/** Pre-primary and grade 1: words, then sentences, then a passage, using only words the child has met. */
function checkReading(lesson: Lesson, limits: NonNullable<Program['reading']>, learnt: ReadonlyMap<string, string>, say: Say) {
  const inRange = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;
  const known = new Set(learnt.keys()), fresh = new Set((lesson.newWords ?? []).flatMap(w => syllables(w.text))), met = new Set<string>();
  let cards = 0, sawSentences = false;
  const read = (text: string, where: string) => {
    const missing = [...new Set(syllables(text).filter(w => { if (fresh.has(w)) met.add(w); return !known.has(w) && !fresh.has(w); }))];
    if (missing.length) say(where, `Câu "${text}" có từ bé chưa học: ${missing.join(', ')}. Thêm vào thẻ từ hoặc newWords`);
  };
  lesson.stops.forEach((stop, s) => stop.activities.forEach((a, k) => {
    const at = `stops.${s}.activities.${k}`;
    if (a.type === 'word-cards') { cards += a.words.length; a.words.forEach(w => syllables(w.text).forEach(x => known.add(x))); }
    if (a.type === 'sentence-cards') { if (!cards) say(at, 'Đọc câu phải đứng sau Đọc từ'); sawSentences = true; a.sentences.forEach((x, n) => read(x.text, `${at}.sentences.${n}`)); }
    if (a.type === 'order') a.items.forEach((x, n) => read(x.pieces.join(' '), `${at}.items.${n}`));
    if (a.type === 'drag-drop') a.items.forEach((x, n) => read(`${x.before} ${x.pieces.join(' ')} ${x.after}`.trim(), `${at}.items.${n}`));
    if (a.type === 'passage') {
      if (!sawSentences) say(at, 'Đọc đoạn phải đứng sau Đọc câu');
      const count = a.sentences.reduce((n, x) => n + syllables(x).length, 0);
      if (limits.sentences && !inRange(a.sentences.length, limits.sentences)) say(at, `Đoạn văn có ${a.sentences.length} câu, cho phép ${limits.sentences.join('–')} câu`);
      if (!inRange(count, limits.syllables)) say(at, `Đoạn văn có ${count} tiếng, cho phép ${limits.syllables.join('–')} tiếng`);
      a.sentences.forEach((x, n) => read(x, `${at}.sentences.${n}`));
    }
  }));
  if (!inRange(cards, limits.words)) say('stops', `Bài có ${cards} thẻ từ, cho phép ${limits.words.join('–')} từ`);
  const news = lesson.newWords ?? [];
  if (news.length > limits.maxNewWords) say('newWords', `Có ${news.length} từ mới, tối đa ${limits.maxNewWords}`);
  news.forEach((w, i) => {
    if (!w.note && !w.image) say(`newWords.${i}`, `Từ mới "${w.text}" chưa có hình hoặc lời giải thích`);
    if (syllables(w.text).every(x => known.has(x))) say(`newWords.${i}`, `"${w.text}" đã học rồi, không cần khai báo là từ mới`);
    else if (!syllables(w.text).some(x => met.has(x))) say(`newWords.${i}`, `Từ mới "${w.text}" không có trong câu hay đoạn văn nào`);
  });
  checkQuotes(lesson, say);
}
