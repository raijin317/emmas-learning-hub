/* The voice: only recordings are heard, never the voice of the browser. Every child has an own speed. */
import { expect, type Page } from '@playwright/test';
import { lineId } from '../../apps/web/src/learn/spoken.ts';
import { loadLibrary } from '../../scripts/library/load.ts';
import { linesOf } from '../../scripts/voice/lines.ts';
import { rhymeLesson } from '../helpers/rhymes.ts';
import { SAMPLES } from '../helpers/samples.ts';
import { HOMES } from './accounts.ts';
import { api, fits, heard, lessonOf, parentIn, playStop, pretendVoice, shelfOf, signInAs, test, WAV } from './play.ts';

const last = async (page: Page) => (await heard(page)).at(-1), told = (page: Page, text: string) => expect(page.locator('#toast')).toHaveText(text);
const settings = (page: Page) => page.getByRole('link', { name: 'Cài đặt' }).click();
/** Real recordings of a third of a second. said: which lines were played; browser: what the voice of the browser was asked to read. */
async function record(page: Page, lines: readonly string[], version = 1) {
  const said: string[] = [], browser: string[] = [], rates: number[] = [];
  await page.route('**/voice.json', r => r.fulfill({ json: { ...shelfOf(lines.map(lineId)), version } })); await page.route('**/voice/test/**', r => r.fulfill({ body: WAV, contentType: 'audio/wav' }));
  await page.exposeFunction('played', (src: string, rate: number) => { said.push(lines.find(l => src.includes(`/voice/test/${lineId(l)}.mp3?v=${version}`)) ?? src); rates.push(Math.round(rate * 100) / 100); }); await page.exposeFunction('browserRead', (text: string) => { browser.push(text); });
  await page.addInitScript(() => {
    const w = window as unknown as { played: (src: string, rate: number) => void; browserRead: (text: string) => void }, play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { if (this.src.includes('/voice/')) w.played(this.src, this.defaultPlaybackRate); return play.call(this); };
    if ('speechSynthesis' in window) SpeechSynthesis.prototype.speak = u => { w.browserRead(u.text); };
  });
  return { said, browser, rates };
}

