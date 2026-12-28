export interface Me { role: 'parent' | 'student'; id: string; name: string; avatar: string | null }
export type Failure = { ok: false; error: string; minutes?: number };
export type Result<T> = ({ ok: true } & T) | Failure;

/* Set by the app: called when the server says the session is over, so every screen reacts the same way. */
let onSignedOut = () => {};
export const whenSignedOut = (run: () => void) => { onSignedOut = run; };

/** error is 'offline' when the server cannot be reached; otherwise it is the word the server sent. */
export async function call<T>(method: 'GET' | 'POST' | 'PUT', path: string, body?: object): Promise<Result<T>> {
  try {
    const r = await fetch(`/api${path}`, method === 'GET' ? {} : { method, keepalive: method === 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) });
    const data = await r.json();
    if (r.ok) return { ok: true, ...data };
    if (data.error === 'signed-out') onSignedOut();
    return { ok: false, ...data };
  } catch { return { ok: false, error: 'offline' }; }
}
