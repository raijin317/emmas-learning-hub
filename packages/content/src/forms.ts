/* Lessons that go over what was learnt: a review, with hints, and a test, without them. They are made of worksheets, grouped into parts for different days.
   Messages are written for the person who prepares lessons. Plan: docs/REVIEW-LESSON.md. */
import type { Activity, Lesson, Program } from './schema.ts';
import { ONSETS, partsOf, rhymeNames } from './rhymes.ts';
import { countSentences, syllables } from './text.ts';

type Say = (where: string, message: string) => void;
type Of<T extends Activity['type']> = Extract<Activity, { type: T }>;
export type Form = NonNullable<Lesson['form']>;
const NAMES: Record<Form, string> = { review: 'Bài ôn tập', test: 'Bài kiểm tra' };
/** How many questions every lesson needs that is gone over. */
const ENOUGH: Record<Form, number> = { review: 2, test: 1 };
const PARTS = { onset: 'chữ đầu', rhyme: 'vần', tone: 'dấu' } as const;
/** The most letters that fit on a card of the two columns, on a small phone. */
const WORD = 7, HALF = 24;

const repeated = (list: readonly string[]) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
const isSentence = (text: string) => countSentences(text) === 1 && /^\p{Lu}/u.test(text) && /[.!?]$/.test(text);

/** The syllables a child has to read or write for each question: those of the right answer, never those of the other tiles. */
export function wordsAsked(lesson: Lesson): { id: string; words: string[] }[] {
  return lesson.stops.flatMap(s => s.activities.flatMap((a): { id: string; words: string[] }[] => {
    switch (a.type) {
      case 'choose': case 'listen-choose': return a.items.map(q => ({ id: q.id, words: syllables(q.options.find(o => o.id === q.answer)?.text ?? '') }));
      case 'order': return a.items.map(q => ({ id: q.id, words: syllables(q.pieces.join(' ')) }));
      case 'columns': return a.items.map(q => ({ id: q.id, words: syllables(`${q.a} ${q.b}`) }));
      case 'fill-letters': return a.items.map(q => ({ id: q.id, words: syllables(q.word) }));
      case 'swap-part': return a.items.map(q => ({ id: q.id, words: syllables(`${q.from.word} ${q.to.word}`) }));
      default: return [];
    }
  }));
}
/** Lesson -> questions that ask for one of its rhymes. rhymes: each rhyme with the lesson that taught it. */
export function questionsOf(lesson: Lesson, rhymes: ReadonlyMap<string, string>): Map<string, string[]> {
  const all = new Map<string, string[]>((lesson.reviews ?? []).map(id => [id, []]));
  for (const { id, words } of wordsAsked(lesson)) for (const from of new Set(words.flatMap(rhymeNames).map(r => rhymes.get(r)))) if (from) all.get(from)?.push(id);
  return all;
}

/** A question without a hint leaves the child alone with a wrong answer. In a test nothing may help. */
export function checkHints(lesson: Lesson, say: Say) {
  const test = lesson.form === 'test', look = (where: string, x: { hints?: readonly string[] | null }) => {
    if (!test && x.hints && !x.hints.length) say(`${where}.hints`, 'Câu hỏi chưa có gợi ý');
    if (test && x.hints?.length) say(`${where}.hints`, 'Bài kiểm tra không có gợi ý, hãy bỏ hints');
  };
  lesson.stops.forEach((s, i) => s.activities.forEach((a, k) => {
    if (a.type === 'game' || !('items' in a)) return;
    const at = `stops.${i}.activities.${k}`; if ('hints' in a) look(at, a);
    a.items.forEach((q, n) => { if ('hints' in q) look(`${at}.items.${n}`, q); if (test && 'quote' in q && q.quote) say(`${at}.items.${n}`, 'Bài kiểm tra không có gợi ý, hãy bỏ quote'); });
    if (test && a.type === 'fill-letters' && a.rule) say(at, 'Bài kiểm tra không có thẻ nhớ, hãy bỏ rule');
  }));
}

