import { afterAll, beforeAll, expect, test } from 'vitest';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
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
