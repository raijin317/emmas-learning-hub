/* Every Vietnamese line the website can say to a child, so that they can be recorded. It asks the same functions the screens use.
   Only what belongs to the stops of a lesson has a voice: instructions, hints, words, sentences. Greetings, titles and what the guide says on the way are only written.
   Praise is marked: every lesson has its own, so it costs a lot and teaches little. It is only written on the screen.
   Sentences that a game puts together while it is played ("Trên thuyền có 5 quả...") stay silent. */
import { hasWords, stepsOf } from '../../apps/web/src/learn/steps.ts';
import { inWords } from '../../apps/web/src/learn/numbers.ts';
import { split } from '../../apps/web/src/learn/reading.ts';
import { lineId, rhymeInside, rhymeWhole, sentencesOf, type Spoken } from '../../apps/web/src/learn/spoken.ts';
import { album, cupLine, type Badge } from '../../apps/web/src/learn/trophies.ts';
import { WORDS, type Words } from '../../apps/web/src/learn/words.ts';
import { SAMPLES } from '../../apps/web/src/parent/samples.ts';
import type { Activity, Lesson } from '#content';
import type { Library } from '../library/load.ts';
import { kindOf } from './vbee.ts';

const VI = 'vi-VN';
export interface Line { id: string; /** What is really said. */ text: string; /** The lesson that says it first; empty for the website itself. */ lesson: string; /** Only said when something is done. */ praise: boolean; /** Read for its own sake: a word, a rhyme, a sentence or passage of the lesson. Everything else tells the child what to do. */ reading: boolean }
type Said = Spoken | { praise: Spoken };
const cheer = (praise: Spoken): Said => ({ praise });

const upTo = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => inWords(from + i + 1, VI));
/** Blocks and hints anywhere inside a game. */
function* inside(value: unknown, key = ''): Generator<Said> {
  if (typeof value === 'string') { if (/^(hints?|praise|pieces|reasons)$/.test(key) && hasWords(value)) yield key === 'praise' ? cheer(value) : value; }
  else if (Array.isArray(value)) for (const v of value) yield* inside(v, key);
  else if (value && typeof value === 'object') { if ('text' in value && typeof value.text === 'string') yield value as Spoken; for (const [k, v] of Object.entries(value)) yield* inside(v, k); }
}

