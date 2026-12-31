/* Every child has an own voice and speed. */
import { expect, type Page } from '@playwright/test';
import { lineId } from '../../apps/web/src/learn/spoken.ts';
import { loadLibrary } from '../../scripts/library/load.ts';
import { linesOf } from '../../scripts/voice/lines.ts';
import { rhymeLesson } from '../helpers/rhymes.ts';
import { SAMPLES } from '../helpers/samples.ts';
import { HOMES } from './accounts.ts';
import { api, fits, heard, lessonOf, parentIn, playStop, pretendVoice, signInAs, test } from './play.ts';

const NAMES = { 'vi-VN': ['Microsoft HoaiMy Online (Natural) - Vietnamese (Vietnam)', 'Microsoft NamMinh Online (Natural) - Vietnamese (Vietnam)'], 'en-US': ['Jenny', 'Guy'] }, NAMMINH = NAMES['vi-VN'][1]!;
const last = async (page: Page) => (await heard(page)).at(-1), told = (page: Page, text: string) => expect(page.locator('#toast')).toHaveText(text);
const settings = (page: Page) => page.getByRole('link', { name: 'Cài đặt' }).click();

test('voice and speed are heard by the right child, and by nobody else', async ({ page, browser }) => {
  const { parent, kids } = HOMES[12]!; await pretendVoice(page, 1, undefined, NAMES); await parentIn(page, parent);
  const list = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; await api(page, 'POST', '/parent/assignments', { lessons: ['math-g1-market', 'en-g1-farm'], students: list.map(k => k.id) });
  await settings(page); await expect(page.getByRole('button', { name: 'Vừa' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Chậm' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'Bà và bé đi đò.', rate: 0.7, voice: NAMES['vi-VN'][0] }); await told(page, 'Đã lưu giọng đọc của Sen');
  await page.getByLabel('Giọng Tiếng Việt').selectOption({ label: 'NamMinh, giọng tự nhiên' }); await expect.poll(() => last(page)).toMatchObject({ voice: NAMMINH, rate: 0.7 });
  await page.getByLabel('Giọng Tiếng Anh').selectOption('Guy'); await expect.poll(() => last(page)).toMatchObject({ text: 'The hen is in the yard.', voice: 'Guy', lang: 'en-US' });
  await page.getByRole('button', { name: 'con chuồn chuồn' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'con chuồn chuồn', voice: NAMMINH });
  await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.getByRole('button', { name: 'Vừa' })).toHaveAttribute('aria-pressed', 'true'); await expect(page.getByLabel('Giọng Tiếng Việt')).toHaveValue('');
  await expect.poll(async () => ((await api(page, 'GET', '/parent/students')).students as { voice: object }[]).map(k => k.voice)).toEqual([{ rate: 0.7, voices: { windows: { 'vi-VN': NAMMINH, 'en-US': 'Guy' } } }, { rate: 0.9, voices: {} }]);

  for (const [kid, voice, rate, english] of [[kids[0], NAMMINH, 0.7, 'Guy'], [kids[1], NAMES['vi-VN'][0], 0.9, 'Jenny']] as const) {
    const tablet = await (await browser.newContext()).newPage(); await pretendVoice(tablet, 1, undefined, NAMES); await signInAs(tablet, kid);
    await expect.poll(() => last(tablet)).toMatchObject({ lang: 'vi-VN', voice, rate }); await tablet.getByRole('button', { name: 'Tiếng Anh' }).click(); await expect.poll(() => last(tablet)).toMatchObject({ lang: 'en-US', voice: english, rate }); await tablet.close();
  }
  /* The same child on a device without that voice still hears something. */
  const other = await (await browser.newContext()).newPage(); await pretendVoice(other, 1, ['vi-VN'], { 'vi-VN': ['An'] }); await signInAs(other, kids[0]); await expect.poll(() => last(other)).toMatchObject({ voice: 'An', rate: 0.7 });
});
/* A third of a second of silence for every recording. */
const WAV = Buffer.alloc(44 + 2666, 128); WAV.write('RIFF', 0); WAV.writeUInt32LE(36 + 2666, 4); WAV.write('WAVEfmt ', 8); [16, 24, 28].forEach((at, i) => WAV.writeUInt32LE([16, 8000, 8000][i]!, at)); WAV.writeUInt16LE(1, 20); WAV.writeUInt16LE(1, 22); WAV.writeUInt16LE(1, 32); WAV.writeUInt16LE(8, 34); WAV.write('data', 36); WAV.writeUInt32LE(2666, 40);
test('recordings of the website come first, at the speed of the child; what was not recorded is read by the device', async ({ page }) => {
  const lines = ['máy bay', 'ơ, hỏi, ở', 'Bà và bé đi đò.'], asked: string[] = [], nameOf = (url: string) => lines.find(l => url.includes(`/voice/test/${lineId(l)}.mp3?v=3`)) ?? url;
  await page.addInitScript(() => { const play = HTMLMediaElement.prototype.play; const w = window as unknown as { rates: number[] }; w.rates = []; HTMLMediaElement.prototype.play = function () { if (this.src.includes('/voice/')) w.rates.push(Math.round(this.defaultPlaybackRate * 100) / 100); return play.call(this); }; });
  await pretendVoice(page, 1, ['en-US'], {}, { name: 'Ngọc Thử', folder: 'test', version: 3, lines: lines.map(lineId) });
  let missing = false; await page.route('**/voice/**', async r => { asked.push(nameOf(r.request().url())); await (missing ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ body: WAV, contentType: 'audio/wav' })); });
  await parentIn(page, HOMES[28]!.parent); await settings(page);
  await expect(page.getByText('Bài đã có bản đọc sẵn dùng giọng Ngọc Thử, nghe giống nhau trên mọi máy.')).toBeVisible(); await expect(page.getByText('không báo có giọng tiếng Việt')).toHaveCount(0);
  await page.getByRole('button', { name: 'máy bay' }).click(); await expect.poll(() => asked).toEqual(['máy bay']); // no voice of the device is needed
  await page.getByRole('button', { name: 'ở', exact: true }).click(); await expect.poll(() => asked).toEqual(['máy bay', 'ơ, hỏi, ở']); expect(await heard(page)).toEqual([]);
  await page.getByRole('button', { name: 'Chậm' }).click(); await expect.poll(() => asked.at(-1)).toBe('Bà và bé đi đò.'); expect(await page.evaluate(() => (window as unknown as { rates: number[] }).rates)).toEqual([1, 1, .78]);
  await page.getByRole('button', { name: 'sheep' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'sheep', lang: 'en-US' });
  missing = true; await page.reload(); await expect(page.getByText('giọng Ngọc Thử')).toBeVisible(); await page.getByRole('button', { name: 'máy bay' }).click(); await page.waitForTimeout(500); await page.getByRole('button', { name: 'sheep' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'sheep' }); // a missing file blocks nothing
});
test('a whole rhyme lesson is heard in the recorded voice, a long line sentence by sentence', async ({ page }) => {
  const lesson = rhymeLesson(lessonOf('vi-pre-ferry')), library = loadLibrary(SAMPLES), lines = linesOf({ ...library, lessons: [...library.lessons, { ...library.lessons[0]!, id: lesson.id, lesson, issues: [] }] }), said: string[] = [];
  await pretendVoice(page, .2, undefined, {}, { name: 'Ngọc Thử', folder: 'test', version: 1, lines: lines.map(l => l.id) });
  await page.exposeFunction('played', (src: string) => { said.push(lines.find(l => src.includes(l.id))?.text ?? src); });
  await page.addInitScript(() => { const play = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.src.includes('/voice/')) (window as unknown as { played: (src: string) => void }).played(this.src); return play.call(this); }; });
  await page.route('**/voice/**', r => r.fulfill({ body: WAV, contentType: 'audio/wav' }));
  await signInAs(page, HOMES[29]!.kids[0]!); const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${lesson.id}`); await expect.poll(() => said.slice(0, 2)).toEqual([`Đường này có ${lesson.stops.length} chặng.`, 'Mình đi từng chặng nhé!']);
  for (const i of lesson.stops.keys()) await playStop(page, lesson, i, { wrong: true });
  expect(said.length).toBeGreaterThan(15); expect(said.filter(line => line.includes('/voice/'))).toEqual([]); expect(said).toContain('Con nghe vần, rồi tự đánh vần nhé.');
  expect((await heard(page)).filter(h => h.lang === 'vi-VN').map(h => h.text)).toEqual([]); // the voice of the device had nothing left to say
});
test('one letter with a mark is spelt by the voice of the device too', async ({ page }) => {
  await pretendVoice(page, 1, undefined, NAMES); await parentIn(page, HOMES[29]!.parent); await settings(page);
  for (const [name, said] of [['ở', 'ơ, hỏi, ở'], ['máy bay', 'máy bay']] as const) { await page.getByRole('button', { name, exact: true }).click(); await expect.poll(() => last(page)).toMatchObject({ text: said }); }
});
test('trying speeds quickly keeps the last one', async ({ page }) => {
  await pretendVoice(page, 1, undefined, NAMES); await parentIn(page, HOMES[13]!.parent); await settings(page);
  await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 250)); await r.continue(); });
  for (const name of ['Chậm', 'Nhanh', 'Chậm', 'Vừa', 'Nhanh']) await page.getByRole('button', { name }).click();
  await told(page, 'Đã lưu giọng đọc của Sen'); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true'); expect(((await api(page, 'GET', '/parent/students')).students as { voice: { rate: number } }[])[0]!.voice.rate).toBe(1.1);
  await page.unroute('**/voice'); await page.route('**/voice', r => r.abort('internetdisconnected')); await page.getByRole('button', { name: 'Chậm' }).click();
  await expect(page.locator('.voices > [role=alert]')).toContainText('Không kết nối được'); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true');
});
test('choices for two children on a slow network are both kept', async ({ page }) => {
  await pretendVoice(page, 1, undefined, NAMES); await parentIn(page, HOMES[19]!.parent); await settings(page); const rates = async () => ((await api(page, 'GET', '/parent/students')).students as { voice: { rate: number } }[]).map(k => k.voice.rate);
  await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 400)); await r.continue(); });
  await page.getByRole('button', { name: 'Chậm' }).click(); await page.getByRole('button', { name: 'Nhanh' }).click(); await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await page.getByRole('button', { name: 'Chậm' }).click();
  await told(page, 'Đã lưu giọng đọc của Cuội'); expect(await rates()).toEqual([1.1, 0.7]); await page.getByRole('button', { name: 'Sen, 6 tuổi' }).click(); await expect(page.getByRole('button', { name: 'Nhanh' })).toHaveAttribute('aria-pressed', 'true');
  /* A choice that could not be saved says whose it was, also after looking at the other child. */
  await page.unroute('**/voice'); await page.route('**/voice', async r => { await new Promise(done => setTimeout(done, 400)); await r.abort('internetdisconnected'); });
  await page.getByRole('button', { name: 'Vừa' }).click(); await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.locator('.voices > [role=alert]')).toContainText('Chưa lưu được giọng đọc của Sen'); expect(await rates()).toEqual([1.1, 0.7]);
});
test('a device without a Vietnamese voice says so, and a silenced website can be turned on again', async ({ page }) => {
  await pretendVoice(page, 1, ['en-US']); await parentIn(page, HOMES[13]!.parent); await page.evaluate(() => localStorage.setItem('emma-muted', '1')); await page.goto('/parent/settings');
  await expect(page.getByText('Trình duyệt này không báo có giọng tiếng Việt. Trên Windows, hãy mở trang này bằng Microsoft Edge khi có mạng.')).toBeVisible(); await expect(page.getByLabel('Giọng Tiếng Việt')).toHaveCount(0);
  await page.getByRole('button', { name: 'Bật tiếng' }).click(); await expect(page.getByText('Trang web đang tắt tiếng')).toHaveCount(0); await page.getByRole('button', { name: 'sheep' }).click(); await expect.poll(() => last(page)).toMatchObject({ text: 'sheep' });
});
for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`the voice settings fit a ${width}px screen`, async ({ page }) => {
    await pretendVoice(page, 1, ['en-US'], NAMES); await page.setViewportSize({ width, height }); await parentIn(page, HOMES[14]!.parent); await settings(page); await expect(page.getByRole('button', { name: 'Chậm' })).toBeVisible();
    await fits(page, 'voices'); await page.screenshot({ path: `test-results/look/voices-${width}.png`, fullPage: true });
  });
}
