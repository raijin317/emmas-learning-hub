import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { Lesson } from '#content';
import { finish, join, miss, newRound, pass, placeOf, solve, study } from './round.ts';
import { album, type Badge } from './trophies.ts';

const { stops } = Lesson.parse(JSON.parse(readFileSync('tests/library/math/grade-1/math-g1-market/lesson.json', 'utf8')));
describe('a round', () => {
  test('wrong tries are remembered with the answer, and nothing counts twice', () => {
    let r = newRound('l', 1);
    r = solve(miss(miss(r, 'q1', 2), 'q1', 3), 'q1', 4);
    expect(r.answers).toEqual([{ item: 'q1', retries: 2, at: 4 }]);
    expect([solve(r, 'q1'), miss(r, 'q1')]).toEqual([r, r]);
    expect(solve(r, 'q2', 5).answers[1]).toEqual({ item: 'q2', retries: 0, at: 5 });
  });
  test('the place on the road is the first stop that is not done, even after the lesson changed', () => {
    const r = pass(pass(newRound('l'), 's1'), 's2');
    expect([placeOf(stops, null), placeOf(stops, r), placeOf(stops.slice(2), r)]).toEqual([0, 2, 0]);
    expect(placeOf(stops, stops.reduce((x, s) => pass(x, s.id), r))).toBe(8);
    expect(pass(r, 's1')).toBe(r);
  });
  test('study time is kept by the hour, for every sitting', () => {
    const before = { ...newRound('l', 1), seconds: 100 }, hours: Record<string, number> = { 7: 20 }, a = study(before, 'aaaaaaaa', hours);
    expect(study(a, 'aaaaaaaa', hours)).toBe(a); hours[8] = 5; const b = study(a, 'aaaaaaaa', hours), c = study(b, 'bbbbbbbb', { 8: 3 });
    expect([a.seconds, b.seconds, c.seconds]).toEqual([120, 125, 128]); expect(c.spent).toEqual({ aaaaaaaa: { 7: 20, 8: 5 }, bbbbbbbb: { 8: 3 } });
    expect(a.spent).toEqual({ aaaaaaaa: { 7: 20 } }); expect(join(a, c).spent).toEqual(c.spent); expect(join(c, a).spent).toEqual(c.spent);
    expect(join(study(before, 'aaaaaaaa', { 7: 9 }), study(before, 'bbbbbbbb', { 7: 4 })).spent).toEqual({ aaaaaaaa: { 7: 9 }, bbbbbbbb: { 7: 4 } });
  });
});

describe('one round in two tabs', () => {
  const both = pass(newRound('l', 1), 's1', 2), one = { ...pass(solve(miss(both, 'q1', 3), 'q1', 4), 's2', 5), seconds: 90 }, two = { ...solve(miss(miss(both, 'q1', 6), 'q1', 7), 'q1', 8), stop: 's9', seconds: 40 };
  test.each([['one way', one, two], ['the other way', two, one]])('nothing gets lost, %s', (_name, a, b) => {
    expect(join(a, b)).toEqual({ ...both, at: 8, stop: 's9', seconds: 90, done: ['s1', 's2'], tries: { q1: 2 }, answers: [{ item: 'q1', retries: 1, at: 4 }], finished: false });
    expect([join(finish(a, 's3', 9), b).finished, join(b, finish(a, 's3', 9)).done.includes('s3')]).toEqual([true, true]);
  });
});

describe('trophies', () => {
  const badges = (n: number): Badge[] => Array.from({ length: n }, (_, i) => ({ id: `l${i}`, name: `b${i}`, cover: 'c', subject: 'math' }));
  test.each([[0, 0, 3], [2, 0, 1], [3, 1, 4], [6, 1, 1], [7, 2, 5], [12, 3, 5], [47, 10, 5]])('%i badges: %i cups, %i more for the next', (n, cups, more) => {
    const a = album(badges(n));
    expect([a.cups, a.next.size - a.next.got.length]).toEqual([cups, more]);
    expect(a.pages.flatMap(p => p.got).length).toBe(n);
  });
  test('after ten pages the first theme comes back with a number', () => { expect(album(badges(47)).next).toMatchObject({ name: 'Vườn nhà bà 2', nameEn: "Grandma's garden 2", size: 5 }); });
});

