/* The sample lessons, copied to a throwaway folder, checked and brought into a throwaway database. */
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { createFamily, createParent, createStudent } from '../apps/api/src/accounts.ts';
import { deliver, wrap } from '../apps/api/src/deliver.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { syncLocal } from '../scripts/library/report.ts';
import { applySync, parcelOf, planSync } from '../scripts/library/sync.ts';
import { SAMPLES } from './helpers/samples.ts';
import { SECRET, startServer } from './helpers/server.ts';

const ALL = loadLibrary(SAMPLES).lessons.length, MATH = 'math/grade-1/math-g1-market', VIET = 'vietnamese/pre-primary/vi-pre-ferry';
let root: string, s: Awaited<ReturnType<typeof startServer>>;
beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'emma-library-')); cpSync(SAMPLES, root, { recursive: true }); });
afterEach(() => { rmSync(root, { recursive: true, force: true }); });

const edit = (path: string, change: (text: string) => string) => writeFileSync(join(root, path), change(readFileSync(join(root, path), 'utf8')));
const issues = (id: string) => loadLibrary(root).lessons.filter(l => l.id === id).flatMap(l => l.issues.map(i => i.message)).join('\n');
const sync = async (now?: number) => { const plan = await planSync(s.db, loadLibrary(root), now); await applySync(s.db, plan); return plan; };
interface Row { id: string; version: number; status: string; title: string; first_published_at: number; updated_at: number; content_json: string; program_id: string }
const row = (id: string) => s.db.prepare('SELECT * FROM lessons WHERE id = ?1').bind(id).first<Row>();

