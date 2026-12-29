/* A parent looks after the children: two families, and nobody reaches into the other one. */
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { createFamily, createParent } from '../apps/api/src/accounts.ts';
import { SECRET, startServer } from './helpers/server.ts';

let s: Awaited<ReturnType<typeof startServer>>;
const cookie: Record<string, string> = {}, parents: Record<string, string> = {};
beforeAll(async () => {
  s = await startServer();
  for (const f of ['a', 'b']) { const familyId = await createFamily(s.db, f); parents[f] = await createParent(s.db, SECRET, { familyId, username: `me-${f}`, displayName: `Mẹ ${f}`, password: 'matkhau1' }); cookie[f] = await s.signIn('parent', `me-${f}`, 'matkhau1'); }
});
afterAll(() => s.stop());
beforeEach(async () => { await s.db.batch(['DELETE FROM login_attempts', 'DELETE FROM voice_settings', `DELETE FROM sessions WHERE role = 'student'`, 'DELETE FROM students'].map(q => s.db.prepare(q))); });

const BI = { name: 'Bi', age: 6, avatar: 'turtle', username: 'bi', password: '4821' };
const ask = (method: string, path: string, body?: object, who = 'a') => s.call(method, `/parent${path}`, { cookie: cookie[who], body });
const add = async (more: object = {}, who = 'a') => (await ask('POST', '/students', { ...BI, ...more }, who)).data.id as string;
const kids = async (who = 'a') => (await ask('GET', '/students', undefined, who)).data.students as Record<string, unknown>[];
const enter = (username: string, password: string) => s.call('POST', '/login', { body: { role: 'student', username, password } });

test('a parent adds a child, and the child can sign in', async () => {
  const id = await add({ username: ' BI ' });
  expect(await kids()).toMatchObject([{ id, name: 'Bi', age: 6, avatar: 'turtle', username: 'bi', status: 'active', lessons: 0 }]);
  expect((await enter('bi', '4821')).data).toMatchObject({ me: { role: 'student', id, name: 'Bi' } });
});
test.each([
  ['no name', { name: ' ' }, /Chưa có tên/], ['a password of 3', { password: '123' }, /4 ký tự/], ['accents in the username', { username: 'bé bi' }, /không dấu/], ['an unknown picture', { avatar: 'photo.jpg' }, /./], ['a grown-up', { age: 40 }, /./], ['half a year', { age: 5.5 }, /./], ['no age', { age: undefined }, /./],
])('a child cannot be added with %s, and the answer says why', async (_name, wrong, why) => {
  const r = await ask('POST', '/students', { ...BI, ...wrong });
  expect([r.status, r.data.error]).toEqual([400, 'bad-input']); expect(r.data.message).toMatch(why); expect(await kids()).toEqual([]);
});
test('a username that is taken is refused, also when it belongs to another family', async () => {
  await add({}, 'b'); const mine = await add({ username: 'na' });
  for (const r of [await ask('POST', '/students', BI), await ask('PUT', `/students/${mine}`, { ...BI, username: 'BI' })]) expect([r.status, r.data]).toEqual([409, { error: 'username-taken' }]);
  expect(await kids()).toMatchObject([{ username: 'na' }]);
});
test('twenty requests at once do not make the family bigger than 12', async () => {
  const all = await Promise.all(Array.from({ length: 20 }, (_, i) => ask('POST', '/students', { ...BI, username: `dong${i}` })));
  expect([all.filter(r => r.status === 200).length, all.filter(r => r.status === 409 && r.data.error === 'too-many-students').length, (await kids()).length]).toEqual([12, 8, 12]);
});
test('a family has room for 12 children', async () => {
  for (let i = 0; i < 12; i++) await add({ username: `be${i}` });
  expect((await ask('POST', '/students', BI)).data).toEqual({ error: 'too-many-students' }); expect((await ask('POST', '/students', BI, 'b')).status).toBe(200);
});
test('the profile can be changed without touching the password or the results', async () => {
  const id = await add(); await s.db.prepare('UPDATE students SET age_updated_at = 1 WHERE id = ?1').bind(id).run();
  expect((await ask('PUT', `/students/${id}`, { name: 'Bi Bi', age: 7, avatar: 'rabbit', username: 'bibi', password: 'khac', status: 'locked' })).status).toBe(200);
  const [kid] = await kids(); expect(kid).toMatchObject({ id, name: 'Bi Bi', age: 7, avatar: 'rabbit', username: 'bibi', status: 'active' }); expect(kid!.ageAt).toBeGreaterThan(Date.now() - 60_000);
  expect([(await enter('bibi', '4821')).status, (await enter('bi', '4821')).status]).toEqual([200, 401]);
});
test('a new password signs the child out everywhere and ends the wait after too many wrong tries', async () => {
  const id = await add(), old = await s.signIn('student', 'bi', '4821');
  for (let i = 0; i < 6; i++) await enter('bi', 'sai!'); expect((await enter('bi', '4821')).status).toBe(429);
  expect((await ask('PUT', `/students/${id}/password`, { password: '9034' })).status).toBe(200);
  expect((await s.call('GET', '/me', { cookie: old })).status).toBe(401); expect([(await enter('bi', '4821')).status, (await enter('bi', '9034')).status]).toEqual([401, 200]);
  expect((await ask('PUT', `/students/${id}/password`, { password: '12' })).status).toBe(400);
});
test('a locked child is out at once and comes back with everything when unlocked', async () => {
  const id = await add(), tablet = await s.signIn('student', 'bi', '4821');
  await ask('PUT', `/students/${id}/status`, { status: 'locked' });
  expect((await s.call('GET', '/student/home', { cookie: tablet })).status).toBe(401); expect((await enter('bi', '4821')).data).toEqual({ error: 'account-locked' }); expect(await kids()).toMatchObject([{ status: 'locked' }]);
  await ask('PUT', `/students/${id}/status`, { status: 'active' }); expect((await enter('bi', '4821')).status).toBe(200);
  expect((await ask('PUT', `/students/${id}/status`, { status: 'gone' })).status).toBe(400);
});
test('a parent cannot change a child of another family, and cannot tell whether it exists', async () => {
  const id = await add({}, 'b'), rows = async () => (await s.db.prepare('SELECT * FROM students').all()).results, before = await rows();
  for (const [path, body] of [['', { ...BI, name: 'Đổi' }], ['/password', { password: '0000' }], ['/status', { status: 'locked' }]] as const) for (const kid of [id, 'khong-co']) { const r = await ask('PUT', `/students/${kid}${path}`, body); expect([r.status, r.data], path).toEqual([404, { error: 'not-found' }]); }
  expect(await rows()).toEqual(before); expect((await enter('bi', '4821')).status).toBe(200);
  expect(await kids()).toEqual([]);
});