describe('the outbox', () => {
  const store = new Map<string, string>(), sent: { path: string; body: { id: string; child: string; done: string[] } }[] = [];
  const listeners = new Map<string, () => void>(); let answer: () => Response | Promise<Response>;
  /** A freshly opened page with this child signed in. */
  const box = async (child: string) => { vi.resetModules(); const b = await import('./outbox.ts'); const stranger = vi.fn(); return { ...b, stranger, close: b.openOutbox(child, stranger) }; };
  const ok = () => Response.json({ ok: true }), refuse = (status: number, error: string) => () => Response.json({ error }, { status }), kept = () => (JSON.parse(store.get('emma-outbox') ?? '[]') as { child: string }[]).map(l => l.child);
  beforeEach(() => {
    store.clear(); sent.length = 0; answer = ok;
    vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); } });
    listeners.clear(); vi.stubGlobal('addEventListener', (on: string, f: () => void) => listeners.set(on, f)); vi.stubGlobal('removeEventListener', (on: string) => listeners.delete(on));
    vi.stubGlobal('fetch', async (path: string, init: RequestInit) => { const r = await answer(); sent.push({ path, body: JSON.parse(String(init.body)) }); return r; });
  });
  test('keeps a round without a network, even after the page was closed, and sends it later', async () => {
    const first = await box('kid'), r = pass(newRound('math'), 's1');
    answer = () => Promise.reject(new Error('no network'));
    first.post('kid', r); await first.flush(); first.close();
    const later = await box('kid');
    expect(later.waiting('kid', 'math')).toEqual(r);
    answer = ok; await later.flush();
    expect(sent).toMatchObject([{ path: `/api/student/rounds/${r.id}`, body: { child: 'kid', done: ['s1'] } }]);
    expect([kept(), later.waiting('kid', 'math')]).toEqual([[], null]);
  });
  test('never sends the round of another child, and keeps it until that child is back', async () => {
    const a = await box('kid-a');
    answer = refuse(500, 'server'); a.post('kid-a', newRound('math')); await a.flush(); a.close(); sent.length = 0;
    answer = ok; await a.flush(); const b = await box('kid-b'); await b.flush();
    expect([sent.length, kept(), b.waiting('kid-b', 'math')]).toEqual([0, ['kid-a'], null]);
  });
  test('a round that changed on its way is sent again with the news', async () => {
    const b = await box('kid'), r = newRound('math'); let release = () => {};
    answer = () => new Promise(done => { release = () => { answer = ok; done(ok()); }; });
    b.post('kid', r); b.post('kid', pass(r, 's1')); release(); await b.flush();
    expect(sent.map(x => x.body.done)).toEqual([[], ['s1']]);
    expect(kept()).toEqual([]);
  });
  test('two open tabs do not lose each other\'s rounds', async () => {
    answer = refuse(500, 'server');
    const one = await box('kid'), two = await box('kid');
    one.post('kid', newRound('math')); two.post('kid', newRound('vietnamese')); one.post('kid', newRound('english'));
    await one.flush(); await two.flush();
    expect(['math', 'vietnamese', 'english'].map(l => !!two.waiting('kid', l))).toEqual([true, true, true]);
  });
  test('the same lesson in two tabs: the older tab does not wipe out what the other one did', async () => {
    answer = refuse(500, 'server');
    const one = await box('kid'), two = await box('kid'), start = pass(newRound('math', 1), 's1', 2);
    one.post('kid', finish(solve(start, 'q1', 3), 's2', 4)); two.post('kid', { ...start, seconds: 9, at: 5 });
    expect(two.waiting('kid', 'math')).toMatchObject({ done: ['s1', 's2'], answers: [{ item: 'q1' }], seconds: 9, finished: true });
    expect(kept()).toEqual(['kid']);
  });
  test('the page is told in which round the server kept the work, unless another child is here by then', async () => {
    const b = await box('kid'), r = newRound('math'), told = vi.fn(), off = b.whenKept(told), kept = { id: 'older', done: ['s1', 's2'] }; answer = () => Response.json({ ok: true, ...kept });
    b.post('kid', r); await b.flush(); expect(told.mock.calls).toMatchObject([[r.id, kept]]);
    answer = refuse(404, 'not-found'); b.post('kid', r); await b.flush(); answer = ok; off(); b.post('kid', r); await b.flush(); expect(told).toHaveBeenCalledTimes(1);
    let release = () => {}; answer = () => new Promise(done => { release = () => { done(ok()); }; }); b.whenKept(told); b.post('kid', r); const c = b.flush(); b.close(); release(); await c; expect(told).toHaveBeenCalledTimes(1);
  });
  test('an answer that is older than a save which has just arrived is asked for again', async () => {
    const b = await box('kid'), asked: string[] = []; let letGo = () => {}, reply = () => {};
    vi.stubGlobal('fetch', (path: string, init: RequestInit) => new Promise<Response>(done => { if (init.method === 'PUT') { letGo = () => { done(ok()); }; return; } asked.push(path); const old = asked.length === 1; if (old) reply = () => { done(Response.json({ news: 'old' })); }; else done(Response.json({ news: 'new' })); }));
    vi.useFakeTimers();
    try {
      b.post('kid', newRound('math')); const got = b.ask<{ news: string }>('/student/lessons/math'); await vi.advanceTimersByTimeAsync(3000); expect(asked.length).toBe(1);
      letGo(); await vi.advanceTimersByTimeAsync(10); reply(); expect(await got).toMatchObject({ news: 'new' }); expect(asked.length).toBe(2);
    } finally { vi.useRealTimers(); }
  });
  test('a device that refuses to store more: what comes after is still sent', async () => {
    const b = await box('kid'), r = newRound('math'); answer = refuse(500, 'server'); b.post('kid', r); await b.flush();
    const setItem = localStorage.setItem; localStorage.setItem = () => { throw new Error('full'); };
    b.post('kid', pass(r, 's1')); await b.flush(); expect(b.waiting('kid', 'math')).toMatchObject({ done: ['s1'] });
    answer = ok; await b.flush(); expect([sent.at(-1)!.body.done, b.waiting('kid', 'math')]).toEqual([['s1'], null]);
    localStorage.setItem = setItem; answer = refuse(500, 'server'); b.post('kid', r); await b.flush(); expect(kept()).toEqual(['kid']);
    store.set('emma-outbox', '[]'); expect(b.waiting('kid', 'math')).toBeNull(); // what other tabs write counts again
  });
  test('another child has signed in, in another tab: the page is told, and the round waits', async () => {
    const b = await box('kid'); answer = refuse(409, 'other-child'); b.post('kid', newRound('math')); await b.flush();
    expect([kept(), b.stranger.mock.calls.length]).toEqual([['kid'], 1]);
  });
  test('a save that never ends is given up, and nobody waits for it', async () => {
    vi.useFakeTimers();
    try {
      const b = await box('kid'); let cut = false, open = false;
      vi.stubGlobal('fetch', (_path: string, init: RequestInit) => new Promise((_ok, no) => { init.signal!.addEventListener('abort', () => { cut = true; no(new Error('late')); }); }));
      b.post('kid', newRound('math')); void b.settle().then(() => { open = true; });
      await vi.advanceTimersByTimeAsync(3000); expect([open, cut]).toEqual([true, false]);
      await vi.advanceTimersByTimeAsync(10_000); expect([cut, kept()]).toEqual([true, ['kid']]);
    } finally { vi.useRealTimers(); }
  });
  test('a late "signed out" for the child before does not sign out the one who is here now', async () => {
    const { call, whenSignedOut } = await import('../api.ts'), out = vi.fn(); whenSignedOut(out);
    let release = () => {}; answer = () => new Promise(done => { release = () => { done(refuse(401, 'signed-out')()); }; });
    const old = call('PUT', '/student/rounds/x', {}), free = release; answer = ok; await call('POST', '/login', {}); free(); await old;
    expect(out).not.toHaveBeenCalled();
    answer = refuse(401, 'signed-out'); await call('PUT', '/student/rounds/x', {}); expect(out).toHaveBeenCalledTimes(1);
    const other = vi.fn(); whenSignedOut(out, other); answer = refuse(403, 'forbidden'); await call('PUT', '/student/rounds/x', {}); expect([out.mock.calls.length, other.mock.calls.length]).toEqual([1, 1]);
  });
  test.each([['server trouble', 500, 'server', 1], ['a finished session', 401, 'signed-out', 1], ['a lesson that was taken away', 404, 'not-found', 0]])('%s: still waiting = %3$s', async (_n, status, error, left) => {
    const b = await box('kid'); answer = refuse(status, error); b.post('kid', newRound('math')); await b.flush();
    expect(kept().length).toBe(left);
  });
  test('sends again when the network is back, or after a while', async () => {
    vi.useFakeTimers();
    try {
      const b = await box('kid'), r = newRound('math'), away = () => Promise.reject(new Error('no network'));
      answer = away; b.post('kid', r); await b.flush(); b.post('kid', pass(r, 's1')); await b.flush();
      expect(kept()).toEqual(['kid']); // one round waits once, in its newest form
      answer = ok; await vi.advanceTimersByTimeAsync(30_000);
      expect([sent.map(x => x.body.done), kept()]).toEqual([[['s1']], []]);
      answer = away; b.post('kid', r); await b.flush(); answer = ok; listeners.get('online')!(); await b.flush();
      expect([sent.length, kept()]).toEqual([2, []]);
      b.close(); expect(listeners.size).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  test('damaged data on the device is ignored', async () => {
    for (const bad of ['[{"child":"a","round":{"id":"1","lesson":"math","done":[],"answers":[]}}]', '{', 'null', '[1,{"child":"a"}]', '[{"child":"a","round":{"id":"1","lesson":"math","answers":[],"tries":{}}}]', '[{"child":"a","round":{"id":"1","lesson":"math","done":[],"tries":{}}}]']) { store.set('emma-outbox', bad); expect((await box('a')).waiting('a', 'math')).toBeNull(); }
  });
});
