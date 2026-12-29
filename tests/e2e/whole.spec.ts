/* The whole way of new lessons, while the site is running and without touching any code:
   files in the library, library:sync, the parent's library, the child, the report, and the same lesson written again later. */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import type { Lesson } from '#content';
import { WHOLE, WHOLE_HOME } from './accounts.ts';
import { api, parentIn, playStop, pretendVoice, signInAs, test } from './play.ts';

const SITE = `http://localhost:${WHOLE.port}`;
test.use({ baseURL: SITE });

let site: ChildProcess;
test.beforeAll(async () => {
  test.setTimeout(90_000);
  site = spawn(process.execPath, ['tests/e2e/whole-server.ts'], { stdio: ['ignore', 'ignore', 'inherit'] });
  await expect.poll(async () => (site.exitCode === null ? await fetch(`${SITE}/api/health`).then(r => r.ok, () => false) : 'stopped'), { timeout: 80_000 }).toBe(true);
});
test.afterAll(() => { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(site.pid), '/t', '/f'], { stdio: 'ignore' }); else site.kill(); });

const read = (path: string) => readFileSync(`${WHOLE.library}/${path}`, 'utf8');
const write = (path: string, data: object | string) => { const file = `${WHOLE.library}/${path}`; mkdirSync(file.slice(0, file.lastIndexOf('/')), { recursive: true }); writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data, null, 2)); };
/** The command a person types, with the library of this test. */
function sync() {
  const r = spawnSync(process.execPath, ['scripts/library.ts', 'sync', WHOLE.library], { encoding: 'utf8', env: { ...process.env, LOCAL_STATE: WHOLE.state } });
  return { code: r.status, said: r.stdout + r.stderr };
}
/** A lesson like one of the samples, as the skill would leave it. */
const lessonLike = (path: string, changes: Partial<Lesson>, skill?: string): Lesson => {
  const l = JSON.parse(skill ? read(path).replace(/"skill": "[^"]+"/g, `"skill": "${skill}"`) : read(path)) as Lesson;
  return { ...l, ...skill && { skillTags: [skill] }, setId: 'tet-is-coming', status: 'draft', ...changes };
};
const status = (path: string) => (JSON.parse(read(path)) as Lesson).status;
const titles = (page: Page) => page.locator('.lib h2');
const give = async (page: Page, title: string) => {
  await page.getByRole('button', { name: `Thêm ${title} cho...` }).click(); const box = page.getByRole('dialog');
  await box.getByLabel('Sen, 6 tuổi').check(); await box.getByRole('button', { name: 'Thêm' }).click(); await expect(page.locator('#toast')).toHaveText(`Đã thêm "${title}" cho Sen`);
};

test('from files to the report, and written again afterwards', async ({ page, browser }) => {
  test.setTimeout(180_000);
  const TEN = 'math/grade-1/math-g1-ten/lesson.json', NEW = 'math/grade-1/math-g1-tet/lesson.json', POND = 'science/grade-1/sci-g1-pond/lesson.json', BAD = 'math/grade-1/math-g1-unsure/lesson.json';
  const tablet = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage(), tabs = tablet.locator('.tabs button');
  await parentIn(page, WHOLE_HOME.parent); await page.getByRole('link', { name: 'Thư viện' }).click(); await expect(page.locator('.list-head')).toHaveText('4 bài');
  await pretendVoice(tablet, .2); await signInAs(tablet, WHOLE_HOME.kids[0]); await expect(tabs).toHaveCount(0);

  await test.step('a new set with two good lessons, one of them in a new subject, and one that is not sure of itself', async () => {
    write('_sets/tet-is-coming.json', { id: 'tet-is-coming', name: 'Sắp đến Tết', createdAt: '2026-12-29', source: { type: 'file', files: ['phieu.docx'] } });
    write(NEW, lessonLike(TEN, { id: 'math-g1-tet', order: 21, title: 'Đếm cá ngày Tết' }));
    const english = JSON.parse(read('english/subject.json')) as object;
    write('science/subject.json', { ...english, id: 'science', names: { vi: 'Khoa học', en: 'Science' }, order: 4, uiLanguage: 'vi', speechLanguage: 'vi-VN', color: 'grape', icon: 'frog', skills: [{ id: 'sci-animals', label: { vi: 'Con vật quanh em', en: 'Animals around us' } }] });
    cpSync(`${WHOLE.library}/math/grade-1/program.json`, `${WHOLE.library}/science/grade-1/program.json`, { recursive: true });
    write(POND, lessonLike(TEN, { id: 'sci-g1-pond', subject: 'science', order: 1, title: 'Ao cá nhà em' }, 'sci-animals'));
    write(BAD, lessonLike(TEN, { id: 'math-g1-unsure', order: 22, title: 'Bài chưa chắc', description: 'Bài này [cần kiểm tra] lại.' }));

    const { code, said } = sync();
    expect(said).toContain('Đạt 6 bài, chưa đạt 1 bài.'); expect(said).toMatch(/✗ math-g1-unsure[^\n]*\n[^\n]*cần kiểm tra/); expect(said).toContain('Thêm: math-g1-tet'); expect(said).toContain('Thêm: sci-g1-pond'); expect(said).not.toContain('Thêm: math-g1-unsure');
    expect(code).toBe(1); expect([NEW, POND, BAD].map(status)).toEqual(['published', 'published', 'draft']);
  });

  await test.step('the parent sees both at once, the draft nowhere, and the child nothing yet', async () => {
    await page.reload(); await expect(page.locator('.list-head')).toHaveText('6 bài');
    await expect(titles(page).filter({ hasText: 'Bài chưa chắc' })).toHaveCount(0);
    await page.getByLabel('Bộ bài học').selectOption({ label: 'Sắp đến Tết (29/12/2026)' }); await expect(titles(page)).toHaveText(['Đếm cá ngày Tết', 'Ao cá nhà em']);
    await page.getByRole('button', { name: 'Khoa học' }).click(); await expect(titles(page)).toHaveText(['Ao cá nhà em']); await page.reload(); await expect(page.locator('.list-head')).toHaveText('6 bài');
    await tablet.reload(); await expect(tablet.getByRole('button', { name: 'Thoát' })).toBeVisible(); await expect(tabs).toHaveCount(0);
  });

  await test.step('a tab appears when the first lesson of its subject is given', async () => {
    await give(page, 'Đếm cá ngày Tết'); await tablet.reload(); await expect(tabs).toHaveText(['Toán']);
    await give(page, 'Ao cá nhà em'); await tablet.reload(); await expect(tabs).toHaveText(['Toán', 'Khoa học']);
    await expect(tablet.locator('.isle .land')).toHaveCount(1); await expect(tablet.locator('.isle .name')).toContainText('Đếm cá ngày Tết');
    await tabs.nth(1).click(); await expect(tablet.locator('.isle .land')).toHaveCount(1); await expect(tablet.locator('.isle .name')).toContainText('Ao cá nhà em');
  });

  await test.step('the child studies the lesson of the new subject to its badge, and the parent reads about it', async () => {
    await tablet.locator('.isle .land').click(); const lesson = JSON.parse(read(POND)) as Lesson;
    for (const i of lesson.stops.keys()) await playStop(tablet, lesson, i);
    await expect(tablet).toHaveURL(/\/student$/);
    await expect.poll(async () => { const { reports } = await api(page, 'GET', '/parent/reports') as { reports: Record<string, { badges: object[] }> }; return Object.values(reports).map(r => r.badges.length).sort(); }).toEqual([0, 1]);
    await page.goto('/parent'); await page.getByRole('article', { name: 'Sen' }).getByRole('button', { name: 'Xem chi tiết' }).click();
    await expect(page.locator('.log li')).toHaveCount(1); await expect(page.locator('.log li')).toContainText('Ao cá nhà em'); await expect(page.locator('.garden')).toContainText('Con vật quanh em');
  });

  await test.step('the lesson is written again: the result and the words of the parent stay', async () => {
    const mine = 'Ao cá của ông'; expect(await api(page, 'PUT', '/parent/lessons/sci-g1-pond/edit', { version: 1, seen: null, changes: { 'title#text': mine }, hidden: [] })).toEqual({ ok: true, edited: true });
    const again = (changes: Partial<Lesson>) => { write(POND, { ...JSON.parse(read(POND)) as Lesson, ...changes }); const { said } = sync(); expect(said).toContain('Sửa: sci-g1-pond'); expect(said).toContain('1 bài thay đổi, 5 bài giữ nguyên'); };
    again({ description: 'Lời giới thiệu mới.' });
    await page.getByRole('link', { name: 'Thư viện' }).click(); await page.reload();
    const row = page.locator('.lib > li', { hasText: mine }); await expect(row).toContainText('Lời giới thiệu mới.'); await expect(row.locator('.kidchip')).toHaveText(['Sen']); await expect(row).toContainText('Bài gốc có bản mới');
    await tablet.reload(); await tabs.nth(1).click(); await expect(tablet.locator('.isle .name')).toContainText(mine); await expect(tablet.getByRole('link', { name: /3 sao/ })).toBeVisible();

    again({ title: 'Ao cá mùa xuân' }); // now both changed the same words, so the parent is asked
    await page.goto('/parent/edit/sci-g1-pond'); const question = page.getByRole('region', { name: 'Bài gốc có bản mới' }); await expect(question).toContainText('Có chỗ cả bạn và bản mới cùng sửa');
    await question.getByRole('button', { name: /giữ/i }).click(); await expect(question).toHaveCount(0); await tablet.reload(); await tabs.nth(1).click(); await expect(tablet.locator('.isle .name')).toContainText(mine);
    await page.goto('/parent'); await page.getByRole('article', { name: 'Sen' }).getByRole('button', { name: 'Xem chi tiết' }).click(); await expect(page.locator('.log li')).toHaveCount(1); await expect(page.locator('.log li')).toContainText(mine);
  });
});
