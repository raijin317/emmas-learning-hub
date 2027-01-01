import type { Activity, GameName, Lesson } from './schema.ts';

export interface ScoredItem { id: string; skill: string; source: 'practice' | 'comprehension' | 'game' }
/** Every question whose answer is recorded. */
export function scoredItems(lesson: Lesson): ScoredItem[] {
  return lesson.stops.flatMap(stop => stop.activities.flatMap((a, k) => {
    if (!('items' in a)) return [];
    const source = a.type === 'game' ? 'game' as const : stop.kind === 'comprehension' || (stop.kind === 'sheet' && stop.activities.slice(0, k).some(x => x.type === 'passage')) ? 'comprehension' as const : 'practice' as const;
    return a.items.map(i => ({ id: i.id, skill: i.skill, source }));
  }));
}

/** The ways to practise that can be drawn for a lesson. Talking with a parent is an extra. */
export const PRACTICES = ['choose', 'listen-choose', 'drag-drop', 'match', 'order'] as const satisfies readonly Activity['type'][];
/** Only for programs that teach rhymes. */
export const RHYME_PRACTICES = [...PRACTICES, 'build-word'] as const satisfies readonly Activity['type'][];
/** What a worksheet of a review or a test may hold. */
export const SHEET_ACTIVITIES = ['choose', 'listen-choose', 'order', 'columns', 'fill-letters', 'swap-part', 'passage'] as const satisfies readonly Activity['type'][];
const EXERCISES = [...RHYME_PRACTICES, 'columns', 'fill-letters', 'swap-part'] as const satisfies readonly Activity['type'][];
export type Exercise = (typeof EXERCISES)[number] | GameName;
/** The kinds of exercise a child meets in this lesson, each once. */
export const exercisesOf = (lesson: Lesson): Exercise[] => [...new Set(lesson.stops.flatMap(s => (s.kind === 'practice' || s.kind === 'comprehension' || s.kind === 'game' || s.kind === 'sheet' ? s.activities : [])).flatMap((a): Exercise[] => (a.type === 'game' ? [a.template] : (EXERCISES as readonly string[]).includes(a.type) ? [a.type as Exercise] : [])))];
