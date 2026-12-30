import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { createFamily, createParent, createStudent, setPassword } from '../apps/api/src/accounts.ts';
import { SECRET, startServer } from './helpers/server.ts';

let s: Awaited<ReturnType<typeof startServer>>, kid: string, family: string;
const START = Date.parse('2027-01-05T08:00:00Z'), MIN = 60_000;
const at = (minutes: number) => vi.setSystemTime(START + minutes * MIN);
const tryIn = (password: string, username = 'bi', role = 'student') => s.call('POST', '/login', { body: { role, username, password } });

beforeAll(async () => {
  s = await startServer();
  family = await createFamily(s.db, 'Nhà Thử');
  await createParent(s.db, SECRET, { familyId: family, username: 'me', displayName: 'Mẹ', password: 'matkhau1' });
  kid = await createStudent(s.db, SECRET, { familyId: family, username: 'bi', name: 'Bi', age: 6, avatar: 'turtle', password: '4821' });
});
afterAll(() => s.stop());
beforeEach(async () => { vi.useFakeTimers({ toFake: ['Date'] }); at(0); await s.db.prepare('DELETE FROM login_attempts').run(); });
afterEach(() => { vi.useRealTimers(); });

test('signs in, says who it is, signs out', async () => {
  const r = await tryIn('4821', ' BI ');
  expect(r.status).toBe(200);
  expect(r.data).toEqual({ me: { role: 'student', id: kid, name: 'Bi', avatar: 'turtle' } });
  const raw = r.headers.get('Set-Cookie')!;
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/', `Max-Age=${30 * 86400}`]) expect(raw).toContain(flag);
  const cookie = raw.split(';')[0]!;
  expect((await s.call('GET', '/me', { cookie })).status).toBe(200);
  expect(JSON.stringify((await s.db.prepare('SELECT * FROM sessions').all()).results)).not.toContain(cookie.split('=')[1]);
  await s.call('POST', '/logout', { cookie, body: {} });
  expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
});
test('wrong password and unknown name give the same answer', async () => {
  const a = await tryIn('0000'), b = await tryIn('0000', 'khongco');
  expect([a.status, a.data]).toEqual([401, { error: 'wrong-login' }]);
  expect([b.status, b.data]).toEqual([a.status, a.data]);
});
test('a student cannot sign in as a parent, or the other way round', async () => {
  expect((await tryIn('4821', 'bi', 'parent')).status).toBe(401);
  expect((await tryIn('matkhau1', 'me', 'student')).status).toBe(401);
});
test('five wrong passwords lock the account for 15 minutes, even for the right password', async () => {
  for (let i = 0; i < 5; i++) { at(i); expect((await tryIn('0000')).status).toBe(401); }
  at(5); const locked = await tryIn('4821');
  expect([locked.status, locked.data]).toEqual([429, { error: 'too-many', minutes: 14 }]);
  at(18.9); expect((await tryIn('4821')).status).toBe(429);
  at(19.1); expect((await tryIn('4821')).status).toBe(200);
});
test('five wrong passwords spread over more than 15 minutes do not lock', async () => {
  for (const m of [0, 5, 10, 15, 20]) { at(m); expect((await tryIn('0000')).status).toBe(401); }
  at(21); expect((await tryIn('4821')).status).toBe(200);
});
test('signing in clears earlier mistakes, and one child being locked does not touch another account', async () => {
  for (let i = 0; i < 4; i++) await tryIn('0000');
  expect((await tryIn('4821')).status).toBe(200);
  for (let i = 0; i < 4; i++) expect((await tryIn('0000')).status).toBe(401);
  await tryIn('0000');
  expect((await tryIn('0000')).status).toBe(429);
  expect((await tryIn('matkhau1', 'me', 'parent')).status).toBe(200);
});
test('forty guesses sent at the same moment still get only five tries', async () => {
  const all = await Promise.all(Array.from({ length: 40 }, (_, i) => tryIn(String(1000 + i))));
  expect(all.filter(r => r.status === 401)).toHaveLength(5);
  expect(all.filter(r => r.status === 429)).toHaveLength(35);
});
test('a session ends after 30 days', async () => {
  const cookie = await s.signIn('student', 'bi', '4821');
  at(30 * 24 * 60 - 1); expect((await s.call('GET', '/me', { cookie })).status).toBe(200);
  at(30 * 24 * 60); expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
});
test('a parent is asked again after an hour without using the site, and using it keeps the door open', async () => {
  const r = await tryIn('matkhau1', 'me', 'parent'), raw = r.headers.get('Set-Cookie')!, cookie = raw.split(';')[0]!, me = async () => (await s.call('GET', '/me', { cookie })).status;
  expect(raw).toContain('HttpOnly'); expect(raw).not.toMatch(/Max-Age|Expires/); // gone when the browser closes
  for (const m of [50, 100, 104, 150]) { at(m); expect(await me(), `${m}`).toBe(200); }
  at(210); expect(await me()).toBe(401);
  expect((await s.call('GET', '/parent/students', { cookie })).status).toBe(401);
});
test('a parent who signed in before that rule has to sign in again', async () => {
  const cookie = await s.signIn('parent', 'me', 'matkhau1');
  await s.db.prepare(`UPDATE sessions SET expires_at = ?1 WHERE role = 'parent'`).bind(START + 30 * 24 * 60 * MIN).run();
  expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
});
test('a new password signs the child out everywhere', async () => {
  const cookie = await s.signIn('student', 'bi', '4821');
  expect(await setPassword(s.db, SECRET, { role: 'student', id: kid, familyId: 'another family' }, '0000')).toBe(false);
  expect((await s.call('GET', '/me', { cookie })).status).toBe(200);
  expect(await setPassword(s.db, SECRET, { role: 'student', id: kid, familyId: family }, '7777')).toBe(true);
  expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
  expect((await tryIn('4821')).status).toBe(401);
  expect((await tryIn('7777')).status).toBe(200);
  await setPassword(s.db, SECRET, { role: 'student', id: kid, familyId: family }, '4821');
});
test('signing in again on the same device closes the session that was open there', async () => {
  const cookie = await s.signIn('parent', 'me', 'matkhau1');
  expect((await s.call('POST', '/login', { cookie, body: { role: 'student', username: 'bi', password: '4821' } })).status).toBe(200);
  expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
});
test('locking a student stops the open session and later sign-ins', async () => {
  const cookie = await s.signIn('student', 'bi', '4821');
  await s.db.prepare(`UPDATE students SET status = 'locked' WHERE id = ?1`).bind(kid).run();
  expect((await s.call('GET', '/me', { cookie })).status).toBe(401);
  const r = await tryIn('4821');
  expect([r.status, r.data]).toEqual([403, { error: 'account-locked' }]);
  await s.db.prepare(`UPDATE students SET status = 'active' WHERE id = ?1`).bind(kid).run();
});
test('a server with a secret that is too short refuses to check passwords', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  s.env.AUTH_SECRET = 'short';
  const r = await tryIn('4821');
  s.env.AUTH_SECRET = SECRET;
  expect([r.status, r.data]).toEqual([500, { error: 'server' }]);
  quiet.mockRestore();
});
test.each([null, {}, { role: 'admin', username: 'bi', password: '4821' }, { role: 'student', username: ['bi'], password: '4821' }, { role: 'student', username: 'bi', password: 'x'.repeat(101) }])('bad input %#', async body => {
  expect((await s.call('POST', '/login', { body })).status).toBe(400);
});