describe('the voice of a child', () => {
  const choose = (id: string, more: object = {}, who = 'a') => ask('PUT', `/students/${id}/voice`, { rate: 0.7, platform: 'windows', voices: { 'vi-VN': 'HoaiMy', 'en-US': null }, ...more }, who);
  test('one child gets a slower voice, the other one stays as it was', async () => {
    const bi = await add(), na = await add({ username: 'na', name: 'Na' }); expect((await choose(bi)).status).toBe(200);
    expect((await kids()).map(k => k.voice)).toEqual([{ rate: 0.7, voices: { windows: { 'vi-VN': 'HoaiMy' } } }, { rate: 0.9, voices: {} }]); expect(na).not.toBe(bi);
    const home = async (name: string) => (await s.call('GET', '/student/home', { cookie: await s.signIn('student', name, '4821') })).data.voice;
    expect([await home('bi'), await home('na')]).toEqual([{ rate: 0.7, voices: { windows: { 'vi-VN': 'HoaiMy' } } }, { rate: 0.9, voices: {} }]);
  });
  test('every kind of device keeps its own voice, the speed is the same everywhere', async () => {
    const id = await add(); await choose(id); await choose(id, { platform: 'ios', rate: 1.1, voices: { 'vi-VN': 'Linh', 'en-US': 'Samantha' } });
    expect((await kids())[0]!.voice).toEqual({ rate: 1.1, voices: { windows: { 'vi-VN': 'HoaiMy' }, ios: { 'vi-VN': 'Linh', 'en-US': 'Samantha' } } });
    await choose(id, { rate: 0.9, voices: { 'vi-VN': null } }); expect((await kids())[0]!.voice).toEqual({ rate: 0.9, voices: { ios: { 'vi-VN': 'Linh', 'en-US': 'Samantha' } } });
  });
  test('only for the own children, and only sensible values', async () => {
    const other = await add({}, 'b'), mine = await add({ username: 'na' }); expect((await choose(other)).status).toBe(404); expect((await kids('b'))[0]!.voice).toEqual({ rate: 0.9, voices: {} });
    for (const wrong of [{ rate: 5 }, { rate: 'nhanh' }, { platform: 'tivi' }, { voices: { 'tiếng Việt': 'x' } }, { voices: { 'vi-VN': 'x'.repeat(201) } }]) expect((await choose(mine, wrong)).status, JSON.stringify(wrong)).toBe(400);
  });
});
describe('the account of the parent', () => {
  const signIn = (password: string) => s.call('POST', '/login', { body: { role: 'parent', username: 'me-a', password } });
  test('the name can be changed', async () => {
    expect((await ask('PUT', '/account', { name: ' Mẹ Lan ' })).status).toBe(200);
    expect([(await ask('GET', '/account')).data, (await ask('GET', '/account', undefined, 'b')).data]).toEqual([{ account: { username: 'me-a', name: 'Mẹ Lan' } }, { account: { username: 'me-b', name: 'Mẹ b' } }]);
    expect((await ask('PUT', '/account', { name: '' })).status).toBe(400);
  });
  test('a new password needs the old one, signs out the other devices and keeps this one', async () => {
    const phone = await s.signIn('parent', 'me-a', 'matkhau1');
    expect((await ask('PUT', '/account/password', { old: 'sai-roi', password: 'matkhau2' })).data).toEqual({ error: 'wrong-password' }); expect((await ask('PUT', '/account/password', { old: 'matkhau1', password: '12345' })).status).toBe(400);
    expect((await s.call('GET', '/me', { cookie: phone })).status).toBe(200);
    const r = await ask('PUT', '/account/password', { old: 'matkhau1', password: 'matkhau2' }); expect(r.status).toBe(200);
    expect((await s.call('GET', '/me', { cookie: phone })).status).toBe(401); expect((await s.call('GET', '/me', { cookie: cookie.a })).status).toBe(401);
    cookie.a = r.headers.get('Set-Cookie')!.split(';')[0]!; expect((await s.call('GET', '/me', { cookie: cookie.a })).status).toBe(200); expect(r.headers.get('Set-Cookie')).toMatch(/HttpOnly.*Secure/);
    expect([(await signIn('matkhau1')).status, (await signIn('matkhau2')).status]).toEqual([401, 200]);
  });
  test('the old password cannot be guessed here either', async () => {
    let last = 0; for (let i = 0; i < 6; i++) last = (await ask('PUT', '/account/password', { old: `sai-${i}`, password: 'matkhau3' })).status;
    expect(last).toBe(429); expect((await s.call('GET', '/me', { cookie: cookie.b })).status).toBe(200);
  });
});
