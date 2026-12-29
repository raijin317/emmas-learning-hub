/* The reports for parents: only the own children, only practice and comprehension, only the newest answer to a question. */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { scoredItems } from '#content';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { judge, reports, type Report } from '../apps/api/src/report.ts';
import { saveRound } from '../apps/api/src/study.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { applySync, planSync } from '../scripts/library/sync.ts';
import { SAMPLES } from './helpers/samples.ts';
import { SECRET, startServer } from './helpers/server.ts';

const answers = (marks: string, lessons = ['l1', 'l2']) => [...marks].map((m, i) => ({ ok: m === '1' ? 1 : 0, lesson: lessons[i % lessons.length]! }));
describe('what the answers say about a skill', () => {
  test('too little to say anything: under 8 answers, or all from one lesson', () => {
    expect(judge(answers('1111111'))).toEqual({ right: 7, all: 7, level: 'few', trend: null });
    expect(judge(answers('1'.repeat(20), ['l1']))).toEqual({ right: 20, all: 20, level: 'few', trend: null }); expect(judge(answers('1'.repeat(20), ['l1']), true)).toEqual({ right: 20, all: 20, level: 'strong', trend: null }); // earlier answers came from another lesson
    expect(judge(answers('11111111')).level).toBe('strong');
  });
  test.each([['1111111100', 'strong'], ['11111110011111110010'.slice(0, 19), 'mid'], ['1111110000', 'mid'], ['11111000001', 'need'], ['00000000', 'need']])('%s is %s', (marks, level) => { expect(judge(answers(marks)).level).toBe(level); });
  test('only the newest 20 count', () => { expect(judge(answers('1'.repeat(20) + '0'.repeat(30)))).toEqual({ right: 20, all: 20, level: 'strong', trend: null }); });
  test.each([['1111111111' + '1111111100', 'up'], ['1111111110' + '1111111100', null], ['1111111100' + '1111111111', 'down'], ['1111111000' + '1111111000', null], ['1111111111' + '000000000', null]])('%s goes %s', (marks, trend) => { expect(judge(answers(marks)).trend).toBe(trend); });
});

let s: Awaited<ReturnType<typeof startServer>>;
const ids: Record<string, string> = {}, cookie: Record<string, string> = {}, family: Record<string, string> = {}, MATH = 'math-g1-market', VIET = 'vi-pre-ferry', ENGLISH = 'en-g1-farm', library = loadLibrary(SAMPLES);
const HOUR = 3_600_000, DAY = 24 * HOUR, NOW = Date.now(), items = (id: string) => scoredItems(library.lessons.find(l => l.id === id)!.lesson!);
beforeAll(async () => {
  s = await startServer();
  await applySync(s.db, await planSync(s.db, library));
  for (const f of ['a', 'b']) {
    family[f] = await createFamily(s.db, f); ids[`parent-${f}`] = await createParent(s.db, SECRET, { familyId: family[f], username: `me-${f}`, displayName: f, password: 'matkhau1' });
    cookie[`parent-${f}`] = await s.signIn('parent', `me-${f}`, 'matkhau1');
    for (const kid of f === 'a' ? ['a1', 'a2'] : ['b1']) {
      ids[kid] = await createStudent(s.db, SECRET, { familyId: family[f], username: `be-${kid}`, name: kid, age: 6, avatar: 'turtle', password: '4821' });
      cookie[kid] = await s.signIn('student', `be-${kid}`, '4821');
      for (const l of [MATH, VIET, ENGLISH]) await s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(ids[kid], l, ids[`parent-${f}`]!).run();
    }
  }
});
afterAll(() => s.stop());
beforeEach(async () => { await s.db.batch(['answers', 'study_sessions', 'badges', 'lesson_edits'].map(t => s.db.prepare(`DELETE FROM ${t}`))); });

