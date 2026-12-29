/* A family changes a lesson. The original, the other families and the results stay as they are. */
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import type { Lesson } from '#content';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { loadLibrary, type Library } from '../scripts/library/load.ts';
import { applySync, planSync } from '../scripts/library/sync.ts';
import { SECRET, startServer } from './helpers/server.ts';

const MATH = 'math-g1-market', library = loadLibrary();
let s: Awaited<ReturnType<typeof startServer>>;
const parent: Record<string, string> = {}, child: Record<string, string> = {}, ids: Record<string, string> = {};
beforeAll(async () => {
  s = await startServer();
  for (const f of ['a', 'b']) {
    const familyId = await createFamily(s.db, f); ids[`me-${f}`] = await createParent(s.db, SECRET, { familyId, username: `me-${f}`, displayName: 'Mẹ', password: 'matkhau1' }); parent[f] = await s.signIn('parent', `me-${f}`, 'matkhau1');
    for (const n of f === 'a' ? ['a1', 'a2'] : ['b1']) { ids[n] = await createStudent(s.db, SECRET, { familyId, username: `be-${n}`, name: 'Bé', age: 6, avatar: 'turtle', password: '4821' }); child[n] = await s.signIn('student', `be-${n}`, '4821'); }
  }
});
afterAll(() => s.stop());
beforeEach(async () => {
  await s.db.batch(['answers', 'study_sessions', 'badges', 'assignments', 'lesson_edits', 'lessons'].map(t => s.db.prepare(`DELETE FROM ${t}`)));
  await applySync(s.db, await planSync(s.db, library));
  await s.db.batch(['a1', 'a2', 'b1'].map(k => s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(ids[k]!, MATH, ids[`me-${k[0]}`]!)));
});

const ask = (method: string, path: string, body?: object, who = 'a') => s.call(method, `/parent${path}`, { cookie: parent[who], body });
const save = (changes: object, hidden: string[] = [], version = 1, id = MATH) => ask('PUT', `/lessons/${id}/edit`, { version, changes, hidden });
const seen = async (kid = 'a1') => (await s.call('GET', `/student/lessons/${MATH}`, { cookie: child[kid] })).data as unknown as { lesson: Lesson; version: number; finished: boolean };
const home = async (kid = 'a1') => (await s.call('GET', '/student/home', { cookie: child[kid] })).data as unknown as { lessons: { id: string; title: string; stops: number }[]; open: Record<string, number>; badges: { id: string }[] };
const forParent = async (who = 'a') => (await ask('GET', `/lessons/${MATH}`, undefined, who)).data as unknown as { lesson: Lesson; original: Lesson; version: number; edit: { changes: object; hidden: string[]; update: boolean; conflicts: string[] } | null };
const shelf = async (who = 'a') => ((await ask('GET', '/library', undefined, who)).data.lessons as { id: string; title: string; edited: boolean; updated: boolean }[]).find(l => l.id === MATH)!;
const stored = async () => (await s.db.prepare('SELECT content_json AS json FROM lessons WHERE id = ?1').bind(MATH).first<{ json: string }>())!.json;
const study = (id: string, done: string[], more: object = {}, kid = 'a1') => { const now = Date.now(); return s.call('PUT', `/student/rounds/${id}`, { cookie: child[kid], body: { child: ids[kid], lesson: MATH, sentAt: now, finished: false, startedAt: now - 9000, at: now, seconds: 30, stop: null, done, tries: {}, answers: [], ...more } }); };
const question = (l: Lesson) => (l.stops.find(x => x.id === 's3')!.activities[0] as { items: { prompt: { text: string }; answer: string }[] }).items[0]!;
/** The library after somebody improved the lesson. */
const improved = async (how: (l: Lesson) => void) => { const next = structuredClone(library) as Library; how(next.lessons.find(l => l.id === MATH)!.lesson!); await applySync(s.db, await planSync(s.db, next)); };