/** The questions about one passage. */
export function checkQuestions(questions: Of<'choose'>['items'], limits: NonNullable<Program['reading']>, where: string, say: Say) {
  const [min, max] = limits.questions;
  if (questions.length < min || questions.length > max) say(where, `Phần Hiểu bài có ${questions.length} câu chọn đáp án, cho phép ${limits.questions.join('–')} câu`);
  if (!limits.pictureAnswers) return;
  for (const q of questions) {
    if (q.options.some(o => !o.images)) say(where, `Câu "${q.prompt.text}" có lựa chọn chưa có hình. Bé tiền tiểu học cần hình để chọn`);
    for (const look of repeated(q.options.flatMap(o => (o.images ? [o.images.join(', ')] : [])))) say(where, `Câu "${q.prompt.text}" có hai lựa chọn cùng hình "${look}"`);
  }
}
/** How long a passage may be. */
export function checkLength(a: Of<'passage'>, limits: NonNullable<Program['reading']>, at: string, say: Say) {
  const count = a.sentences.reduce((n, x) => n + syllables(x).length, 0), inRange = (n: number, [min, max]: readonly [number, number]) => n >= min && n <= max;
  if (limits.sentences && !inRange(a.sentences.length, limits.sentences)) say(at, `Đoạn văn có ${a.sentences.length} câu, cho phép ${limits.sentences.join('–')} câu`);
  if (!inRange(count, limits.syllables)) say(at, `Đoạn văn có ${count} tiếng, cho phép ${limits.syllables.join('–')} tiếng`);
}

/** The worksheets of a review or a test, and whether they go over everything they promise. */
export function checkForm(lesson: Lesson, { program, learnt, rhymes }: { program: Program; learnt: ReadonlyMap<string, string>; rhymes: ReadonlyMap<string, string> }, say: Say) {
  const { form, reviews, parts, stops } = lesson, limits = program.reading;
  if (!form) { if (reviews || parts) say('form', 'reviews và parts chỉ dùng cho bài ôn tập (form: "review") và bài kiểm tra (form: "test")'); return; }
  const name = NAMES[form], sheets = stops.slice(0, -1);
  if (!limits?.rhymes) { say('form', `Chương trình ${program.names.vi} không dạy vần nên chưa có ${name.toLowerCase()}`); return; }
  if (!reviews || !parts) { say('form', `${name} cần có reviews (mã các bài được ôn) và parts (các buổi)`); return; }

  /* ----- sheets and parts ----- */
  if (stops.at(-1)!.kind !== 'finish' || sheets.some(s => s.kind !== 'sheet')) say('stops', `${name} gồm các phiếu (sheet) rồi tới Về đích (finish), không có chặng khác`);
  if (parts.flatMap(p => p.stops).join() !== sheets.map(s => s.id).join()) say('parts', 'Các buổi phải gồm đủ các phiếu, mỗi phiếu một lần, theo đúng thứ tự trong bài');
  parts.forEach((p, i) => { if (p.minutes > program.maxMinutes) say(`parts.${i}`, `Buổi "${p.title}" dài ${p.minutes} phút, chương trình ${program.names.vi} chỉ cho tối đa ${program.maxMinutes} phút một buổi`); });
  const minutes = parts.reduce((n, p) => n + p.minutes, 0); if (minutes !== lesson.durationMinutes) say('durationMinutes', `Các buổi cộng lại là ${minutes} phút nhưng bài ghi ${lesson.durationMinutes} phút`);
  if (lesson.newWords?.length) say('newWords', `${name} không dạy từ mới`);

  /* ----- everything that was promised is asked for ----- */
  for (const id of repeated(reviews)) say('reviews', `Bài "${id}" ghi hai lần`);
  const teachers = new Set(rhymes.values()); for (const id of reviews) if (!teachers.has(id)) say('reviews', `Bài "${id}" không đứng trước bài này, hoặc không dạy vần nào`);
  for (const [id, asked] of questionsOf(lesson, rhymes)) if (teachers.has(id) && asked.length < ENOUGH[form]) say('reviews', `Bài "${id}" mới có ${asked.length} câu, cần ít nhất ${ENOUGH[form]} câu`);
  if (form === 'review') {
    const asked = new Set(wordsAsked(lesson).flatMap(q => q.words.flatMap(rhymeNames))), missing = [...rhymes].filter(([r, id]) => reviews.includes(id) && !asked.has(r)).map(([r]) => r);
    if (missing.length) say('reviews', `Chưa có câu nào ôn vần: ${missing.join(', ')}`);
  }

  /* ----- sentences and passages ----- */
  stops.forEach((s, i) => s.activities.forEach((a, k) => {
    const at = `stops.${i}.activities.${k}`;
    if (a.type === 'order') a.items.forEach((q, n) => { const text = q.pieces.join(' '); if (!isSentence(text)) say(`${at}.items.${n}`, `"${text}" phải là một câu: chữ đầu viết hoa, cuối câu có dấu chấm`); });
    if (a.type === 'columns' && a.look === 'words') a.items.forEach((q, n) => a.items.forEach((other, m) => { const word = `${q.a} ${other.b}`; if (n !== m && learnt.has(syllables(word).join(' '))) say(`${at}.items.${n}`, `"${word}" cũng là một từ, nên bé nối được hai cách`); }));
    if (a.type !== 'passage') return;
    checkLength(a, limits, at, say);
    a.sentences.forEach((x, n) => { if (countSentences(x) !== 1) say(`${at}.sentences.${n}`, `"${x}" có ${countSentences(x)} câu, mỗi dòng phải là đúng một câu`); });
    const after = s.activities.slice(k + 1), end = after.findIndex(x => x.type === 'passage');
    checkQuestions((end < 0 ? after : after.slice(0, end)).flatMap(x => (x.type === 'choose' ? x.items : [])), limits, at, say);
  }));
}

