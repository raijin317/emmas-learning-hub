/* A child studies: the real lessons, two families, a wobbly connection. */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { scoredItems, type Lesson } from '#content';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { openLesson, saveRound, studentHome } from '../apps/api/src/study.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { applySync, planSync } from '../scripts/library/sync.ts';
import { SAMPLES } from './helpers/samples.ts';
import { SECRET, startServer } from './helpers/server.ts';

let s: Awaited<ReturnType<typeof startServer>>;
const cookie: Record<string, string> = {}, ids: Record<string, string> = {}, MATH = 'math-g1-market', VIET = 'vi-pre-ferry', library = loadLibrary(SAMPLES);
const math = library.lessons.find(l => l.id === MATH)!.lesson!, stops = math.stops.map(x => x.id);
beforeAll(async () => {
  s = await startServer();
  await applySync(s.db, await planSync(s.db, library));
  for (const f of ['a', 'b']) {
    const familyId = await createFamily(s.db, f), parent = await createParent(s.db, SECRET, { familyId, username: `me-${f}`, displayName: f, password: 'matkhau1' });
    ids[f] = await createStudent(s.db, SECRET, { familyId, username: `be-${f}`, name: f, age: 6, avatar: 'turtle', password: '4821' });
    cookie[f] = await s.signIn('student', `be-${f}`, '4821');
    for (const l of f === 'a' ? [MATH, VIET] : [MATH]) await s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(ids[f]!, l, parent).run();
  }
});
afterAll(() => s.stop());
beforeEach(async () => { await s.db.batch(['answers', 'study_sessions', 'badges'].map(t => s.db.prepare(`DELETE FROM ${t}`))); });

const T = Date.now() - 60_000;
const round = (more: object = {}) => ({ lesson: MATH, sentAt: Date.now(), finished: false, startedAt: T, at: T + 1000, seconds: 10, stop: 's1', done: [] as string[], tries: {}, answers: [] as { item: string; retries: number; at: number }[], ...more });
const save = (id: string, body: object, who = 'a') => s.call('PUT', `/student/rounds/${id}`, { cookie: cookie[who], body: { child: ids[who], ...body } });
const home = async (who = 'a') => (await s.call('GET', '/student/home', { cookie: cookie[who] })).data as { child: string; lessons: { id: string; stops: number; badge: string; cover: string }[]; open: Record<string, number>; badges: { id: string; name: string }[]; subjects: { id: string; uiLanguage: string }[]; programs: object[] };
const open = async (id = MATH, who = 'a') => (await s.call('GET', `/student/lessons/${id}`, { cookie: cookie[who] })).data as { child: string; lesson: Lesson; version: number; finished: boolean; fixed: number; round: { id: string; done: string[]; tries: object; answers: { item: string; retries: number }[]; seconds: number } | null };
const rows = async (t: string) => (await s.db.prepare(`SELECT * FROM ${t}`).all<Record<string, unknown>>()).results;

