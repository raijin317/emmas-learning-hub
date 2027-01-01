/* Lessons that together hold every kind of activity and every game: the samples, made-up ones for the newer games and the rhymes, and whatever library/ has. */
import type { Lesson } from '#content';
import { loadLibrary } from '../../scripts/library/load.ts';
import { EN_GAMES, VI_GAMES } from './games.ts';
import { FULLEST, rhymeLesson } from './rhymes.ts';
import { SAMPLES } from './samples.ts';
import { reviewLesson, testLesson } from './sheets.ts';

export const samples = loadLibrary(SAMPLES).lessons.map(l => l.lesson!);
const like = (id: string) => structuredClone(samples.find(l => l.id === id)!), rhymes = rhymeLesson(like('vi-pre-ferry'));
const withStops = (base: Lesson, id: string, activities: Lesson['stops'][number]['activities'], kind: Lesson['stops'][number]['kind']): Lesson => ({ ...base, id, stops: [base.stops[0]!, ...activities.map((a, i) => ({ id: `x${i}`, kind, title: `Game ${i + 1}`, icon: 'star', activities: [a] })), base.stops.at(-1)!] });
export const everyKind: Lesson[] = [...samples, withStops(like('math-g1-market'), 'made-games-vi', VI_GAMES, 'game'), withStops(like('en-g1-farm'), 'made-games-en', EN_GAMES, 'game'),
  rhymes, withStops(rhymes, 'made-rhymes-long', FULLEST, 'learn'), reviewLesson(like('vi-pre-ferry')), testLesson(like('vi-pre-ferry')), ...loadLibrary().lessons.flatMap(l => l.lesson ?? [])];
