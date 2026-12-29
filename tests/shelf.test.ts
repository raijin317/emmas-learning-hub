/* The library as a parent uses it: looking, adding lessons for the children, taking them away. */
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { demoFamily } from '../scripts/demo-family.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { applySync, planSync } from '../scripts/library/sync.ts';
import { SAMPLES } from './helpers/samples.ts';
import { SECRET, startServer } from './helpers/server.ts';

const MATH = 'math-g1-market', TEN = 'math-g1-ten', VIET = 'vi-pre-ferry', ENG = 'en-g1-farm';
let s: Awaited<ReturnType<typeof startServer>>;
const cookie: Record<string, string> = {}, kid: Record<string, string> = {}, parents: Record<string, string> = {};
beforeAll(async () => {
  s = await startServer();
  await applySync(s.db, await planSync(s.db, loadLibrary(SAMPLES)));
  for (const f of ['a', 'b']) { const familyId = await createFamily(s.db, f); parents[f] = await createParent(s.db, SECRET, { familyId, username: `me-${f}`, displayName: 'Mẹ', password: 'matkhau1' }); cookie[f] = await s.signIn('parent', `me-${f}`, 'matkhau1'); for (const n of [1, 2]) kid[f + n] = await createStudent(s.db, SECRET, { familyId, username: `be-${f}${n}`, name: `Bé ${n}`, age: 6, avatar: 'turtle', password: '4821' }); }
});
afterAll(() => s.stop());
beforeEach(async () => { await s.db.batch(['DELETE FROM answers', 'DELETE FROM study_sessions', 'DELETE FROM badges', 'DELETE FROM assignments', 'DELETE FROM removed_lessons', 'DELETE FROM lesson_edits', `UPDATE lessons SET status = 'published'`].map(q => s.db.prepare(q))); });

interface Shelf { subjects: { id: string; skills: { id: string }[] }[]; programs: object[]; sets: { id: string }[]; lessons: { id: string; kids: string[]; fresh: boolean }[]; removed: { id: string; title: string }[] }
const ask = (method: string, path: string, body?: object, who = 'a') => s.call(method, `/parent${path}`, { cookie: cookie[who], body });
const shelf = async (who = 'a') => (await ask('GET', '/library', undefined, who)).data as unknown as Shelf;
const have = async (lesson: string, who = 'a') => (await shelf(who)).lessons.find(l => l.id === lesson)!.kids;
const give = (lessons: string[], students: string[], who = 'a') => ask('POST', '/assignments', { lessons, students }, who);
const drop = (lessons: string[], who = 'a') => ask('POST', '/lessons/remove', { lessons }, who), bring = (lessons: string[], who = 'a') => ask('POST', '/lessons/restore', { lessons }, who);
const idsOf = async (who = 'a') => { const r = await shelf(who); return { here: r.lessons.map(l => l.id).sort(), gone: r.removed.map(l => l.id).sort() }; };
const rows = async () => (await s.db.prepare('SELECT * FROM assignments ORDER BY student_id, lesson_id').all()).results;

