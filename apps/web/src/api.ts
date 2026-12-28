export interface Me { role: 'parent' | 'student'; id: string; name: string; avatar: string | null }
export type Failure = { ok: false; error: string; minutes?: number };
export type Result<T> = ({ ok: true } & T) | Failure;

/* Set by the app: called when the server says the session is over, so every screen reacts the same way. */
let onSignedOut = () => {};
export const whenSignedOut = (run: () => void) => { onSignedOut = run; };

const PATIENCE = 12_000;
let visit = 0; // grows with every sign-in and sign-out: a late answer that belongs to the child before must not sign out the one who is here now

/** error is 'offline' when the server cannot be reached or takes too long; otherwise it is the word the server sent. */
export async function call<T>(method: 'GET' | 'POST' | 'PUT', path: string, body?: object): Promise<Result<T>> {
  const mine = path === '/login' || path === '/logout' ? ++visit : visit, late = new AbortController(), timer = setTimeout(() => late.abort(), PATIENCE);
  try {
    const r = await fetch(`/api${path}`, method === 'GET' ? { signal: late.signal } : { method, signal: late.signal, keepalive: method === 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) });
    const data = await r.json();
    if (r.ok) return { ok: true, ...data };
    if (data.error === 'signed-out' && mine === visit) onSignedOut();
    return { ok: false, ...data };
  } catch { return { ok: false, error: 'offline' }; } finally { clearTimeout(timer); }
}