test('a speed is heard by the right child, and by nobody else', async ({ page, browser }) => {
  const { parent, kids } = HOMES[12]!; await pretendVoice(page); await parentIn(page, parent);
  const list = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; await api(page, 'POST', '/parent/assignments', { lessons: ['math-g1-market'], students: list.map(k => k.id) });
  await settings(page); await expect(page.getByRole('button', { name: 'Vừa' })).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByRole('combobox')).toHaveCount(0); // there is one voice for everybody
  await page.getByRole('button', { name: 'Chậm' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'Bà chia mía cho bé.', rate: 0.7 }); await told(page, 'Đã lưu tốc độ đọc của Sen');
  await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.getByRole('button', { name: 'Vừa' })).toHaveAttribute('aria-pressed', 'true'); await page.getByRole('button', { name: 'chìa khóa' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'chìa khóa', rate: 0.9 });
  await expect.poll(async () => ((await api(page, 'GET', '/parent/students')).students as { voice: { rate: number } }[]).map(k => k.voice.rate)).toEqual([0.7, 0.9]);
  for (const [kid, rate] of [[kids[0], 0.7], [kids[1], 0.9]] as const) { const tablet = await (await browser.newContext()).newPage(); await pretendVoice(tablet); await signInAs(tablet, kid); await tablet.waitForTimeout(200); expect(await heard(tablet)).toEqual([]); await tablet.goto('/student/lesson/math-g1-market'); await tablet.locator('.cta').click(); await expect.poll(() => last(tablet)).toMatchObject({ lang: 'vi-VN', rate }); await tablet.close(); }
});
test('only recordings are heard, at the speed of the child; a missing file blocks nothing', async ({ page }) => {
  const lines = ['máy bay', 'ở', 'Bà chia mía cho bé.'], { said, browser, rates } = await record(page, lines, 3); await parentIn(page, HOMES[28]!.parent); await settings(page);
  await expect(page.getByText('Giọng Ngọc Thử.')).toBeVisible(); await expect(page.locator('.sample')).toHaveText(['ở', 'máy bay', 'Bà chia mía cho bé.']);
  await page.getByRole('button', { name: 'máy bay' }).click(); await expect.poll(() => said).toEqual(['máy bay']); await page.getByRole('button', { name: 'ở', exact: true }).click(); await expect.poll(() => said).toEqual(['máy bay', 'ở']);
  await page.getByRole('button', { name: 'Chậm' }).click(); await expect.poll(() => said.at(-1)).toBe('Bà chia mía cho bé.'); expect(rates).toEqual([1, 1, .78]);
  await page.route('**/voice/test/**', r => r.fulfill({ status: 404, body: '' })); await page.getByRole('button', { name: 'máy bay' }).click(); await page.waitForTimeout(300); expect(await page.evaluate(() => document.body.classList.contains('speaking'))).toBe(false);
  await page.unroute('**/voice/test/**'); await page.route('**/voice/test/**', r => r.fulfill({ body: WAV, contentType: 'audio/wav' })); await page.getByRole('button', { name: 'ở', exact: true }).click(); await expect.poll(() => said.at(-1)).toBe('ở'); expect(browser).toEqual([]);
});
test('a whole rhyme lesson is heard in the recorded voice, praise is only written, and the browser never reads', async ({ page }) => {
  const lesson = rhymeLesson(lessonOf('vi-pre-ferry')), library = loadLibrary(SAMPLES), all = linesOf({ ...library, lessons: [...library.lessons, { ...library.lessons[0]!, id: lesson.id, lesson, issues: [] }] }), praise = new Set(all.filter(l => l.praise).map(l => l.text));
  const { said, browser } = await record(page, all.filter(l => !l.praise).map(l => l.text)); await signInAs(page, HOMES[29]!.kids[0]!); const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${lesson.id}`); await expect(page.locator('.bubble')).toHaveText(`Đường này có ${lesson.stops.length} chặng. Mình đi từng chặng nhé!`); await page.waitForTimeout(300); expect(said).toEqual([]); await expect(page.getByRole('note')).toHaveCount(0); // what the guide says on the way is only written
  for (const i of lesson.stops.keys()) await playStop(page, lesson, i, { wrong: true });
  expect(said.length).toBeGreaterThan(15); expect(said.filter(line => line.includes('/voice/') || praise.has(line))).toEqual([]); expect(said).toContain('Con nghe vần, rồi tự đánh vần nhé.'); expect(browser).toEqual([]);
});
test('a lesson that shares only its instructions with a recorded one says so, and can be played', async ({ page }) => {
  const lesson = lessonOf('vi-pre-ferry'), { said, browser } = await record(page, ['Con chạm vào các chỗ sáng để xem trong tranh có gì.', 'Con nghe rồi chọn từ đúng nhé.']); await signInAs(page, HOMES[29]!.kids[1]!); const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.setViewportSize({ width: 375, height: 667 }); await page.goto(`/student/lesson/${lesson.id}`); await expect(page.getByRole('note')).toHaveText('Bài này chưa có đủ giọng đọc. Con nhờ bố mẹ đọc cùng nhé.'); await fits(page, 'silent-road'); await page.screenshot({ path: 'test-results/look/silent-road-375.png' });
  await playStop(page, lesson, 0); await expect(page.locator('.stop.done')).toHaveCount(1); expect(browser).toEqual([]); expect(said.filter(line => line.includes('/voice/'))).toEqual([]);
});
test('a word of one letter is read whole', async ({ page }) => {
  await pretendVoice(page); await parentIn(page, HOMES[29]!.parent); await settings(page);
  for (const [name, said] of [['ở', 'ở'], ['máy bay', 'máy bay']] as const) { await page.getByRole('button', { name, exact: true }).click(); await expect.poll(() => last(page)).toMatchObject({ text: said }); }
});
test('trying speeds quickly keeps the last one', async ({ page }) => {
  await pretendVoice(page); await parentIn(page, HOMES[13]!.parent); await settings(page);
  await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 250)); await r.continue(); });
  for (const name of ['Chậm', 'Nhanh', 'Chậm', 'Vừa', 'Nhanh']) await page.getByRole('button', { name }).click();
  await told(page, 'Đã lưu tốc độ đọc của Sen'); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true'); expect(((await api(page, 'GET', '/parent/students')).students as { voice: { rate: number } }[])[0]!.voice.rate).toBe(1.1);
  await page.unroute('**/voice'); await page.route('**/voice', r => r.abort('internetdisconnected')); await page.getByRole('button', { name: 'Chậm' }).click();
  await expect(page.locator('.voices > [role=alert]')).toContainText('Không kết nối được'); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true');
});
test('choices for two children on a slow network are both kept', async ({ page }) => {
  await pretendVoice(page); await parentIn(page, HOMES[19]!.parent); await settings(page); const rates = async () => ((await api(page, 'GET', '/parent/students')).students as { voice: { rate: number } }[]).map(k => k.voice.rate);
  await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 400)); await r.continue(); });
  await page.getByRole('button', { name: 'Chậm' }).click(); await page.getByRole('button', { name: 'Nhanh' }).click(); await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await page.getByRole('button', { name: 'Chậm' }).click();
  await told(page, 'Đã lưu tốc độ đọc của Cuội'); expect(await rates()).toEqual([1.1, 0.7]); await page.getByRole('button', { name: 'Sen, 6 tuổi' }).click(); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true');
  /* A choice that could not be saved says whose it was, also after looking at the other child. */
  await page.unroute('**/voice'); await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 400)); await r.abort('internetdisconnected'); });
  await page.getByRole('button', { name: 'Vừa' }).click(); await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.locator('.voices > [role=alert]')).toContainText('Chưa lưu được tốc độ đọc của Sen'); expect(await rates()).toEqual([1.1, 0.7]);
});
test('without recordings the parent is told, and a silenced website can be turned on again', async ({ page }) => {
  await pretendVoice(page, 1, []); await parentIn(page, HOMES[13]!.parent); await settings(page); await expect(page.getByText('Website chưa có bản đọc nào.')).toBeVisible(); await expect(page.locator('.sample')).toHaveCount(0);
  await page.unroute('**/voice.json'); await page.route('**/voice.json', r => r.fulfill({ json: shelfOf([lineId('bà')]) })); await page.evaluate(() => localStorage.setItem('emma-muted', '1')); await page.goto('/parent/settings');
  await expect(page.locator('.sample')).toHaveText(['bà']); await page.getByRole('button', { name: 'bà', exact: true }).click(); await page.waitForTimeout(200); expect(await heard(page)).toEqual([]); // only what can be heard is offered
  await page.getByRole('button', { name: 'Bật tiếng' }).click(); await expect(page.getByText('Trang web đang tắt tiếng')).toHaveCount(0); await page.getByRole('button', { name: 'bà', exact: true }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'bà' });
});
for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`the voice settings fit a ${width}px screen`, async ({ page }) => {
    await pretendVoice(page); await page.setViewportSize({ width, height }); await parentIn(page, HOMES[14]!.parent); await settings(page); await expect(page.getByRole('button', { name: 'Chậm' })).toBeVisible();
    await fits(page, 'voices'); await page.screenshot({ path: `test-results/look/voices-${width}.png`, fullPage: true });
  });
}
