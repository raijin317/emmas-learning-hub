/* A fresh, empty database in memory for each test file, on the same D1 engine Cloudflare uses locally. */
import { readdirSync, readFileSync } from 'node:fs';
import { getPlatformProxy } from 'wrangler';
import app from '../../apps/api/src/index.ts';
import type { Database, Env } from '../../apps/api/src/db.ts';

const MIGRATIONS = 'apps/api/migrations';
export const SECRET = 'test-only-secret-test-only-secret-0000';

export async function startServer() {
  const proxy = await getPlatformProxy<{ DB: Database }>({ persist: false });
  const db = proxy.env.DB, env: Env = { DB: db, AUTH_SECRET: SECRET };
  for (const file of readdirSync(MIGRATIONS).sort()) {
    const sql = readFileSync(`${MIGRATIONS}/${file}`, 'utf8').replace(/^\s*--.*$/gm, '');
    await db.batch(sql.split(/;\s*$/m).map(s => s.trim()).filter(Boolean).map(s => db.prepare(s)));
  }
  /** Calls the server like a browser on our own page. `cookie` is what signIn returned. */
  const call = async (method: string, path: string, { body, cookie, headers }: { body?: unknown; cookie?: string; headers?: Record<string, string> } = {}) => {
    const response = await app.request(`https://hub.test/api${path}`, {
      method, body: body === undefined ? undefined : JSON.stringify(body),
      headers: { ...(method === 'GET' ? {} : { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin' }), ...(cookie ? { Cookie: cookie } : {}), ...headers },
    }, env);
    return { status: response.status, headers: response.headers, data: await response.json() as Record<string, unknown> };
  };
  /** The answer as it is, for things that are not JSON. */
  const raw = async (path: string, cookie?: string) => app.request(`https://hub.test/api${path}`, { headers: cookie ? { Cookie: cookie } : {} }, env);
  const signIn = async (role: 'parent' | 'student', username: string, password: string) => {
    const r = await call('POST', '/login', { body: { role, username, password } });
    if (r.status !== 200) throw new Error(`sign-in failed: ${r.status} ${JSON.stringify(r.data)}`);
    return r.headers.get('Set-Cookie')!.split(';')[0]!;
  };
  return { db, env, call, raw, signIn, stop: () => proxy.dispose() };
}
