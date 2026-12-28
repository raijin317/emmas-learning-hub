import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import app from '../apps/api/src/index.ts';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { SECRET, startServer } from './helpers/server.ts';

let s: Awaited<ReturnType<typeof startServer>>;
const ids: Record<string, string> = {}, cookie: Record<string, string> = {};
beforeAll(async () => {
  s = await startServer();
  for (const f of ['a', 'b']) {
    const familyId = await createFamily(s.db, `Nhà ${f}`);
    ids[`parent-${f}`] = await createParent(s.db, SECRET, { familyId, username: `me-${f}`, displayName: `Mẹ ${f}`, password: 'matkhau1' });
    ids[`kid-${f}`] = await createStudent(s.db, SECRET, { familyId, username: `be-${f}`, name: `Bé ${f}`, age: 6, avatar: 'turtle', password: '4821' });
    cookie[`parent-${f}`] = await s.signIn('parent', `me-${f}`, 'matkhau1');
    cookie[`kid-${f}`] = await s.signIn('student', `be-${f}`, '4821');
  }
});
afterAll(() => s.stop());

/* Every address the server knows, read from the server itself, so a new one cannot be forgotten here. */
const PUBLIC = ['GET /api/health', 'POST /api/login', 'POST /api/logout'];
const routes = [...new Set(app.routes.filter(r => r.method !== 'ALL').map(r => `${r.method} ${r.path}`))];
const closed = routes.filter(r => !PUBLIC.includes(r)).map(r => { const [method, path] = r.split(' ') as [string, string]; return { r, method, path: path.replace('/api', '') }; });
const fill = (path: string) => path.replace(/:\w+/g, ids['kid-a']!);

describe('every closed address', () => {
  test('the list is not empty and has no surprise', () => { expect(closed.length).toBeGreaterThanOrEqual(4); for (const c of closed) expect(c.path).toMatch(/^\/(me$|parent\/|student\/)/); });
  test.each(closed)('$r needs a session', async ({ method, path }) => {
    for (const c of [undefined, 'sid=', 'sid=made-up', `sid=${'0'.repeat(64)}`]) expect((await s.call(method, fill(path), { cookie: c, body: method === 'GET' ? undefined : {} })).status).toBe(401);
  });
  test.each(closed.filter(c => c.path.startsWith('/parent/')))('$r refuses a student', async ({ method, path }) => {
    expect((await s.call(method, fill(path), { cookie: cookie['kid-a'], body: method === 'GET' ? undefined : {} })).status).toBe(403);
  });
  test.each(closed.filter(c => c.path.startsWith('/student/')))('$r refuses a parent', async ({ method, path }) => {
    expect((await s.call(method, fill(path), { cookie: cookie['parent-a'], body: method === 'GET' ? undefined : {} })).status).toBe(403);
  });
});

test('a parent sees only the children of the same family', async () => {
  const list = await s.call('GET', '/parent/students', { cookie: cookie['parent-a'] });
  expect((list.data.students as { id: string }[]).map(x => x.id)).toEqual([ids['kid-a']]);
  expect((await s.call('GET', `/parent/students/${ids['kid-a']}`, { cookie: cookie['parent-a'] })).status).toBe(200);
  const other = await s.call('GET', `/parent/students/${ids['kid-b']}`, { cookie: cookie['parent-a'] }), missing = await s.call('GET', '/parent/students/khong-co', { cookie: cookie['parent-a'] });
  expect([other.status, other.data]).toEqual([404, { error: 'not-found' }]);
  expect([missing.status, missing.data]).toEqual([other.status, other.data]);
});
test('a family sent by the browser is ignored', async () => {
  const r = await s.call('GET', '/parent/students?family_id=b&familyId=b', { cookie: cookie['parent-a'], headers: { 'X-Family-Id': 'b' } });
  expect((r.data.students as { id: string }[]).map(x => x.id)).toEqual([ids['kid-a']]);
});
test('no answer ever contains a password, salt or hash', async () => {
  for (const [who, path] of [['parent-a', '/me'], ['parent-a', '/parent/students'], ['parent-a', `/parent/students/${ids['kid-a']}`], ['kid-a', '/me'], ['kid-a', '/student/lessons']] as const)
    expect(JSON.stringify((await s.call('GET', path, { cookie: cookie[who] })).data)).not.toMatch(/password|salt|hash|family/i);
});
test('another website cannot act for a signed-in family', async () => {
  const send = (headers: Record<string, string>) => s.call('POST', '/logout', { cookie: cookie['parent-b'], body: {}, headers });
  expect((await send({ 'Sec-Fetch-Site': 'cross-site' })).status).toBe(403);
  expect((await send({ 'Sec-Fetch-Site': '', Origin: 'https://evil.test' })).status).toBe(403);
  expect((await send({ 'Content-Type': 'text/plain' })).status).toBe(403);
  expect((await s.call('GET', '/me', { cookie: cookie['parent-b'] })).status).toBe(200);
});
test('answers are never kept by the browser cache', async () => {
  for (const c of [undefined, cookie['parent-a']]) expect((await s.call('GET', '/me', { cookie: c })).headers.get('Cache-Control')).toBe('no-store');
});
test('unknown addresses: 401 for strangers, 404 when signed in', async () => {
  expect((await s.call('GET', '/khong-co')).status).toBe(401);
  expect((await s.call('GET', '/khong-co', { cookie: cookie['kid-a'] })).status).toBe(404);
});