test('the library shows every published lesson with what a parent needs to choose', async () => {
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(TEN).run();
  const r = await shelf(), ids = r.lessons.map(l => l.id).sort();
  expect(ids).toEqual([ENG, MATH, VIET]);
  expect(r.lessons.find(l => l.id === MATH)).toMatchObject({ subject: 'math', program: 'grade-1', set: 'village-market', title: 'Phiên chợ của bà', cover: 'math-g1-market', minutes: expect.any(Number), skills: expect.arrayContaining([expect.any(String)]), description: expect.stringMatching(/./), kids: [] });
  expect(r.subjects.map(x => x.id)).toEqual(['math', 'vietnamese', 'english']); expect(r.programs).toContainEqual({ subject: 'vietnamese', id: 'pre-primary', name: 'Tiền tiểu học' });
  expect(r.sets.find(x => x.id === 'by-the-lake')).toMatchObject({ name: 'Bên bờ hồ', createdAt: '2026-12-22', source: { type: 'description' } });
  for (const l of r.lessons) for (const skill of (l as unknown as { skills: string[] }).skills) expect(r.subjects.flatMap(x => x.skills.map(k => k.id))).toContain(skill);
});
test('a lesson is new for two weeks after it was first published, also when it was improved since', async () => {
  const days = (n: number) => Date.now() - n * 24 * 60 * 60_000, old = await s.db.prepare('SELECT id, first_published_at AS at FROM lessons').all<{ id: string; at: number }>();
  await s.db.batch([[MATH, 13], [ENG, 15]].map(([id, n]) => s.db.prepare('UPDATE lessons SET first_published_at = ?2, updated_at = ?3 WHERE id = ?1').bind(id!, days(n as number), days(1))));
  const { lessons } = await shelf(); expect([MATH, ENG].map(id => lessons.find(l => l.id === id)!.fresh)).toEqual([true, false]);
  await s.db.batch(old.results.map(o => s.db.prepare('UPDATE lessons SET first_published_at = ?2 WHERE id = ?1').bind(o.id, o.at)));
});
test('many lessons go to many children at once, and nothing is added twice', async () => {
  expect((await give([MATH], [kid.a1!])).data).toEqual({ ok: true, added: 1 });
  const first = (await rows())[0];
  expect((await give([MATH, VIET, MATH], [kid.a1!, kid.a2!])).data).toEqual({ ok: true, added: 3 });
  expect((await give([MATH, VIET], [kid.a1!, kid.a2!])).data).toEqual({ ok: true, added: 0 });
  expect(await have(MATH)).toEqual([kid.a1, kid.a2]); expect(await rows()).toHaveLength(4); expect(await rows()).toContainEqual(first);
  const child = await s.signIn('student', 'be-a2', '4821'); expect(((await s.call('GET', '/student/home', { cookie: child })).data.lessons as { id: string }[]).map(l => l.id).sort()).toEqual([MATH, VIET]);
});
test('nothing reaches a child before a parent adds it, and families do not see each other', async () => {
  await give([MATH], [kid.b1!], 'b');
  expect(await have(MATH)).toEqual([]); expect(await have(MATH, 'b')).toEqual([kid.b1]);
  const child = await s.signIn('student', 'be-a1', '4821'); expect((await s.call('GET', '/student/home', { cookie: child })).data.lessons).toEqual([]);
});
test('a wrong child or lesson stops the whole request', async () => {
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(TEN).run();
  for (const [lessons, students] of [[[MATH], [kid.a1!, kid.b1!]], [[MATH], ['khong-co']], [[MATH, 'khong-co'], [kid.a1!]], [[MATH, TEN], [kid.a1!]]] as const) { const r = await give([...lessons], [...students]); expect([r.status, r.data]).toEqual([404, { error: 'not-found' }]); }
  for (const wrong of [{ lessons: [], students: [kid.a1] }, { lessons: [MATH], students: [] }, { lessons: MATH, students: [kid.a1] }, {}]) expect((await ask('POST', '/assignments', wrong)).status).toBe(400);
  expect(await rows()).toEqual([]);
});
test('taking a lesson away keeps the results, and giving it back brings the progress back', async () => {
  await give([MATH], [kid.a1!, kid.a2!]);
  const child = await s.signIn('student', 'be-a1', '4821'), now = Date.now(), round = { child: kid.a1, lesson: MATH, sentAt: now, finished: false, startedAt: now - 5000, at: now, seconds: 60, stop: null, done: ['warm-up'], tries: {}, answers: [] };
  const stop = ((await s.call('GET', `/student/lessons/${MATH}`, { cookie: child })).data.lesson as { stops: { id: string }[] }).stops[0]!.id;
  await s.call('PUT', `/student/rounds/${crypto.randomUUID()}`, { cookie: child, body: { ...round, done: [stop] } });
  expect((await ask('DELETE', `/students/${kid.a1}/lessons/${MATH}`)).status).toBe(200);
  expect(await have(MATH)).toEqual([kid.a2]); expect((await s.call('GET', `/student/lessons/${MATH}`, { cookie: child })).status).toBe(404);
  expect((await s.db.prepare('SELECT count(*) AS n FROM study_sessions').first<{ n: number }>())!.n).toBe(1);
  await give([MATH], [kid.a1!]); expect((await s.call('GET', '/student/home', { cookie: child })).data.open).toEqual({ [MATH]: 1 });
});
test('a lesson cannot be taken from a child of another family', async () => {
  await give([MATH], [kid.b1!], 'b');
  for (const path of [`/students/${kid.b1}/lessons/${MATH}`, `/students/${kid.a1}/lessons/${MATH}`, `/students/${kid.a1}/lessons/khong-co`]) expect((await ask('DELETE', path)).status).toBe(404);
  expect(await have(MATH, 'b')).toEqual([kid.b1]);
});
test('a parent can look at a whole lesson before adding it, but not at one that is gone', async () => {
  const r = await ask('GET', `/lessons/${MATH}`); expect(r.data).toMatchObject({ lesson: { id: MATH, title: 'Phiên chợ của bà' } }); expect((r.data.lesson as { stops: object[] }).stops).toHaveLength(8);
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(MATH).run(); expect((await ask('GET', `/lessons/${MATH}`)).status).toBe(404);
});
test('a removed lesson leaves the library of this family and its children only', async () => {
  await give([MATH, VIET], [kid.a1!, kid.a2!]); await give([MATH], [kid.b1!], 'b');
  expect((await drop([MATH, TEN])).data).toEqual({ ok: true });
  expect(await idsOf()).toEqual({ here: [ENG, VIET], gone: [MATH, TEN].sort() }); expect(await idsOf('b')).toEqual({ here: [ENG, MATH, TEN, VIET].sort(), gone: [] });
  expect((await shelf()).removed.find(l => l.id === MATH)).toEqual({ id: MATH, title: 'Phiên chợ của bà', subject: 'math', program: 'grade-1', cover: 'math-g1-market' });
  expect(await have(MATH, 'b')).toEqual([kid.b1]); expect(await have(VIET)).toEqual([kid.a1, kid.a2]); expect(await rows()).toHaveLength(3);
  const mine = async (n: string) => { const child = await s.signIn('student', `be-${n}`, '4821'); return [((await s.call('GET', '/student/home', { cookie: child })).data.lessons as { id: string }[]).map(l => l.id), (await s.call('GET', `/student/lessons/${MATH}`, { cookie: child })).status]; };
  expect(await mine('a1')).toEqual([[VIET], 404]); expect(await mine('b1')).toEqual([[MATH], 200]);
  expect((await s.db.prepare('SELECT family_id AS family, lesson_id AS lesson, removed_by AS who FROM removed_lessons WHERE lesson_id = ?1').bind(MATH).all()).results).toEqual([{ family: expect.any(String), lesson: MATH, who: parents.a }]);
});
test('a removed lesson can be neither given, looked at nor changed', async () => {
  await drop([MATH]); const version = (await s.db.prepare('SELECT version FROM lessons WHERE id = ?1').bind(MATH).first<{ version: number }>())!.version, edit = { version, seen: null, changes: { 'title#text': 'Tên khác' }, hidden: [] };
  for (const lessons of [[MATH], [MATH, VIET]]) expect((await give(lessons, [kid.a1!])).status).toBe(404);
  expect(await rows()).toEqual([]); expect((await ask('GET', `/lessons/${MATH}`)).status).toBe(404); expect((await ask('PUT', `/lessons/${MATH}/edit`, edit)).status).toBe(404); expect((await ask('POST', `/lessons/${MATH}/edit/keep`, { version })).status).toBe(404);
  expect((await ask('GET', `/lessons/${MATH}`, undefined, 'b')).status).toBe(200); expect((await give([MATH], [kid.b1!], 'b')).status).toBe(200);
});
test('a lesson that is brought back has its changes and results again, and waits to be given', async () => {
  await give([MATH], [kid.a1!]); const { data } = await ask('GET', `/lessons/${MATH}`), child = await s.signIn('student', 'be-a1', '4821'), now = Date.now();
  expect((await ask('PUT', `/lessons/${MATH}/edit`, { version: data.version, seen: null, changes: { 'title#text': 'Chợ của ngoại' }, hidden: [] })).status).toBe(200);
  await s.call('PUT', `/student/rounds/${crypto.randomUUID()}`, { cookie: child, body: { child: kid.a1, lesson: MATH, sentAt: now, finished: true, startedAt: now - 5000, at: now, seconds: 60, stop: null, done: [], tries: {}, answers: [] } });
  await drop([MATH]); expect((await shelf()).removed).toMatchObject([{ title: 'Chợ của ngoại' }]);
  const report = ((await ask('GET', '/reports')).data.reports as Record<string, { badges: { id: string }[]; rounds: { title: string }[] }>)[kid.a1!]!;
  expect(report.badges.map(b => b.id)).toEqual([MATH]); expect(report.rounds.map(r => r.title)).toEqual(['Chợ của ngoại']); expect((await s.call('GET', '/student/home', { cookie: child })).data.badges).toHaveLength(1);
  expect((await bring([MATH])).data).toEqual({ ok: true });
  expect((await shelf()).lessons.find(l => l.id === MATH)).toMatchObject({ title: 'Chợ của ngoại', edited: true, kids: [] }); expect(await idsOf()).toMatchObject({ gone: [] });
  await give([MATH], [kid.a1!]); expect((await s.call('GET', `/student/lessons/${MATH}`, { cookie: child })).data).toMatchObject({ finished: true });
});
test('removing twice is fine, but a wrong lesson stops the whole request, and one family cannot bring back for another', async () => {
  await drop([MATH]); expect((await drop([MATH, VIET, VIET])).status).toBe(200); expect((await idsOf()).gone).toEqual([MATH, VIET]);
  for (const lessons of [['khong-co'], [ENG, 'khong-co']]) expect((await drop(lessons)).status).toBe(404);
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(TEN).run(); expect((await drop([TEN])).status).toBe(404);
  for (const path of ['remove', 'restore']) for (const wrong of [{}, { lessons: [] }, { lessons: MATH }]) expect((await ask('POST', `/lessons/${path}`, wrong)).status).toBe(400);
  expect((await bring([MATH], 'b')).status).toBe(404); expect((await bring([ENG])).status).toBe(404); expect(await idsOf()).toEqual({ here: [ENG], gone: [MATH, VIET] });
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(VIET).run(); expect((await idsOf()).gone).toEqual([MATH]); // nothing to bring back
});
test('a new or improved library never brings a removed lesson back', async () => {
  await give([MATH], [kid.a1!]); await drop([MATH]);
  await s.db.prepare(`UPDATE lessons SET content_hash = 'older' WHERE id = ?1`).bind(MATH).run(); const plan = await planSync(s.db, loadLibrary(SAMPLES)); expect(plan.changes).toMatchObject([{ id: MATH, kind: 'updated' }]); await applySync(s.db, plan);
  expect(await idsOf()).toEqual({ here: [ENG, TEN, VIET].sort(), gone: [MATH] }); expect((await idsOf('b')).here).toContain(MATH); expect(await rows()).toEqual([]);
});
test('new passwords for the made-up family do not bring removed lessons back', async () => {
  const [parent, bi] = await demoFamily(s.db, SECRET), first = await s.signIn('student', bi![1]!, bi![2]!), count = async (child: string) => ((await s.call('GET', '/student/home', { cookie: child })).data.lessons as object[]).length;
  expect(await count(first)).toBe(4); cookie.demo = await s.signIn('parent', parent![1]!, parent![2]!); expect((await drop([MATH, TEN, VIET], 'demo')).status).toBe(200); expect(await count(first)).toBe(1);
  const again = await demoFamily(s.db, SECRET); expect(again.map(a => a[1])).toEqual(['me.mau', 'bi.mau', 'na.mau']); expect(again[1]![2]).toMatch(/^\d{4}$/);
  expect(await count(await s.signIn('student', 'bi.mau', again[1]![2]!))).toBe(1); expect(await count(await s.signIn('student', 'na.mau', again[2]![2]!))).toBe(1);
});
