/* Unsaved changes to a lesson, and how they survive when the lesson changes under the parent's hands. */
import type { Value } from '#content/edits';

export interface Edited { changes: Record<string, Value>; hidden: readonly string[] }
/** stamp: which version of the lesson and of the family's edit the parent had in front of them; base: that edit. */
export interface Kept extends Edited { stamp: string; base: Edited }

/** Lays only what the parent has done since base over the newest edit. Where both changed the same thing, the words on this page win: the parent sees them before saving. */
export function rebase({ changes, hidden, base }: Kept, newest: Edited): Edited {
  const next = { ...newest.changes };
  for (const key of new Set([...Object.keys(changes), ...Object.keys(base.changes)])) if (changes[key] !== base.changes[key]) { if (changes[key] === undefined) delete next[key]; else next[key] = changes[key]; }
  const shown = base.hidden.filter(h => !hidden.includes(h)), gone = hidden.filter(h => !base.hidden.includes(h));
  return { changes: next, hidden: [...new Set([...newest.hidden, ...gone])].filter(h => !shown.includes(h)) };
}