test('the children of the family see the changes, everybody else and the library keep the original', async () => {
  const before = await stored();
  expect((await save({ 'title#text': 'Chợ nhà mình', 's3/add/add-1#prompt': 'Con tính 5 + 2 nhé', 's3/add/add-1#options.a': '9' })).data).toEqual({ ok: true, edited: true });
  for (const kid of ['a1', 'a2']) { const { lesson } = await seen(kid); expect([lesson.title, question(lesson).prompt.text]).toEqual(['Chợ nhà mình', 'Con tính 5 + 2 nhé']); expect((await home(kid)).lessons[0]!.title).toBe('Chợ nhà mình'); }
  expect((await seen('b1')).lesson.title).toBe('Phiên chợ của bà'); expect(await shelf('b')).toMatchObject({ title: 'Phiên chợ của bà', edited: false }); expect((await forParent('b')).edit).toBeNull();
  expect(await shelf()).toMatchObject({ title: 'Chợ nhà mình', edited: true, updated: false }); expect(await stored()).toBe(before);
  const p = await forParent(); expect([p.lesson.title, p.original.title, p.edit!.update]).toEqual(['Chợ nhà mình', 'Phiên chợ của bà', false]);
});
test('back to the original with one request, and saving the original words is the same as no change', async () => {
  await save({ 'title#text': 'Khác' }, ['s6/boat']); expect((await ask('DELETE', `/lessons/${MATH}/edit`)).status).toBe(200);
  expect((await seen()).lesson).toEqual((await forParent()).original); expect((await home()).lessons[0]).toMatchObject({ title: 'Phiên chợ của bà', stops: 8 });
  expect((await ask('DELETE', `/lessons/${MATH}/edit`)).status).toBe(404); await save({ 'title#text': 'Khác' });
  expect((await save({ 'title#text': 'Phiên chợ của bà' })).data).toEqual({ ok: true, edited: false }); expect((await s.db.prepare('SELECT count(*) AS n FROM lesson_edits').first<{ n: number }>())!.n).toBe(0);
});
test('a hidden activity shortens the road, and the child can still finish', async () => {
  const id = crypto.randomUUID(); await study(id, ['s1', 's2']); expect((await home()).open).toEqual({ [MATH]: 2 });
  await save({}, ['s2/merge', 's6/boat']); expect(await home()).toMatchObject({ open: { [MATH]: 1 }, lessons: [{ stops: 6 }] });
  await study(id, ['s1', 's2', 's3', 's4', 's5', 's7', 's8']); const after = await home(); expect(after.badges).toHaveLength(1); expect(after.open).toEqual({}); expect((await seen()).finished).toBe(true);
});
test('an answer to a question that was hidden meanwhile still counts', async () => {
  await save({}, ['s3/add']); await study(crypto.randomUUID(), ['s1'], { answers: [{ item: 'add-1', retries: 1, at: Date.now() }] });
  expect((await s.db.prepare('SELECT item_id AS item, skill_tag AS skill FROM answers').all()).results).toEqual([{ item: 'add-1', skill: 'math-add' }]);
});
test.each<[string, object, string[], RegExp, string | null]>([
  ['an empty question', { 's3/add/add-1#prompt': ' ' }, [], /Chưa có nội dung/, 's3/add/add-1#prompt'], ['two equal answers', { 's3/add/add-1#options.a': '7' }, [], /giống hệt/, 's3/add/add-1#prompt'], ['a riddle without an answer', { 's6/boat/boat-2#goal': 99 }, [], /Không có cách nào/, 's6/boat/boat-2#prompt'],
  ['an answer that is no option', { 's3/add/add-1#answer': 'z' }, [], /không hợp lệ/, 's3/add/add-1#answer'], ['a number that is too big', { 's1/pick#count': 11 }, [], /từ 1 đến 10/, 's1/pick#count'], ['a word for a number', { 's1/pick#count': 'ba' }, [], /không hợp lệ/, 's1/pick#count'],
  ['an unknown place', { 's1/pick#image': 'cow' }, [], /không hợp lệ/, null], ['everything hidden', {}, ['s1/pick', 's2/merge', 's3/add', 's4/hop', 's5/fill', 's6/boat', 's7/lamps'], /ít nhất một/, null], ['a wrong answer in a hidden question', { 's3/add/add-1#prompt': '' }, ['s3/add'], /Chưa có nội dung/, 's3/add/add-1#prompt'],
])('%s is refused with a reason, and nothing changes', async (_name, changes, hidden, why, where) => {
  const r = await save(changes, hidden), issues = r.data.issues as { where: string | null; message: string }[]; expect([r.status, r.data.error]).toEqual([400, 'bad-edit']); expect(issues[0]!.message).toMatch(why); expect(issues[0]!.where).toBe(where); expect((await forParent()).edit).toBeNull();
});
test('broken requests, unknown and withdrawn lessons', async () => {
  for (const body of [{}, { version: 1, changes: { 'title#text': null }, hidden: [] }, { version: 1, changes: { 'title#text': 'x'.repeat(301) }, hidden: [] }, { version: 1, changes: {}, hidden: 's1' }]) expect((await ask('PUT', `/lessons/${MATH}/edit`, body)).status).toBe(400);
  expect((await save({ 'title#text': 'Khác' }, [], 1, 'khong-co')).status).toBe(404); await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(MATH).run(); expect((await save({ 'title#text': 'Khác' })).status).toBe(404);
});

