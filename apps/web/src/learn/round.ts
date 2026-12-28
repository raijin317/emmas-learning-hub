/* One round through a lesson: where the child is and how each question went. Plain functions, so they can be tested without a screen. */
import type { Lesson } from '#content';

export interface Answer { item: string; retries: number; at: number }
export interface Round { id: string; lesson: string; startedAt: number; at: number; seconds: number; stop: string | null; done: string[]; tries: Record<string, number>; answers: Answer[] }

export const newRound = (lesson: string, now = Date.now()): Round => ({ id: crypto.randomUUID(), lesson, startedAt: now, at: now, seconds: 0, stop: null, done: [], tries: {}, answers: [] });
const answered = (r: Round, item: string) => r.answers.some(a => a.item === item);

/** A wrong try. It counts until the question has been answered. */
export const miss = (r: Round, item: string, now = Date.now()): Round => (answered(r, item) ? r : { ...r, at: now, tries: { ...r.tries, [item]: (r.tries[item] ?? 0) + 1 } });
/** The right answer. Only the first one counts, so leaving a stop and coming back never counts a question twice. */
export const solve = (r: Round, item: string, now = Date.now()): Round => (answered(r, item) ? r : { ...r, at: now, answers: [...r.answers, { item, retries: r.tries[item] ?? 0, at: now }] });
export const pass = (r: Round, stop: string, now = Date.now()): Round => (r.done.includes(stop) ? r : { ...r, at: now, done: [...r.done, stop] });

/** The first stop the child has not finished. Equal to the number of stops when everything is done. */
export const placeOf = (stops: Lesson['stops'], r: Round | null): number => { const i = stops.findIndex(s => !r?.done.includes(s.id)); return i < 0 ? stops.length : i; };