/** The exercises that only worksheets have. */
export function checkSheetActivity(a: Of<'columns'> | Of<'fill-letters'> | Of<'swap-part'>, at: string, say: Say) {
  if (a.type === 'columns') {
    for (const side of ['a', 'b'] as const) for (const x of repeated(a.items.map(q => q[side].toLowerCase()))) say(at, `"${x}" có ở hai cặp, bé sẽ không biết nối cặp nào`);
    a.items.forEach((q, n) => {
      const where = `${at}.items.${n}`, most = a.look === 'words' ? WORD : HALF;
      for (const x of [q.a, q.b]) {
        if (x.length > most) say(where, `"${x}" quá dài để viết trên thẻ (tối đa ${most} ký tự)`);
        if (a.look === 'words' && syllables(x).length !== 1) say(where, `"${x}" phải là đúng một tiếng`);
      }
      if (a.look === 'sentences' && !isSentence(`${q.a} ${q.b}`)) say(where, `"${q.a} ${q.b}" phải là một câu: chữ đầu viết hoa, cuối câu có dấu chấm`);
    });
    return;
  }
  if (a.type === 'fill-letters') {
    for (const x of repeated(a.letters)) say(at, `Chữ "${x}" có hai lần`);
    for (const x of a.letters) if (!(ONSETS as readonly string[]).includes(x)) say(at, `"${x}" không phải âm đầu của tiếng Việt`);
    for (const x of [...repeated(a.items.map(q => q.word.toLowerCase())), ...repeated(a.items.map(q => `hình ${q.image}`))]) say(at, `"${x}" có hai lần`);
    const used = new Set(a.items.map(q => partsOf(q.word)?.onset)); for (const x of a.letters) if (!used.has(x)) say(at, `Chưa có từ nào bắt đầu bằng "${x}", nên bé đoán được mà không cần đọc`);
    a.items.forEach((q, n) => { const p = partsOf(q.word); if (!p) say(`${at}.items.${n}`, `"${q.word}" phải là đúng một tiếng tiếng Việt`); else if (!a.letters.includes(p.onset)) say(`${at}.items.${n}`, `Từ "${q.word}" không bắt đầu bằng ${a.letters.join(' hay ')}`); });
    return;
  }
  a.items.forEach((q, n) => {
    const where = `${at}.items.${n}`, from = partsOf(q.from.word);
    if (!from) { say(where, `"${q.from.word}" phải là đúng một tiếng tiếng Việt`); return; }
    if (q.from.image === q.to.image) say(where, 'Hai từ phải có hình khác nhau');
    if (!q.choices.includes(q.to.word)) say(where, `Các thẻ chưa có "${q.to.word}" nên bé không làm đúng được`);
    for (const x of repeated(q.choices)) say(where, `Thẻ "${x}" có hai lần`);
    for (const x of new Set([q.to.word, ...q.choices])) {
      const p = partsOf(x), changed = p && (['onset', 'rhyme', 'tone'] as const).filter(k => p[k] !== from[k]);
      if (!p || changed!.length !== 1 || changed![0] !== a.part) say(where, `"${x}" phải khác "${q.from.word}" đúng một chỗ là ${PARTS[a.part]}`);
      else if (a.part === 'onset' && !(p.onset && from.onset)) say(where, `"${p.onset ? q.from.word : x}" không có chữ đầu để đổi`);
    }
  });
}