describe('checking the folders', () => {
  test('the library in this project is clean', () => {
    const l = loadLibrary(), files = readdirSync('library', { recursive: true, encoding: 'utf8' }).filter(f => basename(f) === 'lesson.json' && !f.startsWith('_'));
    expect(l.problems).toEqual([]); expect(l.lessons.flatMap(x => x.issues)).toEqual([]);
    expect(l.subjects.length).toBeGreaterThanOrEqual(3); expect(l.lessons).toHaveLength(files.length); // every lesson is looked at; there may be none yet
  });
  test('a sentence that is put together ends with a mark, and pieces that go inside a sentence have none', () => {
    const pieces = (type: string) => loadLibrary().lessons.flatMap(l => l.lesson!.stops.flatMap(s => s.activities.flatMap(a => (a.type === type && 'items' in a ? (a.items as { pieces: string[] }[]).map(q => [l.id, q.pieces] as const) : []))));
    expect(pieces('order').filter(([, p]) => !/[.!?]$/.test(p.at(-1)!) || p.slice(0, -1).some(x => /[.!?]$/.test(x)))).toEqual([]); expect(pieces('drag-drop').filter(([, p]) => p.some(x => /[.!?]$/.test(x)))).toEqual([]);
  });
  test('a lesson id in two folders is refused in both', () => {
    cpSync(join(root, MATH), join(root, 'english/grade-1/math-g1-market'), { recursive: true });
    const twins = loadLibrary(root).lessons.filter(l => l.id === 'math-g1-market');
    expect(twins).toHaveLength(2);
    for (const t of twins) expect(t.issues.map(i => i.message).join()).toMatch(/đang dùng ở cả/);
  });
  test('the folder must match the id, the program and the subject', () => {
    renameSync(join(root, VIET), join(root, 'vietnamese/grade-1/vi-g1-other'));
    expect(issues('vi-g1-other')).toMatch(/phải giống tên thư mục[\s\S]*chương trình "pre-primary" nhưng nằm trong thư mục "grade-1"/);
    renameSync(join(root, MATH), join(root, 'english/grade-1/math-g1-market'));
    expect(issues('math-g1-market')).toMatch(/Bài ghi môn "math" nhưng nằm trong thư mục "english"/);
  });
  test('a lesson file without a lesson in it is reported, not a crash', () => {
    for (const text of ['null', '0', 'false', '""', '[]', '{}', '']) {
      edit(`${MATH}/lesson.json`, () => text);
      expect(issues('math-g1-market'), text).not.toBe('');
    }
    rmSync(join(root, MATH, 'lesson.json'));
    expect(issues('math-g1-market')).toMatch(/Chưa có file này/);
  });
  test('two subjects cannot use the same skill', () => {
    edit('english/subject.json', t => t.replace('"en-vocab"', '"math-add"'));
    expect(loadLibrary(root).problems.flatMap(p => p.issues.map(i => i.message)).join()).toMatch(/Kỹ năng "math-add" đã khai báo ở môn english/);
  });
  test('a subject, program or set must be named like its folder or file', () => {
    renameSync(join(root, '_sets/by-the-lake.json'), join(root, '_sets/lake.json'));
    expect(loadLibrary(root).problems.map(p => p.issues[0]!.message)).toEqual([expect.stringMatching(/"by-the-lake" phải giống .*"lake"/)]);
  });
  test('a missing set, a reused number and broken JSON are reported', () => {
    edit(`${VIET}/lesson.json`, t => t.replace('by-the-lake', 'no-set'));
    cpSync(join(root, MATH), join(root, 'math/grade-1/math-g1-second'), { recursive: true });
    edit('math/grade-1/math-g1-second/lesson.json', t => t.replace('"id": "math-g1-market"', '"id": "math-g1-second"'));
    edit('english/grade-1/en-g1-farm/lesson.json', t => t.slice(0, -5));
    expect(issues('vi-pre-ferry')).toMatch(/Chưa có bộ bài "no-set"/);
    expect(issues('math-g1-second')).toMatch(/Số thứ tự 2 đã dùng cho bài "math-g1-market"/);
    expect(issues('en-g1-farm')).toMatch(/sai cú pháp JSON/);
  });
  test('a broken subject stops its own lessons only', () => {
    edit('math/subject.json', t => t.replace('"sky"', '"pink"'));
    const l = loadLibrary(root);
    expect(l.problems.map(p => p.file)).toEqual([join(root, 'math/subject.json')]);
    expect(l.lessons.filter(x => x.issues.length).map(x => x.id)).toEqual(l.lessons.map(x => x.id).filter(id => id.startsWith('math-')));
  });
  test('words of an earlier lesson are known later, but only when that lesson passes', () => {
    const first = 'vietnamese/pre-primary/vi-pre-first', words = ['và', 'đi', 'có', 'mẹ', 'bố'];
    cpSync(join(root, VIET), join(root, first), { recursive: true });
    edit(`${first}/lesson.json`, t => {
      const l = JSON.parse(t);
      l.id = 'vi-pre-first'; l.order = 1; l.skillTags = ['vi-word']; delete l.newWords; l.stops.splice(3, 4);
      l.stops[1].activities[0].words = words.map(text => ({ text, image: 'fish' }));
      return JSON.stringify(l);
    });
    expect(issues('vi-pre-first')).toBe('');
    expect(issues('vi-pre-ferry')).toMatch(/"và" đã học rồi/);
    edit(`${VIET}/lesson.json`, t => { const l = JSON.parse(t); delete l.newWords; return JSON.stringify(l); });
    expect(issues('vi-pre-ferry')).toBe('');
    const twin = join(root, 'vietnamese/zz-other/vi-pre-first');
    cpSync(join(root, first), twin, { recursive: true });
    expect(issues('vi-pre-ferry')).toMatch(/từ bé chưa học: và, đi/);
    rmSync(join(root, 'vietnamese/zz-other'), { recursive: true });
    expect(issues('vi-pre-ferry')).toBe('');
    edit(`${first}/lesson.json`, t => t.replace('"durationMinutes":9', '"durationMinutes":99'));
    expect(issues('vi-pre-ferry')).toMatch(/từ bé chưa học: và, đi/);
  });
  test('a recording that is too heavy is refused', () => {
    mkdirSync(join(root, VIET, 'audio')); writeFileSync(join(root, VIET, 'audio/co.mp3'), Buffer.alloc(501 * 1024));
    expect(issues('vi-pre-ferry')).toMatch(/File nặng 501 KB, tối đa 500 KB/);
  });
});

