import type { Lesson } from './schema.ts';

export interface ScoredItem { id: string; skill: string; source: 'practice' | 'comprehension' | 'game' }
/** Every question whose answer is recorded. */
export function scoredItems(lesson: Lesson): ScoredItem[] {
  return lesson.stops.flatMap(stop => stop.activities.flatMap(a => 'items' in a
    ? a.items.map(i => ({ id: i.id, skill: i.skill, source: a.type === 'game' ? 'game' as const : stop.kind === 'comprehension' ? 'comprehension' as const : 'practice' as const })) : []));
}