test('a round that was opened can be sent back as it is', async () => {
  const id = randomUUID(); await save(id, round({ done: ['s1', 's2'], tries: { 'add-1': 1 } }));
  const { round: opened } = await open();
  expect((await save(id, { sentAt: Date.now(), ...opened, done: ['s1', 's2', 's3'] })).status).toBe(200);
  expect((await open()).round).toMatchObject({ done: ['s1', 's2', 's3'], tries: { 'add-1': 1 } });
});
test('home shows only the lessons of this child, with what the road needs', async () => {
  const h = await home();
  expect(h.lessons).toEqual([
    { id: MATH, subject: 'math', program: 'grade-1', title: 'Phiên chợ của bà', cover: MATH, badge: 'Người bán cam', stops: 8 },
    { id: VIET, subject: 'vietnamese', program: 'pre-primary', title: 'Đi đò trên hồ', cover: VIET, badge: 'Bạn đi đò', stops: 8 },
  ]);
  expect(h.subjects.map(x => [x.id, x.uiLanguage])).toEqual([['math', 'vi'], ['vietnamese', 'vi'], ['english', 'en']]);
  expect([h.open, h.badges]).toEqual([{}, []]);
  const b = await home('b');
  expect([h.child, b.child, b.lessons.map(l => l.id)]).toEqual([ids.a, ids.b, [MATH]]); // the browser compares child with who it thinks is signed in
});
test('the home knows which lessons are reviews, so they get no number', async () => {
  await s.db.prepare(`UPDATE lessons SET content_json = json_set(content_json, '$.form', 'review') WHERE id = ?1`).bind(VIET).run();
  try { expect((await home()).lessons.map(l => (l as { form?: string }).form)).toEqual([undefined, 'review']); } finally { await s.db.prepare(`UPDATE lessons SET content_json = json_remove(content_json, '$.form') WHERE id = ?1`).bind(VIET).run(); }
});
test('lessons under way are told with the newest last', async () => {
  for (const [first, second] of [[MATH, VIET], [VIET, MATH]] as const) {
    await s.db.batch(['answers', 'study_sessions'].map(t => s.db.prepare(`DELETE FROM ${t}`)));
    await save(randomUUID(), round({ lesson: first, startedAt: T, done: ['s1'] })); await save(randomUUID(), round({ lesson: second, startedAt: T + 500, done: ['s1'] }));
    expect(Object.keys((await home()).open)).toEqual([first, second]);
  }
});
test('a lesson that was not added, was withdrawn or does not exist cannot be opened', async () => {
  for (const id of [VIET, 'en-g1-farm', 'khong-co', `' OR 1=1 --`]) expect((await s.call('GET', `/student/lessons/${encodeURIComponent(id)}`, { cookie: cookie.b })).status, id).toBe(404);
  await s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(VIET).run();
  expect((await s.call('GET', `/student/lessons/${VIET}`, { cookie: cookie.a })).status).toBe(404);
  expect((await home()).lessons.map(l => l.id)).toEqual([MATH]);
  await s.db.prepare(`UPDATE lessons SET status = 'published' WHERE id = ?1`).bind(VIET).run();
});
test('every question to the database asks for the family too', async () => {
  const { family_id: familyId } = (await s.db.prepare('SELECT family_id FROM students WHERE id = ?1').bind(ids.b!).first<{ family_id: string }>())!, mixed = { role: 'student', id: ids.a!, familyId, name: 'a', avatar: null } as unknown as Parameters<typeof studentHome>[1];
  await save(randomUUID(), round({ done: ['s1'] })); await save(randomUUID(), round({ lesson: VIET, done: stops }));
  expect(await studentHome(s.db, mixed)).toMatchObject({ lessons: [], open: {}, badges: [] });
  expect(await openLesson(s.db, mixed, MATH)).toBeNull();
  expect(await saveRound(s.db, mixed, randomUUID(), { ...round(), child: ids.a! })).toBeNull();
});

test('a stop that is hidden for a while keeps its mark', async () => {
  const id = randomUUID(), hide = (list: string[]) => s.db.prepare(`INSERT INTO lesson_edits (family_id, lesson_id, base_version, patch_json, updated_at) SELECT family_id, ?2, 1, ?3, 1 FROM students WHERE id = ?1 ON CONFLICT DO UPDATE SET patch_json = ?3`).bind(ids.a!, MATH, JSON.stringify({ changes: {}, base: {}, hidden: list })).run();
  await save(id, round({ stop: 's4', done: ['s1', 's2', 's3'] }));
  await hide(math.stops.slice(1, 4).flatMap(x => x.activities.map(a => `${x.id}/${a.id}`)));
  try {
    expect((await open()).round!.done).toEqual(['s1']); expect((await home()).open).toEqual({ [MATH]: 1 });
    expect((await save(id, round({ stop: 's4', done: ['s1', 's2', 's3', 's4'], at: T + 2000 }))).data).toEqual({ ok: true, id, done: ['s1'] });
    await save(id, round({ stop: 's5', done: ['s1', 's5'], at: T + 3000 })); expect((await open()).round!.done).toEqual(['s1', 's5']);
  } finally { await s.db.prepare('DELETE FROM lesson_edits').run(); }
  expect((await open()).round!.done).toEqual(['s1', 's2', 's3', 's4', 's5']); expect((await home()).open).toEqual({ [MATH]: 5 });
});