function ofActivity(a: Activity, t: Words, lesson: Lesson): Said[] {
  const helped = lesson.form !== 'test', words = (texts: readonly string[]) => texts.flatMap(text => split(text).words), news = (lesson.newWords ?? []).map(w => w.note ?? w.text);
  switch (a.type) {
    case 'choose': case 'listen-choose': return a.items.flatMap(q => [...(a.type === 'choose' ? q.options.filter(o => o.text && hasWords(o.text)).map(o => ({ text: o.text!, speech: o.speech })) : []), ...q.hints, ...(q.quote ? [q.quote] : []), cheer(q.praise ?? a.praise ?? t.right)]);
    case 'drag-drop': return a.items.flatMap(q => [...q.hints, cheer(q.praise ?? a.praise ?? t.right)]);
    case 'order': return a.items.flatMap(q => [...q.pieces, ...q.hints, cheer(q.praise ?? a.praise ?? t.right)]);
    case 'match': return [
      ...a.items.flatMap(({ a: one, b: two }) => [[one, two], [two, one]].flatMap(([x, other]) => (!x!.image && (x!.speech || x!.audio || other!.image) ? [x!] : []))), ...a.items.flatMap(i => i.hint ?? []), ...a.hints,
      ...a.items.map(i => cheer(i.praise ?? t.pair)), cheer(a.praise ?? t.great),
    ];
    case 'tap-count': return [...upTo(0, a.count), cheer(a.praise ?? t.counted)];
    case 'merge-groups': return [a.praise ? cheer(a.praise) : `${a.a} + ${a.b} = ${a.a + a.b}`];
    case 'number-line': return [...upTo(a.from, a.from + a.by), a.praise ? cheer(a.praise) : `${a.from} + ${a.by} = ${a.from + a.by}`];
    case 'picture-explore': return [...a.spots.map(s => s.word), cheer(a.praise ?? t.spots(0))];
    case 'word-cards': return [...a.words, cheer(a.praise ?? t.great)];
    case 'rhyme-cards': return a.rhymes.flatMap((r, i) => [...r.words, cheer(i === a.rhymes.length - 1 && a.praise ? a.praise : t.rhymeDone(rhymeInside(r)))]);
    case 'build-word': return a.items.flatMap(q => [{ text: q.word, speech: q.speech, audio: q.audio }, ...q.rhymes.map(rhymeWhole), ...q.hints, cheer(q.praise ?? a.praise ?? t.right)]);
    case 'columns': return a.items.flatMap(q => [q.a, q.b, `${q.a} ${q.b}`, ...a.hints, ...(helped ? [t.paper.lookBelow] : [])]);
    case 'fill-letters': return a.items.flatMap(q => [q.word, ...q.hints]);
    case 'swap-part': return a.items.flatMap(q => [q.from.word, ...q.choices, ...(helped ? [t.paper.lookAgain] : [])]);
    case 'sentence-cards': return [...words(a.sentences.map(s => s.text)), ...a.sentences, ...news, cheer(a.praise ?? t.great)];
    case 'passage': return [...a.sentences, ...words(a.sentences), ...news];
    case 'open-question': return [...(a.suggestions ?? []), cheer(a.praise ?? t.great)];
    case 'finish': return [];
    case 'game': return [...inside(a), ...[t.right, t.pair, t.treasure, t.trainGoes, t.crossed, t.sold, t.great].map(cheer), t.why, t.plankBack, t.emptyBasket, t.basketFull, t.emptyBoat];
  }
}
/** What a child reads in a lesson, or hears in order to read it. */
const readIn = (lesson: Lesson): string[] => lesson.stops.flatMap(s => s.activities.flatMap((a): string[] => {
  switch (a.type) {
    case 'sentence-cards': return a.sentences.map(x => x.text);
    case 'passage': return [...a.sentences];
    case 'order': return a.items.map(q => q.pieces.join(' '));
    case 'columns': return a.look === 'sentences' ? a.items.flatMap(q => [q.a, q.b, `${q.a} ${q.b}`]) : [];
    case 'drag-drop': return a.items.map(q => `${q.before} ${q.answer} ${q.after}`.replace(/ (?=[.,!?])/g, '').trim());
    case 'choose': case 'listen-choose': return a.items.flatMap(q => [...q.options.flatMap(o => o.text ?? []), ...(q.quote ? [q.quote] : [])]);
    default: return [];
  }
}));
function ofLesson(lesson: Lesson, t: Words): Said[] {
  return [
    ...(lesson.form === 'test' ? [t.paper.oneMoreTry, t.paper.answer] : []),
    ...lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'finish' ? [a.instruction, a.badge].map(cheer) : [...stepsOf({ ...s, activities: [a] }).flatMap(step => step.say), ...ofActivity(a, t, lesson)]))),
  ];
}
/** The samples of the settings page, and the trophies of as many lessons as the library has. */
function ofWebsite(library: Library): { often: Said[]; trophies: Said[] } {
  const t = WORDS.vi, badge: Badge = { id: '', name: '', cover: '', subject: '' };
  const albums = Array.from({ length: library.lessons.length + 1 }, (_, n) => album(Array.from({ length: n }, () => badge))), won = albums.at(-1)!.pages.filter(p => p.done);
  return {
    often: SAMPLES.map(([text]) => text),
    trophies: [...albums.map(cupLine), ...albums[0]!.pages.map(p => p.name), ...won.flatMap(p => [t.cupSay(p.name, p.upTo, false), t.cupSay(p.name, p.upTo, true)])].map(cheer),
  };
}

/** Each sentence once, in the order in which a child meets them. only: just what that lesson says; an empty text means the website itself. */
export function linesOf(library: Library, only?: string): Line[] {
  const all = new Map<string, Line>(), site = ofWebsite(library), rules = new Set(library.lessons.flatMap(l => l.lesson?.stops ?? []).flatMap(x => x.activities).flatMap(a => (a.type === 'fill-letters' && a.rule ? sentencesOf(a.rule, VI) : [])).map(lineId)), read = new Set(library.lessons.flatMap(l => (l.lesson && !l.issues.length ? readIn(l.lesson) : [])).flatMap(x => sentencesOf(x, VI)).map(lineId));
  const add = (lesson: string, said: readonly Said[]) => {
    for (const x of said) {
      const praise = typeof x !== 'string' && 'praise' in x, what = praise ? x.praise : x; if (typeof what !== 'string' && what.audio) continue;
      for (const text of sentencesOf(what, VI)) { const id = lineId(text), known = all.get(id); if (/[\p{L}\d]/u.test(text) && (!known || (known.praise && !praise))) all.set(id, { id, text, lesson, praise, reading: !rules.has(id) && (read.has(id) || kindOf(text) !== 'line' || /^\p{Ll}[^:]*$/u.test(text)) }); }
    }
  };
  if (only === '') { add('', site.often); return [...all.values()]; }
  for (const { id, lesson, issues } of [...library.lessons].sort((a, b) => (a.lesson?.order ?? 0) - (b.lesson?.order ?? 0))) {
    const subject = library.subjects.find(s => s.id === lesson?.subject);
    if (lesson && !issues.length && (!only || id === only) && subject?.speechLanguage.startsWith('vi')) add(id, ofLesson(lesson, WORDS[subject.uiLanguage]));
  }
  if (!only) { add('', site.often); add('', site.trophies); }
  return [...all.values()];
}