interface Mark { item: string; skill?: string; source?: string; ok?: number; retries?: number; at?: number }
/** Writes a round straight into the database, at any time in the past. */
async function past(kid: string, lesson: string, at: number, marks: Mark[], more: { seconds?: number; state?: object; finished?: boolean } = {}) {
  const id = randomUUID();
  await s.db.batch([
    s.db.prepare('INSERT INTO study_sessions (id, student_id, lesson_id, lesson_version, stop_id, state_json, active_seconds, started_at, completed_at, stars) VALUES (?1, ?2, ?3, 1, NULL, ?4, ?5, ?6, ?7, ?8)').bind(id, ids[kid]!, lesson, JSON.stringify({ stop: null, done: ['s1'], tries: {}, ...more.state }), more.seconds ?? 60, at, more.finished === false ? null : at + 600_000, more.finished === false ? 0 : 3),
    ...marks.map(m => s.db.prepare('INSERT INTO answers (session_id, item_id, skill_tag, source, first_try_correct, retries, answered_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(id, m.item, m.skill ?? 'math-add', m.source ?? 'practice', m.ok ?? 1, m.retries ?? 0, m.at ?? at)),
  ]);
  return id;
}
const many = (from: number, n: number, more: Partial<Mark> = {}): Mark[] => Array.from({ length: n }, (_, i) => ({ item: `q${from + i}`, ...more }));
const ask = async (f = 'a') => (await s.call('GET', '/parent/reports', { cookie: cookie[`parent-${f}`] })).data.reports as Record<string, Report>;
const of = async (kid = 'a1') => (await ask())[ids[kid]!]!;
const EMPTY: Report = { skills: [], badges: [], open: [], hours: {}, rounds: [] };

test('a child who did nothing yet has an empty report, and every child of the family is there', async () => {
  expect(await ask()).toEqual({ [ids.a1!]: EMPTY, [ids.a2!]: EMPTY });
});
test('nothing of a brother, a sister or another family gets into a report', async () => {
  await past('b1', MATH, NOW - DAY, many(1, 5)); await past('a2', VIET, NOW - DAY, many(1, 3, { skill: 'vi-word' }), { finished: false });
  await s.db.prepare('INSERT INTO badges (student_id, badge_id, earned_at) VALUES (?1, ?2, ?3)').bind(ids.b1!, MATH, NOW).run();
  const a = await ask('a'), b = await ask('b');
  expect([Object.keys(a).sort(), Object.keys(b)]).toEqual([[ids.a1, ids.a2].sort(), [ids.b1]]);
  expect(a[ids.a1!]).toEqual(EMPTY);
  expect(a[ids.a2!]).toMatchObject({ skills: [{ skill: 'vi-word', right: 3, all: 3 }], badges: [], open: [VIET], rounds: [{ lesson: VIET }] });
  expect(b[ids.b1!]).toMatchObject({ skills: [{ skill: 'math-add', all: 5 }], badges: [{ id: MATH }], open: [], rounds: [{ lesson: MATH }] });
  expect(await reports(s.db, 'khong-co')).toEqual({});
});
describe('skills', () => {
  test('a game never counts, and reading for understanding does', async () => {
    await past('a1', MATH, NOW - DAY, [...many(1, 4), ...many(50, 9, { source: 'game', ok: 0 })]); await past('a1', VIET, NOW - DAY, many(1, 4, { source: 'comprehension', ok: 0 }));
    expect((await of()).skills).toEqual([{ skill: 'math-add', right: 4, all: 8, level: 'need', trend: null }]);
  });
  test('doing a lesson again replaces the earlier answers', async () => {
    await past('a1', MATH, NOW - 3 * DAY, many(1, 6, { ok: 0 })); await past('a1', VIET, NOW - 2 * DAY, many(1, 2)); await past('a1', MATH, NOW - DAY, many(1, 6));
    expect((await of()).skills).toEqual([{ skill: 'math-add', right: 8, all: 8, level: 'strong', trend: null }]);
  });
  test('only the newest 20 of a skill are looked at, and nothing from more than 180 days ago', async () => {
    await past('a1', MATH, NOW - 200 * DAY, many(100, 9, { ok: 0, skill: 'math-sub' })); await past('a1', MATH, NOW - 9 * DAY, many(1, 10, { ok: 0 })); await past('a1', VIET, NOW - 5 * DAY, many(1, 10, { ok: 0 })); await past('a1', ENGLISH, NOW - DAY, many(1, 10));
    expect((await of()).skills).toEqual([{ skill: 'math-add', right: 10, all: 20, level: 'need', trend: 'up' }]);
  });
});
test('twenty answers from one lesson are enough when there were other lessons before', async () => {
  await past('a1', VIET, NOW - 5 * DAY, many(1, 1)); await past('a1', MATH, NOW - DAY, many(1, 20)); expect((await of()).skills).toEqual([{ skill: 'math-add', right: 20, all: 20, level: 'strong', trend: null }]);
});
describe('time', () => {
  const put = (id: string, body: object) => s.call('PUT', `/student/rounds/${id}`, { cookie: cookie.a1, body: { child: ids.a1, lesson: MATH, sentAt: Date.now(), finished: false, stop: 's1', done: [], tries: {}, answers: [], ...body } });
  test('the seconds go to the hour in which the child studied, and a repeated message adds nothing', async () => {
    const id = randomUUID(), began = Date.now() - 26 * HOUR, first = { startedAt: began, at: began + 60_000, seconds: 50 }, later = Date.now() - 1000;
    expect((await put(id, first)).status).toBe(200); await put(id, first); await put(id, { startedAt: began, at: later, seconds: 80 }); await put(id, { startedAt: began, at: later, seconds: 80 }); await put(id, first);
    expect((await of()).hours).toEqual({ [Math.floor((began + 60_000) / HOUR)]: 50, [Math.floor(later / HOUR)]: 30 });
  });
  const later = (hours: number) => Math.floor((Date.now() - hours * HOUR) / HOUR), seconds = async () => (await of()).rounds.map(r => r.seconds);
  test('two devices that began the same lesson are added up, however often they send', async () => {
    const one = randomUUID(), two = randomUUID(), began = Date.now() - 3 * HOUR, a = { startedAt: began, at: began + 1000, seconds: 300, done: ['s1'], spent: { aaaaaaaa: { [later(2)]: 300 } } }, b = { startedAt: began + 1, at: began + 2000, seconds: 240, done: ['s1', 's2'], spent: { bbbbbbbb: { [later(2)]: 240 } } };
    await put(one, a); expect((await put(two, b)).data.id).toBe(one); await put(two, b); await put(one, a); await put(one, { ...b, seconds: 250, spent: { bbbbbbbb: { [later(2)]: 240, [later(1)]: 10 } } });
    expect((await of()).hours).toEqual({ [later(2)]: 540, [later(1)]: 10 }); expect(await seconds()).toEqual([550]);
  });
  test('studying without a connection over midnight stays on both days', async () => {
    await put(randomUUID(), { startedAt: Date.now() - 20 * HOUR, at: Date.now() - 1000, seconds: 1500, done: ['s1'], spent: { cccccccc: { [later(19)]: 1200, [later(3)]: 300 } } });
    expect((await of()).hours).toEqual({ [later(19)]: 1200, [later(3)]: 300 });
  });
  test('a round from before the hours were kept that goes on keeps its old minutes in the hour it began', async () => {
    const began = Date.now() - 30 * HOUR, id = await past('a1', MATH, began, [], { seconds: 600, finished: false });
    await put(id, { startedAt: began, at: Date.now() - 1000, seconds: 660, done: ['s1', 's2'], spent: { dddddddd: { [later(0)]: 60 } } });
    expect((await of()).hours).toEqual({ [Math.floor(began / HOUR)]: 600, [later(0)]: 60 }); expect(await seconds()).toEqual([660]);
  });
  test('impossible hours are put right instead of losing the round', async () => {
    const id = randomUUID(), began = Date.now() - 2 * HOUR;
    expect((await put(id, { startedAt: began, at: began, seconds: 9, done: ['s1'], spent: { eeeeeeee: { [later(-50)]: 99_999, [later(900)]: 7 } } })).status).toBe(200);
    expect((await of()).hours).toEqual({ [later(0)]: 3600, [Math.floor(began / HOUR)]: 7 });
    for (const spent of [{ x: { 1: 1 } }, { eeeeeeee: { x: 1 } }, { eeeeeeee: { 1: -1 } }, { eeeeeeee: { 1: 'x' } }, { eeeeeeee: 5 }]) expect((await put(id, { startedAt: began, at: began, seconds: 9, spent })).status).toBe(400);
  });
  test('a tablet with a wrong clock: the hours move with it', async () => {
    const wrong = 5 * DAY, began = Date.now() - 2 * HOUR; await put(randomUUID(), { sentAt: Date.now() - wrong, startedAt: began - wrong, at: began - wrong, seconds: 40, done: ['s1'], spent: { ffffffff: { [later(1) - 5 * 24]: 40 } } });
    expect((await of()).hours).toEqual({ [later(1)]: 40 });
  });
  test.each([20, 30, 90, -40, 0])('a clock that is %s minutes wrong: sending every minute counts nothing twice', async off => {
    const began = Math.floor(Date.now() / HOUR) * HOUR - 5 * HOUR + 35 * 60_000, id = randomUUID(), hours: Record<number, number> = {}, who = { id: ids.a1!, familyId: family.a!, role: 'student' as const, name: 'a1', avatar: null };
    for (let m = 1; m <= 50; m++) { const now = began + m * 60_000, device = now + off * 60_000, hour = Math.floor((device - 1) / HOUR); hours[hour] = (hours[hour] ?? 0) + 60; await saveRound(s.db, who, id, { child: ids.a1!, lesson: MATH, sentAt: device, finished: false, startedAt: began + off * 60_000, at: device, seconds: m * 60, stop: 's1', done: ['s1'], tries: {}, answers: [], spent: { gggggggg: hours } }, now); }
    expect(await seconds()).toEqual([3000]);
  });
  test('an older message that comes late takes nothing away', async () => {
    const id = randomUUID(), began = Date.now() - 3 * HOUR, body = { startedAt: began, at: began, seconds: 90 }; await put(id, { ...body, spent: { hhhhhhhh: { [later(2)]: 60, [later(1)]: 30 } } }); await put(id, { ...body, spent: { hhhhhhhh: { [later(2)]: 50 } } }); expect((await of()).hours).toEqual({ [later(2)]: 60, [later(1)]: 30 });
  });
  test('what was studied without a connection before another device began a round keeps its own hours', async () => {
    const one = randomUUID(), now = Date.now(); await put(one, { startedAt: now - 5000, at: now, seconds: 5, spent: { iiiiiiii: { [later(0)]: 5 } } });
    const late = { startedAt: now - 5 * HOUR, at: now - 3 * HOUR, seconds: 1200, done: ['s1'], spent: { jjjjjjjj: { [later(5)]: 600, [later(4)]: 600 } } }; for (let i = 0; i < 2; i++) expect((await put(randomUUID(), late)).data.id).toBe(one);
    expect((await of()).hours).toEqual({ [later(5)]: 600, [later(4)]: 600, [later(0)]: 5 }); expect(await seconds()).toEqual([1205]);
  });
  test('two rounds in one hour are added up; a round from before the hours were kept counts for the hour it began', async () => {
    const at = NOW - 2 * DAY, hour = Math.floor(at / HOUR);
    await past('a1', MATH, at, [], { seconds: 100, state: { spent: { aaaaaaaa: { [hour]: 50 }, bbbbbbbb: { [hour]: 20, [hour + 1]: 30 } } } }); await past('a1', VIET, at, [], { seconds: 40 }); await past('a1', ENGLISH, NOW - 20 * DAY, [], { seconds: 99 });
    expect((await of()).hours).toEqual({ [hour]: 110, [hour + 1]: 30 });
  });
});
describe('lessons of late', () => {
  test('what a round shows: practice and games apart, tries, minutes, finished or not', async () => {
    const at = NOW - DAY;
    await past('a1', MATH, at, [{ item: 'q1' }, { item: 'q2', ok: 0, retries: 2 }, { item: 'g1', source: 'game', ok: 0, retries: 1 }], { seconds: 300 }); await past('a1', VIET, NOW - HOUR, [], { finished: false, seconds: 20 });
    const { rounds, open } = await of();
    expect(rounds).toEqual([
      { lesson: VIET, title: 'Đi đò trên hồ', cover: VIET, subject: 'vietnamese', at: NOW - HOUR, finished: false, seconds: 20, practice: [0, 0], game: [0, 0], retries: 0 },
      { lesson: MATH, title: 'Phiên chợ của bà', cover: MATH, subject: 'math', at: at + 600_000, finished: true, seconds: 300, practice: [1, 2], game: [0, 1], retries: 3 },
    ]);
    expect(open).toEqual([VIET]);
  });
  test('ten at most, the newest first; a lesson that was only opened is not shown', async () => {
    for (let i = 1; i <= 12; i++) await past('a1', MATH, NOW - i * DAY, [{ item: 'q1' }]);
    await past('a1', VIET, NOW, [], { finished: false, state: { done: [] } });
    const { rounds } = await of();
    expect(rounds.map(r => r.at)).toEqual(Array.from({ length: 10 }, (_, i) => NOW - (i + 1) * DAY + 600_000));
  });
  test('results stay when the lesson is taken back or withdrawn, and the title is the one the family gave it', async () => {
    await past('a1', MATH, NOW - DAY, [{ item: 'q1' }]);
    expect((await s.call('PUT', `/parent/lessons/${MATH}/edit`, { cookie: cookie['parent-a'], body: { version: 1, seen: null, changes: { 'title#text': 'Chợ nhà mình' }, hidden: [] } })).status).toBe(200);
    await s.db.batch([s.db.prepare('DELETE FROM assignments WHERE student_id = ?1 AND lesson_id = ?2').bind(ids.a1!, MATH), s.db.prepare(`UPDATE lessons SET status = 'withdrawn' WHERE id = ?1`).bind(MATH)]);
    try { expect((await of()).rounds).toMatchObject([{ lesson: MATH, title: 'Chợ nhà mình', practice: [1, 1] }]); }
    finally { await s.db.batch([s.db.prepare(`UPDATE lessons SET status = 'published' WHERE id = ?1`).bind(MATH), s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(ids.a1!, MATH, ids['parent-a']!)]); }
  });
});
test('a real lesson, sent by the child, shows up for the parent with its badge', async () => {
  const id = randomUUID(), at = Date.now() - 1000, all = items(MATH);
  const r = await s.call('PUT', `/student/rounds/${id}`, { cookie: cookie.a1, body: { child: ids.a1, lesson: MATH, sentAt: Date.now(), finished: true, startedAt: at - 400_000, at, seconds: 390, stop: null, done: library.lessons.find(l => l.id === MATH)!.lesson!.stops.map(x => x.id), tries: {}, answers: all.map((i, n) => ({ item: i.id, retries: n ? 0 : 2, at })) } });
  expect(r.status).toBe(200);
  const report = await of(), scored = all.filter(i => i.source !== 'game').length;
  expect(report.rounds).toMatchObject([{ lesson: MATH, finished: true, seconds: 390, retries: 2, practice: [scored - (all[0]!.source === 'game' ? 0 : 1), scored] }]);
  expect(report.badges).toEqual([{ id: MATH, name: 'Người bán cam', cover: MATH, subject: 'math' }]);
  expect(report.skills.reduce((n, k) => n + k.all, 0)).toBe(scored); expect(report.skills.every(k => k.level === 'few')).toBe(true);
  expect(report.open).toEqual([]);
});
