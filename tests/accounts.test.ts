import { afterAll, beforeAll, expect, test } from 'vitest';
import { ADMIN, createFamily, createParent, createStudent, setPassword } from '../apps/api/src/accounts.ts';
import { SECRET, startServer } from './helpers/server.ts';

let s: Awaited<ReturnType<typeof startServer>>, family: string;
beforeAll(async () => { s = await startServer(); family = await createFamily(s.db, 'Nhà Thử'); });
afterAll(() => s.stop());

test('the database never holds a readable password, and equal passwords look different', async () => {
  await createParent(s.db, SECRET, { familyId: family, username: 'me.an', displayName: 'Mẹ An', password: 'matkhau1' });
  await createParent(s.db, SECRET, { familyId: family, username: 'bo.an', displayName: 'Bố An', password: 'matkhau1' });
  const { results } = await s.db.prepare('SELECT * FROM parents').all<{ password_hash: string }>();
  expect(JSON.stringify(results)).not.toContain('matkhau1');
  expect(new Set(results.map(r => r.password_hash)).size).toBe(2);
});
test('usernames are stored in lower case and cannot be used twice', async () => {
  await createStudent(s.db, SECRET, { familyId: family, username: ' Bi ', name: 'Bi', age: 6, avatar: 'turtle', password: '4821' });
  expect(await s.db.prepare('SELECT username FROM students').first()).toEqual({ username: 'bi' });
  await expect(createStudent(s.db, SECRET, { familyId: family, username: 'BI', name: 'Bi khác', age: 6, avatar: 'turtle', password: '4821' })).rejects.toThrow(/UNIQUE/);
});
test.each([
  ['short parent password', () => createParent(s.db, SECRET, { familyId: family, username: 'moi1', displayName: 'A', password: '12345' }), /6 ký tự/],
  ['short student password', () => createStudent(s.db, SECRET, { familyId: family, username: 'moi2', name: 'A', age: 6, avatar: 'turtle', password: '123' }), /4 ký tự/],
  ['username with accents', () => createParent(s.db, SECRET, { familyId: family, username: 'mẹ an', displayName: 'A', password: '123456' }), /không dấu/],
  ['unknown family', () => createParent(s.db, SECRET, { familyId: 'nope', username: 'moi3', displayName: 'A', password: '123456' }), /FOREIGN KEY/],
  ['missing server secret', () => createParent(s.db, undefined, { familyId: family, username: 'moi4', displayName: 'A', password: '123456' }), /AUTH_SECRET/],
])('refuses: %s', async (_name, create, message) => { await expect(create()).rejects.toThrow(message); });

const adminIn = (password: string) => s.call('POST', '/login', { body: { role: 'parent', username: ' Emma.Admin ', password } });
const admins = async () => (await s.db.prepare('SELECT p.id, p.family_id AS familyId, f.name FROM parents p JOIN families f ON f.id = p.family_id WHERE p.username = ?1').bind(ADMIN.username).all<{ id: string; familyId: string; name: string }>()).results;
const families = async () => (await s.db.prepare('SELECT count(*) AS n FROM families').first<{ n: number }>())!.n;
test('the admin account appears at its first sign-in, once, and only on a server that has its password', async () => {
  const before = await families();
  expect((await adminIn('mat-khau-dau')).status).toBe(401);
  expect(await admins()).toEqual([]);
  s.env.ADMIN_PASSWORD = 'mat-khau-dau';
  expect((await s.call('POST', '/login', { body: { role: 'student', username: ADMIN.username, password: 'mat-khau-dau' } })).status).toBe(401);
  expect(await admins()).toEqual([]);
  const all = await Promise.all([1, 2, 3].map(() => adminIn('mat-khau-dau')));
  expect(all.map(r => r.status)).toEqual([200, 200, 200]);
  expect(await admins()).toHaveLength(1);
  expect(await families()).toBe(before + 1);
  expect((await adminIn('sai-mat-khau')).status).toBe(401);
});
test('the server never puts the first admin password back after it was changed', async () => {
  const [admin] = await admins();
  await setPassword(s.db, SECRET, { role: 'parent', id: admin!.id, familyId: admin!.familyId }, 'mat-khau-moi');
  expect((await adminIn('mat-khau-dau')).status).toBe(401);
  expect((await adminIn('mat-khau-moi')).status).toBe(200);
  expect(await admins()).toHaveLength(1);
});
