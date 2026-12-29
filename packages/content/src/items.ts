import type { Activity, GameName, Lesson } from './schema.ts';

export interface ScoredItem { id: string; skill: string; source: 'practice' | 'comprehension' | 'game' }
/** Every question whose answer is recorded. */
export function scoredItems(lesson: Lesson): ScoredItem[] {
  return lesson.stops.flatMap(stop => stop.activities.flatMap(a => 'items' in a
    ? a.items.map(i => ({ id: i.id, skill: i.skill, source: a.type === 'game' ? 'game' as const : stop.kind === 'comprehension' ? 'comprehension' as const : 'practice' as const })) : []));
}

/** The ways to practise that can be drawn for a lesson. Talking with a parent is an extra. */
export const PRACTICES = ['choose', 'listen-choose', 'drag-drop', 'match', 'order'] as const satisfies readonly Activity['type'][];
/** Only for programs that teach rhymes. */
export const RHYME_PRACTICES = [...PRACTICES, 'build-word'] as const satisfies readonly Activity['type'][];
export type Exercise = (typeof RHYME_PRACTICES)[number] | GameName;
/** The kinds of exercise a child meets in this lesson, each once. */
export const exercisesOf = (lesson: Lesson): Exercise[] => [...new Set(lesson.stops.flatMap(s => (s.kind === 'practice' || s.kind === 'comprehension' || s.kind === 'game' ? s.activities : [])).flatMap((a): Exercise[] => (a.type === 'game' ? [a.template] : (RHYME_PRACTICES as readonly string[]).includes(a.type) ? [a.type as Exercise] : [])))];
