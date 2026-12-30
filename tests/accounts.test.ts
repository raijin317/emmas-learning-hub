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
  ['server secret that is too short', () => createParent(s.db, 'short', { familyId: family, username: 'moi4', displayName: 'A', password: '123456' }), /AUTH_SECRET/],
])('refuses: %s', async (_name, create, message) => { await expect(create()).rejects.toThrow(message); });

const adminIn = (password: string) => s.call('POST', '/login', { body: { role: 'parent', username: ' Emma.Admin ', password } });
const admins = async () => (await s.db.prepare('SELECT p.id, p.family_id AS familyId, f.name FROM parents p JOIN families f ON f.id = p.family_id WHERE p.username = ?1').bind(ADMIN.username).all<{ id: string; familyId: string; name: string }>()).results;
const families = async () => (await s.db.prepare('SELECT count(*) AS n FROM families').first<{ n: number }>())!.n;
test('the admin account is there at its first sign-in, once, with nothing set up on the server', async () => {
  const before = await families(), own = s.env.AUTH_SECRET;
  s.env.AUTH_SECRET = undefined;
  expect((await s.call('POST', '/login', { body: { role: 'student', username: ADMIN.username, password: ADMIN.password } })).status).toBe(401);
  expect((await Promise.all([1, 2, 3].map(() => adminIn(ADMIN.password)))).map(r => r.status)).toEqual([200, 200, 200]);
  expect(await admins()).toHaveLength(1); expect(await families()).toBe(before + 1);
  s.env.AUTH_SECRET = own;
  expect((await adminIn(ADMIN.password)).status).toBe(200); // a secret that is added later does not lock the admin out
  expect((await adminIn('sai-mat-khau')).status).toBe(401); expect((await adminIn('default')).status).toBe(401);
});
test('an admin account from before, with another first password, now takes the default one', async () => {
  await s.db.prepare("UPDATE parents SET password_salt = 'abc', password_hash = 'def' WHERE username = ?1").bind(ADMIN.username).run();
  expect((await adminIn(ADMIN.password)).status).toBe(200);
});
test('a password chosen on the website replaces the default one', async () => {
  const [admin] = await admins();
  await setPassword(s.db, SECRET, { role: 'parent', id: admin!.id, familyId: admin!.familyId }, 'mat-khau-moi');
  expect((await adminIn(ADMIN.password)).status).toBe(401);
  expect((await adminIn('mat-khau-moi')).status).toBe(200);
});
