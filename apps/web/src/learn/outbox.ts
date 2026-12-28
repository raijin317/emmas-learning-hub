/* Rounds that still have to reach the server. They wait on this device, so a lost connection never loses an answer.
   Every round is kept with the child it belongs to: another child on the same tablet never sends it. */
import { call } from '../api.ts';
import type { Round } from './round.ts';

const KEY = 'emma-outbox', AGAIN = 20_000;
interface Letter { child: string; round: Round }
let memory: Letter[] = [], active: string | null = null, sending: Promise<void> | null = null, timer: ReturnType<typeof setTimeout> | undefined;

/* Read again every time, because another tab may have changed the list. Private browsing: kept in memory until the page closes. */
function read(): Letter[] {
  try { const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null'); return Array.isArray(list) ? list.filter((l): l is Letter => typeof l?.child === 'string' && typeof l?.round?.id === 'string' && Array.isArray(l.round.done) && Array.isArray(l.round.answers)) : memory; } catch { return memory; }
}
function write(next: Letter[]) { memory = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* see above */ } }

/** The newest round of a lesson that has not been sent yet. */
export const waiting = (child: string, lesson: string): Round | null => read().findLast(l => l.child === child && l.round.lesson === lesson)?.round ?? null;

export function post(child: string, round: Round): void {
  write([...read().filter(l => l.round.id !== round.id), { child, round }]);
  void flush();
}

/** Sends everything that waits for the child who is signed in, one after another. A round that changed while it was on its way is sent again. */
export function flush(): Promise<void> {
  sending ??= (async () => {
    clearTimeout(timer);
    for (let next; (next = read().find(l => l.child === active));) {
      const sent = JSON.stringify(next.round), r = await call('PUT', `/student/rounds/${next.round.id}`, { ...next.round, child: next.child });
      /* Refused for good (the lesson was taken away, for example): keeping it would only block the next ones. */
      if (!r.ok && !['not-found', 'bad-input', 'too-large'].includes(r.error)) { if (active) timer = setTimeout(() => void flush(), AGAIN); break; }
      if (!r.ok && r.error !== 'not-found') console.error('A round was refused:', r.error); // only a mistake in our own code can cause this
      write(read().filter(l => JSON.stringify(l.round) !== sent));
    }
  })().finally(() => { sending = null; });
  return sending;
}
const online = () => void flush();
/** Starts sending for the child who has just signed in. The function it returns stops it again. */
export function openOutbox(child: string): () => void {
  active = child; addEventListener('online', online);
  return () => { active = null; clearTimeout(timer); removeEventListener('online', online); };
}