describe('bringing lessons into the database', () => {
  beforeAll(async () => { s = await startServer(); });
  afterAll(() => s.stop());
  /* Children before parents, so every test starts with an empty database. */
  const TABLES = ['answers', 'study_sessions', 'badges', 'lesson_edits', 'assignments', 'assets', 'lessons', 'lesson_sets', 'programs', 'subjects', 'sessions', 'login_attempts', 'students', 'parents', 'families'];
  beforeEach(async () => { await s.db.batch(TABLES.map(t => s.db.prepare(`DELETE FROM ${t}`))); });

  /* What npm run build packs and the server unpacks after a deploy. */
  describe('lessons that travel with a deploy', () => {
    const deploy = (at: number) => deliver(s.db, wrap(parcelOf(loadLibrary(root)), at));
    const everything = async () => Promise.all(['subjects', 'programs', 'lesson_sets', 'lessons', 'assets'].map(async t => (await s.db.prepare(`SELECT * FROM ${t} ORDER BY 1, 2`).all()).results));
    test('they arrive exactly like with library:sync, recordings too', async () => {
      mkdirSync(join(root, VIET, 'audio')); writeFileSync(join(root, VIET, 'audio/co.mp3'), Buffer.from([1, 2, 3, 255]));
      edit(`${VIET}/lesson.json`, t => t.replace('{ "text": "cò", "image": "stork" }', '{ "text": "cò", "image": "stork", "audio": "co.mp3" }'));
      expect((await deploy(1000)).map(c => c.kind)).toEqual(Array(ALL).fill('added'));
      const online = await everything();
      expect(online.map(t => t.length)).toEqual([3, 4, 2, ALL, 1]);
      await s.db.batch(TABLES.map(t => s.db.prepare(`DELETE FROM ${t}`))); await sync(1000);
      expect(await everything()).toEqual(online);
    });
    test('the next deploy brings only what changed, and takes off what is gone from the library', async () => {
      await deploy(1000);
      expect(await deploy(2000)).toEqual([]);
      edit(`${MATH}/lesson.json`, t => t.replace(/"title": "Phiên chợ của bà"/, '"title": "Chợ quê"')); edit('math/subject.json', t => t.replace('"sky"', '"grape"')); rmSync(join(root, VIET), { recursive: true });
      expect((await deploy(3000)).map(c => `${c.kind} ${c.id}`)).toEqual(['updated math-g1-market', 'withdrawn vi-pre-ferry']);
      expect(await row('math-g1-market')).toMatchObject({ version: 2, title: 'Chợ quê', first_published_at: 1000, updated_at: 3000 });
      expect(JSON.stringify(await s.db.prepare(`SELECT config_json FROM subjects WHERE id = 'math'`).first())).toContain('grape');
    });
    test('a lesson with a problem keeps its last good version online', async () => {
      await deploy(1000);
      edit(`${MATH}/lesson.json`, t => t.slice(0, -5));
      expect(await deploy(2000)).toEqual([]); expect(await row('math-g1-market')).toMatchObject({ status: 'published', version: 1 });
    });
    test('a server of an older deploy that is still running changes nothing', async () => {
      const old = wrap(parcelOf(loadLibrary(root)), 1000);
      edit(`${MATH}/lesson.json`, t => t.replace(/"title": "Phiên chợ của bà"/, '"title": "Chợ quê"')); await deploy(2000);
      expect(await deliver(s.db, old)).toEqual([]); expect((await row('math-g1-market'))!.title).toBe('Chợ quê');
    });
  });
  test('first time: subjects, programs, sets and lessons arrive; second time: nothing changes', async () => {
    const first = await sync(1000);
    expect(first.changes.map(c => c.kind)).toEqual(Array(ALL).fill('added'));
    expect(await s.db.prepare('SELECT (SELECT count(*) FROM subjects) AS subjects, (SELECT count(*) FROM programs) AS programs, (SELECT count(*) FROM lesson_sets) AS sets').first()).toEqual({ subjects: 3, programs: 4, sets: 2 });
    const before = await row('math-g1-market');
    expect(before).toMatchObject({ version: 1, status: 'published', title: 'Phiên chợ của bà', first_published_at: 1000 });
    const second = await sync(2000);
    expect(second).toMatchObject({ changes: [], same: ALL });
    expect(await row('math-g1-market')).toEqual(before);
  });
  test('neither the status word nor the order of fields counts as a change', async () => {
    await sync();
    edit(`${MATH}/lesson.json`, t => { const l = JSON.parse(t); l.status = l.status === 'draft' ? 'published' : 'draft'; return JSON.stringify(Object.fromEntries(Object.entries(l).reverse())); });
    expect((await sync()).same).toBe(ALL);
  });

  /** A child of family "a" has studied the maths lesson, and a parent has edited it. */
  async function study() {
    const familyId = await createFamily(s.db, 'Nhà a'), parent = await createParent(s.db, SECRET, { familyId, username: 'me-a', displayName: 'Mẹ', password: 'matkhau1' });
    const kid = await createStudent(s.db, SECRET, { familyId, username: 'be-a', name: 'Bé', age: 6, avatar: 'turtle', password: '4821' }), id = 'math-g1-market';
    await s.db.batch([
      s.db.prepare('INSERT INTO assignments VALUES (?1, ?2, ?3, 1)').bind(kid, id, parent),
      s.db.prepare(`INSERT INTO lesson_edits VALUES (?1, ?2, 1, '{"changes":{"title#text":"Chợ"},"base":{"title#text":"Phiên chợ của bà"},"hidden":[]}', NULL, 1)`).bind(familyId, id),
      s.db.prepare(`INSERT INTO study_sessions VALUES ('x', ?1, ?2, 1, 's3', '{}', 60, 1, 2, 3)`).bind(kid, id),
      s.db.prepare(`INSERT INTO answers VALUES ('x', 'add-1', 'math-add', 'practice', 1, 0, 0, 1)`),
      s.db.prepare('INSERT INTO badges VALUES (?1, ?2, 2)').bind(kid, id),
    ]);
    const lessons = async () => (await s.call('GET', '/student/home', { cookie: await s.signIn('student', 'be-a', '4821') })).data.lessons as { id: string }[];
    return { lessons };
  }
  const kept = async () => Promise.all(['assignments', 'lesson_edits', 'study_sessions', 'answers', 'badges'].map(async t => (await s.db.prepare(`SELECT * FROM ${t}`).all()).results));

  test('a changed lesson gets a new version and every result stays', async () => {
    await sync(1000);
    const { lessons } = await study(), before = await kept();
    edit(`${MATH}/lesson.json`, t => t.replace('"title": "Phiên chợ của bà"', '"title": "Chợ quê"'));
    expect((await sync(2000)).changes).toEqual([{ id: 'math-g1-market', title: 'Chợ quê', kind: 'updated' }]);
    expect(await row('math-g1-market')).toMatchObject({ version: 2, title: 'Chợ quê', first_published_at: 1000, updated_at: 2000 });
    expect(await kept()).toEqual(before);
    expect(before.map(t => t.length)).toEqual([1, 1, 1, 1, 1]);
    expect(await lessons()).toMatchObject([{ id: 'math-g1-market', title: 'Chợ quê' }]);
  });
  test('a removed lesson is withdrawn, not deleted, and can come back', async () => {
    await sync(1000);
    const { lessons } = await study(), before = await kept();
    renameSync(join(root, MATH), join(root, 'away'));
    renameSync(join(root, 'away'), join(root, '_away'));
    expect((await sync(2000)).changes.map(c => [c.id, c.kind])).toEqual([['math-g1-market', 'withdrawn']]);
    expect(await lessons()).toEqual([]);
    expect(await kept()).toEqual(before);
    expect((await sync(3000)).changes).toEqual([]);
    renameSync(join(root, '_away'), join(root, MATH));
    expect((await sync(4000)).changes.map(c => c.kind)).toEqual(['restored']);
    expect(await row('math-g1-market')).toMatchObject({ version: 1, status: 'published', first_published_at: 1000 });
    expect(await lessons()).toHaveLength(1);
  });
  test('a lesson that breaks later keeps its last good version on the website', async () => {
    await sync(1000);
    const before = await row('math-g1-market');
    for (const damage of [(t: string) => t.replace('"answer": "b"', '"answer": "z"'), (t: string) => t.slice(0, 200)]) {
      edit(`${MATH}/lesson.json`, damage);
      expect(await sync(2000)).toMatchObject({ changes: [], kept: ['math-g1-market'] });
      expect(await row('math-g1-market')).toEqual(before);
    }
  });
  test('a folder renamed by mistake does not take the lesson away', async () => {
    await sync(1000);
    renameSync(join(root, MATH), join(root, 'math/grade-1/math-g1-markets'));
    expect(await sync(2000)).toMatchObject({ changes: [], kept: ['math-g1-market'] });
    expect((await row('math-g1-market'))?.status).toBe('published');
    edit('math/grade-1/math-g1-markets/lesson.json', t => t.slice(0, 300));
    expect(await sync(3000)).toMatchObject({ changes: [], kept: ['math-g1-market'] });
  });
  test.each(['math/math-g1-market', 'english/grade-1/en-g1-farm/math-g1-market', 'math-g1-market'])('a lesson dragged to %s by mistake is reported and stays on the website', async place => {
    await sync(1000);
    renameSync(join(root, MATH), join(root, place));
    expect(issues('math-g1-market')).toMatch(/Bài nằm sai chỗ/);
    expect(await sync(2000)).toMatchObject({ changes: [], kept: ['math-g1-market'] });
  });
  test('a copy left in the wrong place does not hide the good lesson', async () => {
    await sync(1000);
    cpSync(join(root, MATH), join(root, 'math/copy'), { recursive: true });
    expect(await sync(2000)).toMatchObject({ changes: [], same: ALL, kept: [] });
  });
  test('new settings of a subject, program or set arrive too', async () => {
    await sync();
    edit('math/subject.json', t => t.replace('"Toán"', '"Toán vui"'));
    edit('math/grade-1/program.json', t => t.replace('"maxMinutes": 15', '"maxMinutes": 20'));
    edit('_sets/village-market.json', t => t.replace('Phiên chợ quê', 'Chợ quê'));
    expect((await sync()).changes).toEqual([]);
    expect(await s.db.prepare(`SELECT (SELECT config_json FROM subjects WHERE id = 'math') AS subject, (SELECT config_json FROM programs WHERE subject_id = 'math') AS program, (SELECT name FROM lesson_sets WHERE id = 'village-market') AS name`).first())
      .toEqual({ subject: expect.stringContaining('Toán vui'), program: expect.stringContaining('"maxMinutes":20'), name: 'Chợ quê' });
  });
  test('an empty library never withdraws everything', async () => {
    await sync();
    for (const f of ['math', 'vietnamese', 'english']) rmSync(join(root, f), { recursive: true });
    await expect(sync()).rejects.toThrow(/Không có bài nào đạt/);
    expect((await row('math-g1-market'))?.status).toBe('published');
  });
  test('the last lesson is gone: they are taken off only when that is asked for, and come back with the files', async () => {
    await sync();
    for (const f of ['math', 'vietnamese', 'english']) for (const p of readdirSync(join(root, f), { recursive: true, encoding: 'utf8' }).filter(x => basename(x) === 'lesson.json')) rmSync(join(root, f, dirname(p)), { recursive: true });
    await expect(sync()).rejects.toThrow(/library:sync -- --empty/); expect((await row('math-g1-market'))?.status).toBe('published');
    const plan = await planSync(s.db, loadLibrary(root), undefined, { empty: true }); await applySync(s.db, plan);
    expect(plan.changes.map(c => c.kind)).toEqual(Array(ALL).fill('withdrawn')); expect((await row('math-g1-market'))?.status).toBe('withdrawn');
    expect((await sync()).changes).toEqual([]); // nothing is left to take off, so the site can be started as usual
    cpSync(SAMPLES, root, { recursive: true }); expect((await sync()).changes.map(c => c.kind)).toEqual(Array(ALL).fill('restored'));
  });
  test('a library with only broken lessons takes nothing off, whatever is asked for', async () => {
    await sync();
    for (const f of ['math', 'vietnamese', 'english']) for (const p of readdirSync(join(root, f), { recursive: true, encoding: 'utf8' }).filter(x => basename(x) === 'lesson.json')) writeFileSync(join(root, f, p), '{');
    await expect(planSync(s.db, loadLibrary(root), undefined, { empty: true })).rejects.toThrow(/Không có bài nào đạt/); expect((await row('math-g1-market'))?.status).toBe('published');
  });
  test('either everything is written or nothing is', async () => {
    const plan = await planSync(s.db, loadLibrary(root));
    plan.statements.push(s.db.prepare('INSERT INTO families VALUES (NULL, NULL, NULL)'));
    await expect(applySync(s.db, plan)).rejects.toThrow();
    expect(await row('math-g1-market')).toBeNull();
  });
  test('recordings travel with the lesson and are named by their content', async () => {
    mkdirSync(join(root, VIET, 'audio')); writeFileSync(join(root, VIET, 'audio/co.mp3'), Buffer.from([1, 2, 3, 255]));
    edit(`${VIET}/lesson.json`, t => t.replace('{ "text": "cò", "image": "stork" }', '{ "text": "cò", "image": "stork", "audio": "co.mp3" }'));
    await sync();
    const asset = await s.db.prepare('SELECT hash, mime, hex(bytes) AS bytes FROM assets').first<{ hash: string; mime: string; bytes: string }>();
    expect(asset).toMatchObject({ mime: 'audio/mpeg', bytes: '010203FF' });
    expect((await row('vi-pre-ferry'))!.content_json).toContain(`"audio":"${asset!.hash}"`);
    writeFileSync(join(root, VIET, 'audio/co.mp3'), Buffer.from([9]));
    expect((await sync()).changes.map(c => [c.id, c.kind])).toEqual([['vi-pre-ferry', 'updated']]);
  });
  test('the sync command writes published or draft in the file and touches nothing else', async () => {
    const quiet = vi.spyOn(console, 'log').mockImplementation(() => {});
    edit(`${MATH}/lesson.json`, t => t.replace('"status": "published"', '"status": "draft"'));
    edit(`${VIET}/lesson.json`, t => t.replace('"status": "draft"', '"status": "published"').replace('"durationMinutes": 9', '"durationMinutes": 99'));
    const text = (path: string) => readFileSync(join(root, path, 'lesson.json'), 'utf8'), math = text(MATH), viet = text(VIET);
    await syncLocal(s.db, root);
    quiet.mockRestore();
    expect(text(MATH)).toBe(math.replace('"status": "draft"', '"status": "published"'));
    expect(text(VIET)).toBe(viet.replace('"status": "published"', '"status": "draft"'));
    expect(await row('vi-pre-ferry')).toBeNull();
  });
});
