/* Every child has an own voice and speed. */
import { expect, type Page } from '@playwright/test';
import { HOMES } from './accounts.ts';
import { api, fits, heard, parentIn, pretendVoice, signInAs, test } from './play.ts';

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
