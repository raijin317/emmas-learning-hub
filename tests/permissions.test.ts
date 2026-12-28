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
    ids[`family-${f}`] = familyId;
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
test('lessons are listed and counted per child: not a brother or sister, not another family', async () => {
  const sibling = await createStudent(s.db, SECRET, { familyId: ids['family-a']!, username: 'be-a2', name: 'Bé a2', age: 5, avatar: 'rabbit', password: '4821' });
  const give = (kid: string, lesson: string, parent: string) => s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(kid, lesson, parent);
  const lesson = (id: string, status: string) => s.db.prepare(`INSERT INTO lessons VALUES (?1, 'math', 'g', 'set', 1, ?1, 1, 'h', '{"cover":"c"}', ?2, 1, 1)`).bind(id, status);
  await s.db.batch([
    s.db.prepare(`INSERT INTO subjects VALUES ('math', '{}', 1)`), s.db.prepare(`INSERT INTO programs VALUES ('math', 'g', '{}', 1)`), s.db.prepare(`INSERT INTO lesson_sets VALUES ('set', 'x', '2026-01-01', '{}')`),
    lesson('l1', 'published'), lesson('l2', 'published'), lesson('l3', 'published'), lesson('old', 'withdrawn'),
    give(ids['kid-a']!, 'l1', ids['parent-a']!), give(ids['kid-a']!, 'old', ids['parent-a']!), give(sibling, 'l2', ids['parent-a']!), give(ids['kid-b']!, 'l2', ids['parent-b']!), give(ids['kid-b']!, 'l3', ids['parent-b']!),
  ]);
  try {
    const names = (r: { data: Record<string, unknown> }) => (r.data.lessons as { id: string }[]).map(l => l.id).sort();
    expect(names(await s.call('GET', '/student/lessons', { cookie: cookie['kid-a'] }))).toEqual(['l1']);
    expect(names(await s.call('GET', '/student/lessons', { cookie: cookie['kid-b'] }))).toEqual(['l2', 'l3']);
    const detail = await s.call('GET', `/parent/students/${ids['kid-a']}`, { cookie: cookie['parent-a'] });
    expect(detail.data.lessons).toMatchObject([{ id: 'l1', status: 'published', cover: 'c' }, { id: 'old', status: 'withdrawn' }]);
    expect(names(await s.call('GET', `/parent/students/${sibling}`, { cookie: cookie['parent-a'] }))).toEqual(['l2']);
    const counts = async (p: string) => ((await s.call('GET', '/parent/students', { cookie: cookie[p] })).data.students as { lessons: number }[]).map(x => x.lessons);
    expect([await counts('parent-a'), await counts('parent-b')]).toEqual([[1, 1], [2]]);
  } finally { await s.db.batch(['DELETE FROM assignments', 'DELETE FROM lessons', 'DELETE FROM lesson_sets', 'DELETE FROM programs', 'DELETE FROM subjects', `DELETE FROM students WHERE username = 'be-a2'`].map(q => s.db.prepare(q))); }
});
test('a very large request is refused', async () => {
  expect((await s.call('POST', '/login', { body: { role: 'parent', username: 'me-a', password: 'x'.repeat(70 * 1024) } })).status).toBe(413);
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
