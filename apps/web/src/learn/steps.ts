/* A stop is shown as a row of screens. Every question gets its own screen; every other activity is one screen. */
import type { Activity, Lesson } from '#content';
import { rhymeAlone, type Spoken } from './spoken.ts';
import type { Words } from './words.ts';

export interface Step {
  key: string; activity: Activity;
  /** Which question of the activity this screen shows. */ item: number;
  /** The heading. */ ask: string;
  /** A smaller line above the heading. */ lead: string | null;
  /** What is read when the screen opens and when the child taps the big listen button. */ say: Spoken[];
}
export const hasWords = (text: string) => /\p{L}/u.test(text);
/** Pieces to drag or tap that hold more than a word or two get a smaller letter and may take several lines. */
export const roomy = (pieces: readonly string[]) => (pieces.some(p => p.length > 16) ? ' roomy' : '');

export function stepsOf(stop: Lesson['stops'][number]): Step[] {
  return stop.activities.flatMap((a): Step[] => {
    const one = (item: number, ask: string, say: Spoken[], lead: string | null = null): Step => ({ key: `${a.id}.${item}`, activity: a, item, ask, lead, say });
    switch (a.type) {
      /* "Ai đi đò?" is a heading. "5 + 2 = ?" is a sum under the instruction. */
      case 'choose': return a.items.map((q, i) => { const say = i ? [q.prompt] : [a.instruction, q.prompt]; return hasWords(q.prompt.text) ? one(i, q.prompt.text, say, a.instruction.text) : one(i, a.instruction.text, say); });
      case 'listen-choose': return a.items.map((q, i) => one(i, a.instruction.text, i ? [q.prompt] : [a.instruction, q.prompt]));
      case 'drag-drop': case 'order': return a.items.map((q, i) => { const ask = q.prompt ?? a.instruction; return one(i, ask.text, [ask]); });
      case 'rhyme-cards': return a.rhymes.map((r, i) => { const sound = rhymeAlone(r); return one(i, a.instruction.text, i ? [sound] : [a.instruction, sound]); });
      case 'build-word': return a.items.map((q, i) => { const word = { text: q.word, speech: q.speech, audio: q.audio }; return one(i, a.instruction.text, i ? [word] : [a.instruction, word]); });
      case 'swap-part': return a.items.map((q, i) => one(i, a.instruction.text, i ? [q.from.word] : [a.instruction, q.from.word]));
      case 'game': { const first = a.items[0]!; return [one(0, a.instruction.text, 'prompt' in first ? [a.instruction, first.prompt] : [a.instruction])]; }
      default: return [one(0, a.instruction.text, [a.instruction])];
    }
  });
}
/** The worksheets of a review or a test by part, as places in the lesson. A parent may have hidden some of them. */
export function sheetsByPart({ parts = [], stops }: Lesson): { no: number; title: string; sheets: number[] }[] {
  return parts.map(p => ({ title: p.title, sheets: p.stops.map(id => stops.findIndex(s => s.id === id)).filter(i => i >= 0) })).filter(p => p.sheets.length).map((p, i) => ({ no: i + 1, ...p }));
}
/** What a worksheet is called: "Phiếu 2", or "Phần 2" when it is all there is in its part. */
export function sheetName(lesson: Lesson, index: number, { paper }: Words): string { const part = sheetsByPart(lesson).find(p => p.sheets.includes(index)); return part?.sheets.length === 1 ? paper.part(part.no, lesson.form === 'test') : paper.sheet(index + 1); }
/** Hints go from a small nudge to a bigger one; the last one stays. A test has none. */
export const hintFor = (hints: readonly string[], tries: number) => hints[Math.min(tries, hints.length - 1)] ?? '';

/** Mixes the pieces. The result never stands in the right order already, unless every piece looks the same. */
export function shuffle<T>(list: readonly T[], look: (x: T) => string = String, random = Math.random): T[] {
  const out = [...list], solved = () => out.every((x, i) => look(x) === look(list[i]!));
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [out[i], out[k]] = [out[k]!, out[i]!]; }
  if (solved()) out.push(out.shift()!);
  return out;
}
/** Any order at all, also the one it had: with two tiles the right one must not always stand second. */
export const mix = <T>(list: readonly T[], random = Math.random): T[] => list.map(x => ({ x, lot: random() })).sort((a, b) => a.lot - b.lot).map(r => r.x);
/** The right column: no card stands next to its partner, so a line that goes straight across is never the answer. */
export function crossed(n: number, random = Math.random): number[] { for (;;) { const row = mix(Array.from({ length: n }, (_, i) => i), random); if (row.every((x, i) => x !== i)) return row; } }
/** Splits a text so that some words can be shown bigger: "7 quả" with "7" -> [["7", true], [" quả", false]]. */
export function strong(text: string, words: readonly string[]): [string, boolean][] {
  if (!words.length) return [[text, false]];
  const wanted = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length).join('|');
  return text.split(new RegExp(`(?<![\\p{L}\\p{N}])(${wanted})(?![\\p{L}\\p{N}])`, 'u')).flatMap((part, i): [string, boolean][] => (part ? [[part, i % 2 === 1]] : []));
}