describe('saving a round', () => {
  test('a child who leaves half-way comes back to the same place, on any device', async () => {
    const id = randomUUID();
    expect((await open()).round).toBeNull();
    expect((await save(id, round({ stop: 's3', done: ['s1', 's2'], tries: { 'add-1': 1 }, answers: [] }))).status).toBe(200);
    await save(id, round({ stop: 's4', done: ['s1', 's2', 's3'], tries: { 'add-1': 1 }, answers: [{ item: 'add-1', retries: 1, at: T + 900 }], seconds: 40 }));
    const o = await open();
    expect(o).toMatchObject({ version: 1, finished: false, round: { id, done: ['s1', 's2', 's3'], tries: { 'add-1': 1 }, seconds: 40, answers: [{ item: 'add-1', retries: 1 }] } });
    expect((await home()).open).toEqual({ [MATH]: 3 });
    expect((await home('b')).open).toEqual({});
  });
  test('the same message twice, or an old one late, changes nothing', async () => {
    const id = randomUUID(), late = round({ stop: 's2', done: ['s1'], seconds: 5 }), now = round({ stop: 's4', done: ['s1', 's2', 's3'], answers: [{ item: 'add-1', retries: 0, at: T + 5 }], seconds: 50 });
    now.tries = { 'add-1': 2, 'fill-1': 1 }; late.tries = { 'add-1': 1 };
    for (const m of [late, now, now, late]) await save(id, m);
    expect((await open()).round!.tries).toEqual({ 'add-1': 2, 'fill-1': 1 });
    expect((await rows('answers')).length).toBe(1);
    expect((await open()).round).toMatchObject({ done: ['s1', 's2', 's3'], seconds: 50 });
  });
  test('an answer keeps its first result', async () => {
    const id = randomUUID();
    await save(id, round({ answers: [{ item: 'add-1', retries: 2, at: T + 5 }] }));
    await save(id, round({ answers: [{ item: 'add-1', retries: 0, at: T + 9 }] }));
    expect(await rows('answers')).toMatchObject([{ item_id: 'add-1', first_try_correct: 0, retries: 2 }]);
  });
  test('skill and source come from the lesson; unknown questions and stops are dropped', async () => {
    const id = randomUUID();
    await save(id, { ...round({ done: ['s1', 'x'], stop: 'nope', tries: { ghost: 3 }, answers: [{ item: 'boat-1', retries: 0, at: T, skill: 'en-vocab', source: 'practice' } as never, { item: 'ghost', retries: 0, at: T }] }), student_id: ids.b, stars: 3 });
    expect(await rows('answers')).toMatchObject([{ item_id: 'boat-1', skill_tag: 'math-add', source: 'game' }]);
    expect(await rows('study_sessions')).toMatchObject([{ student_id: ids.a, stop_id: null, stars: 0, completed_at: null }]);
    const { done, tries } = (await open()).round!; expect([done, tries]).toEqual([['s1'], {}]);
  });
  test('questions about a passage are counted apart from practice', async () => {
    const viet = library.lessons.find(l => l.id === VIET)!.lesson!, ask = (kind: string) => scoredItems({ ...viet, stops: viet.stops.filter(x => x.kind === kind) })[0]!.id;
    await save(randomUUID(), round({ lesson: VIET, answers: [{ item: ask('comprehension'), retries: 0, at: T }, { item: ask('practice'), retries: 0, at: T }] }));
    expect((await rows('answers')).map(a => a.source).sort()).toEqual(['comprehension', 'practice']);
  });
  test('finishing gives 3 stars and one badge; doing it again gives no second badge', async () => {
    const answers = scoredItems(math).map((i, n) => ({ item: i.id, retries: n % 2, at: T + n })), first = randomUUID(), again = randomUUID();
    await save(first, round({ done: stops.slice(0, -1), answers }));
    expect(await rows('badges')).toEqual([]);
    await save(first, round({ done: stops, answers }));
    expect(await rows('study_sessions')).toMatchObject([{ stars: 3, completed_at: T + 1000 }]);
    const h = await home();
    expect([h.open, h.badges]).toEqual([{}, [{ id: MATH, name: 'Người bán cam', cover: MATH, subject: 'math' }]]);
    expect(await open()).toMatchObject({ finished: true, round: null });
    const badge = await rows('badges');
    await save(again, round({ startedAt: T + 2000, at: T + 3000, done: ['s1'] }));
    expect((await home()).open).toEqual({ [MATH]: 1 });
    expect(await open()).toMatchObject({ finished: false, round: { id: again, done: ['s1'], answers: [] } });
    await save(again, round({ startedAt: T + 2000, at: T + 4000, done: stops, answers }));
    expect(await rows('badges')).toEqual(badge);
    expect((await rows('answers')).length).toBe(answers.length * 2);
    expect(await open()).toMatchObject({ finished: true, round: null });
    await save(randomUUID(), round({ startedAt: T - 5000, at: T - 4000, done: ['s1'] })); // begun on another device before the lesson was finished
    expect((await home()).open).toEqual({});
  });
  test('begun in a second place that did not know about the first: it goes on in the open round and hides nothing', async () => {
    const first = randomUUID(), second = randomUUID(), third = randomUUID(), a = (item: string, retries: number, at: number) => ({ item, retries, at });
    await save(first, round({ done: ['s1', 's2', 's3'], tries: { 'fill-1': 2 }, answers: [a('add-1', 1, T)] }));
    const r = await save(second, round({ startedAt: T + 5000, at: T + 5000, stop: 's1' }));
    expect([r.status, r.data]).toEqual([200, { ok: true, id: first, done: ['s1', 's2', 's3'] }]);
    expect(await open()).toMatchObject({ round: { id: first, done: ['s1', 's2', 's3'], tries: { 'fill-1': 2 }, answers: [{ item: 'add-1', retries: 1 }] } }); expect((await home()).open).toEqual({ [MATH]: 3 });
    await save(second, round({ startedAt: T + 5000, at: T + 6000, done: ['s1', 's4'], answers: [a('add-1', 0, T + 5500), a('fill-1', 0, T + 5600)] }));
    expect((await open()).round).toMatchObject({ id: first, done: ['s1', 's2', 's3', 's4'], answers: [{ item: 'add-1', retries: 1 }, { item: 'fill-1', retries: 0 }] });
    expect((await open()).round).not.toHaveProperty('also');
    /* The end arrives twice from the second place, and once more after the child began again: still one round and one badge. */
    const end = round({ startedAt: T + 5000, at: T + 7000, done: stops, finished: true });
    await save(second, end); await save(second, end); expect(await open()).toMatchObject({ finished: true, round: null }); expect((await rows('study_sessions')).length).toBe(1);
    await save(third, round({ startedAt: T + 8000, at: T + 8000, done: ['s1'] })); for (const late of [first, second]) expect((await save(late, end)).data).toEqual({ ok: true, id: first, done: stops });
    expect((await open()).round).toMatchObject({ id: third, done: ['s1'] }); expect([(await rows('study_sessions')).length, (await rows('badges')).length]).toEqual([2, 1]);
  });
  test('the open round of another lesson or another child is left alone', async () => {
    const mine = randomUUID(), other = randomUUID();
    await save(mine, round({ done: ['s1'] })); await save(other, round({ done: ['s1', 's2'] }), 'b'); await save(randomUUID(), round({ lesson: VIET, done: ['s1', 's2', 's3'] }));
    expect([(await open()).round, (await open(MATH, 'b')).round]).toMatchObject([{ id: mine, done: ['s1'] }, { id: other, done: ['s1', 's2'] }]);
  });
  test('a late message cannot reopen a finished round', async () => {
    const id = randomUUID();
    await save(id, round({ done: stops })); await save(id, round({ done: ['s1'], seconds: 99, answers: [{ item: 'add-1', retries: 0, at: T }] }));
    expect(await rows('study_sessions')).toMatchObject([{ stars: 3, active_seconds: 10 }]);
    expect(await rows('answers')).toEqual([]);
  });
  test('a wrong clock on the tablet is corrected', async () => {
    await save(randomUUID(), round({ startedAt: Date.now() + 9e9, at: Date.now() + 9e9, done: stops })); await save(randomUUID(), round({ startedAt: 0, at: 0, answers: [{ item: 'add-1', retries: 0, at: 5 }, { item: 'fill-1', retries: 0, at: Date.now() + 9e9 }] }));
    for (const r of await rows('study_sessions')) { expect(r.started_at).toBeLessThanOrEqual(Date.now()); expect(r.started_at).toBeGreaterThan(Date.now() - 31 * 864e5); }
    for (const a of await rows('answers')) { expect(a.answered_at).toBeLessThanOrEqual(Date.now()); expect(a.answered_at).toBeGreaterThan(Date.now() - 31 * 864e5); }
    const id = randomUUID(); await save(id, round()); await save(id, round({ startedAt: T - 9000, at: T - 8000, done: stops })); // the clock went back during the lesson
    expect((await rows('study_sessions')).find(r => r.id === id)).toMatchObject({ started_at: T, completed_at: T });
  });
  test.each([['slow', -24], ['fast', 24]])('a tablet whose clock is a day %s can do a lesson again', async (_name, hours) => {
    const off = hours * 36e5, first = randomUUID(), again = randomUUID(), then = Date.now();
    await save(first, round({ done: stops, finished: true }));
    await save(again, round({ sentAt: then + off, startedAt: then + off - 1000, at: then + off, done: ['s1', 's2'], answers: [{ item: 'add-1', retries: 0, at: then + off - 500 }] }));
    expect(await open()).toMatchObject({ child: ids.a, finished: false, round: { id: again, done: ['s1', 's2'] } });
    expect((await home()).open).toEqual({ [MATH]: 2 });
    const [answer] = await rows('answers'); expect(Math.abs(Number(answer!.answered_at) - then)).toBeLessThan(5000);
  });
  test('a stop that was added on the way does not take the badge away', async () => {
    const id = randomUUID(), old = stops.filter(x => x !== 's5');
    await save(id, round({ done: old })); expect((await rows('badges')).length).toBe(0);
    await save(id, round({ done: old, finished: true }));
    expect([(await rows('badges')).length, await rows('study_sessions')]).toMatchObject([1, [{ stars: 3 }]]);
    expect(await open()).toMatchObject({ finished: true, round: null });
  });
  test('a lesson that changed half-way keeps the stops that are still there', async () => {
    const id = randomUUID(), changed = { ...math, stops: math.stops.filter(x => x.id !== 's2') };
    await save(id, round({ done: ['s1', 's2', 's3'] }));
    const before = await s.db.prepare('SELECT content_json AS j FROM lessons WHERE id = ?1').bind(MATH).first<{ j: string }>();
    await s.db.prepare('UPDATE lessons SET content_json = ?2, version = 2 WHERE id = ?1').bind(MATH, JSON.stringify(changed)).run();
    await save(id, round({ done: ['s1', 's2', 's3', 's4'] }));
    expect(await open()).toMatchObject({ version: 2, round: { done: ['s1', 's3', 's4'] } }); expect(await rows('study_sessions')).toMatchObject([{ lesson_version: 2 }]);
    await s.db.prepare('UPDATE lessons SET content_json = ?2, version = 1 WHERE id = ?1').bind(MATH, before!.j).run();
  });
  test('nobody writes into the round of another child, or into a lesson that was not added', async () => {
    const id = randomUUID();
    await save(id, round({ done: ['s1'] }));
    const before = await rows('study_sessions');
    expect((await save(id, round({ done: stops }), 'b')).status).toBe(404);
    expect((await save(id, round({ lesson: VIET, done: ['s1', 's2'] }))).status).toBe(404);
    expect((await save(randomUUID(), round({ lesson: VIET }), 'b')).status).toBe(404);
    expect(await rows('study_sessions')).toEqual(before);
    expect(await rows('badges')).toEqual([]);
  });
  test('a finished lesson remembers how many questions the child put right alone', async () => {
    await save(randomUUID(), round({ done: stops, tries: { 'add-1': 2 }, answers: [{ item: 'add-1', retries: 2, at: T }, { item: 'fill-1', retries: 0, at: T }] }));
    expect(await open()).toMatchObject({ finished: true, fixed: 1, round: null });
  });
  test('a round is refused when another child has signed in on the same tablet', async () => {
    const r = await save(randomUUID(), round({ child: ids.b }));
    expect([r.status, r.data]).toEqual([409, { error: 'other-child' }]);
    expect(await rows('study_sessions')).toEqual([]);
  });
  test.each([
    ['a made-up id', 'x', round()], ['no lesson', randomUUID(), { child: 'x' }], ['too many answers', randomUUID(), round({ answers: Array.from({ length: 201 }, () => ({ item: 'a', retries: 0, at: 1 })) })],
    ['a negative count', randomUUID(), round({ tries: { a: -1 } })], ['a very long time', randomUUID(), round({ seconds: 1e9 })], ['text for a number', randomUUID(), round({ at: 'now' })],
  ])('refuses %s', async (_name, id, body) => { expect((await save(id, body)).status).toBe(400); expect(await rows('study_sessions')).toEqual([]); });
});

test('a recording is served to signed-in people only and may be kept by the browser', async () => {
  await s.db.prepare(`INSERT INTO assets VALUES ('abc', 'audio/mpeg', ?1)`).bind(new Uint8Array([1, 2, 255]).buffer).run();
  const r = await s.raw('/audio/abc', cookie.a);
  expect([r.status, r.headers.get('Content-Type'), r.headers.get('Cache-Control'), [...new Uint8Array(await r.arrayBuffer())]]).toEqual([200, 'audio/mpeg', 'private, max-age=31536000, immutable', [1, 2, 255]]);
  expect((await s.raw('/audio/abc')).status).toBe(401);
  expect((await s.raw('/audio/nope', cookie.a)).status).toBe(404);
});
