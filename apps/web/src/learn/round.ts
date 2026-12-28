/* One round through a lesson: where the child is and how each question went. Plain functions, so they can be tested without a screen. */
import type { Lesson } from '#content';

export interface Answer { item: string; retries: number; at: number }
export interface Round { id: string; lesson: string; startedAt: number; at: number; seconds: number; stop: string | null; done: string[]; tries: Record<string, number>; answers: Answer[]; /** The child reached the end of the lesson it was given, even if that lesson has grown since. */ finished: boolean }

export const newRound = (lesson: string, now = Date.now()): Round => ({ id: crypto.randomUUID(), lesson, startedAt: now, at: now, seconds: 0, stop: null, done: [], tries: {}, answers: [], finished: false });
const answered = (r: Round, item: string) => r.answers.some(a => a.item === item);

/** A wrong try. It counts until the question has been answered. */
export const miss = (r: Round, item: string, now = Date.now()): Round => (answered(r, item) ? r : { ...r, at: now, tries: { ...r.tries, [item]: (r.tries[item] ?? 0) + 1 } });
/** The right answer. Only the first one counts, so leaving a stop and coming back never counts a question twice. */
export const solve = (r: Round, item: string, now = Date.now()): Round => (answered(r, item) ? r : { ...r, at: now, answers: [...r.answers, { item, retries: r.tries[item] ?? 0, at: now }] });
export const pass = (r: Round, stop: string, now = Date.now()): Round => (r.done.includes(stop) ? r : { ...r, at: now, done: [...r.done, stop] });
/** The last stop. */
export const finish = (r: Round, stop: string, now = Date.now()): Round => ({ ...pass(r, stop, now), finished: true });
/** One round that went on in two tabs: whatever was done in either of them counts, and the first answer to a question stays. */
export function join(a: Round, b: Round): Round {
  const tries = { ...a.tries }, first = new Map<string, Answer>();
  for (const [item, n] of Object.entries(b.tries)) tries[item] = Math.max(tries[item] ?? 0, n);
  for (const x of [...a.answers, ...b.answers].sort((x, y) => x.at - y.at)) if (!first.has(x.item)) first.set(x.item, x);
  return { ...(a.at > b.at ? a : b), startedAt: Math.min(a.startedAt, b.startedAt), seconds: Math.max(a.seconds, b.seconds), done: [...new Set([...a.done, ...b.done])], tries, answers: [...first.values()], finished: a.finished || b.finished };
}

/** The first stop the child has not finished. Equal to the number of stops when everything is done. */
export const placeOf = (stops: Lesson['stops'], r: Round | null): number => { const i = stops.findIndex(s => !r?.done.includes(s.id)); return i < 0 ? stops.length : i; };