describe('the original gets a new version', () => {
  test('results, assignments and changes stay; the parent is asked, and may keep the own version', async () => {
    await study(crypto.randomUUID(), ['s1', 's2'], { answers: [{ item: 'add-1', retries: 0, at: Date.now() }] }); await save({ 'title#text': 'Chợ nhà mình', 's3/add/add-1#prompt': 'Bà có mấy quả?', 's5/fill#instruction': 'Con điền số.' }, ['s7/lamps']);
    await improved(l => { l.description = 'Bản tốt hơn'; question(l).prompt.text = 'Có tất cả mấy quả?'; });
    expect(await shelf()).toMatchObject({ edited: true, updated: true, title: 'Chợ nhà mình' }); expect((await home()).open).toEqual({ [MATH]: 2 });
    let { lesson } = await seen(); expect([lesson.title, lesson.description, question(lesson).prompt.text, lesson.stops.length]).toEqual(['Chợ nhà mình', 'Bản tốt hơn', 'Có tất cả mấy quả?', 7]);
    expect((await forParent()).edit).toMatchObject({ update: true, conflicts: ['s3/add/add-1'] });
    expect((await save({ 'title#text': 'Cũ' })).data).toEqual({ ok: false, error: 'lesson-changed' }); expect((await ask('POST', `/lessons/${MATH}/edit/keep`, { version: 1 })).status).toBe(409);
    expect((await ask('POST', `/lessons/${MATH}/edit/keep`, { version: 2 })).data).toEqual({ ok: true, dropped: 0 });
    ({ lesson } = await seen()); expect([lesson.title, question(lesson).prompt.text, lesson.stops.length]).toEqual(['Chợ nhà mình', 'Bà có mấy quả?', 7]); expect(await shelf()).toMatchObject({ edited: true, updated: false }); expect((await forParent()).edit).toMatchObject({ update: false, conflicts: [] });
    expect((await s.db.prepare('SELECT count(*) AS n FROM answers').first<{ n: number }>())!.n).toBe(1);
  });
  test('or use the new original', async () => {
    await save({ 'title#text': 'Chợ nhà mình' }); await improved(l => { l.title = 'Phiên chợ mới'; }); expect((await seen()).lesson.title).toBe('Phiên chợ mới');
    await ask('DELETE', `/lessons/${MATH}/edit`); expect(await shelf()).toMatchObject({ title: 'Phiên chợ mới', edited: false, updated: false });
  });
  test('a family without changes is never asked', async () => { await improved(l => { l.title = 'Phiên chợ mới'; }); expect(await shelf()).toMatchObject({ title: 'Phiên chợ mới', edited: false, updated: false }); expect((await ask('POST', `/lessons/${MATH}/edit/keep`, { version: 2 })).status).toBe(404); });
  test('a lesson that was withdrawn and came back still has the changes', async () => {
    await save({ 'title#text': 'Chợ nhà mình' }); await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(MATH).run(); expect((await home()).lessons).toEqual([]);
    await applySync(s.db, await planSync(s.db, library)); expect((await home()).lessons[0]!.title).toBe('Chợ nhà mình');
  });
});
