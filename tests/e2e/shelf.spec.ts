/* A parent looks through the library and gives lessons to the children. */
import { expect, type Page } from '@playwright/test';
import { HOMES } from './accounts.ts';
import { api, fits, lessonOf, parentIn, playStop, pretendVoice, signInAs, test } from './play.ts';

const card = (page: Page, title: string) => page.locator('.lib > li', { hasText: title });
const count = (page: Page, n: number) => expect(page.locator('.list-head')).toHaveText(`${n} bài`);
const told = (page: Page, text: string | RegExp) => expect(page.locator('#toast')).toHaveText(text);
const library = (page: Page) => page.getByRole('link', { name: 'Thư viện' }).click();

test('one lesson, then a whole selection, for one child and for both; and taking one away', async ({ page, browser }) => {
  const { parent, kids } = HOMES[4]!, tablet = await (await browser.newContext()).newPage();
  await parentIn(page, parent); await library(page); await count(page, 4);
  await expect(page.locator('.kidchip')).toHaveCount(0); await expect(page.locator('.new-tag')).toHaveCount(4);
  await page.getByRole('button', { name: 'Thêm Phiên chợ của bà cho...' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Thêm' }).click(); await expect(page.getByRole('dialog').getByRole('alert')).toHaveText('Bạn chưa chọn học sinh nào.');
  await page.getByRole('dialog').getByLabel('Sen, 6 tuổi').check(); await page.getByRole('dialog').getByRole('button', { name: 'Thêm' }).click();
  await told(page, 'Đã thêm "Phiên chợ của bà" cho Sen'); await expect(card(page, 'Phiên chợ của bà').locator('.kidchip')).toHaveText(['Sen']);
  await page.getByLabel('Chọn bài Phiên chợ của bà').check(); await page.getByLabel('Chọn bài Đi đò trên hồ').check();
  await expect(page.locator('.bulk')).toContainText('Đã chọn 2 bài'); await page.getByRole('button', { name: 'Thêm cho học sinh' }).click();
  await page.getByRole('dialog').getByLabel('Sen, 6 tuổi').check(); await page.getByRole('dialog').getByLabel('Cuội, 5 tuổi').check(); await page.getByRole('dialog').getByRole('button', { name: 'Thêm' }).click();
  await told(page, 'Đã thêm 2 bài cho Sen và Cuội. Bài đã có thì giữ nguyên.'); await expect(page.locator('.bulk')).toHaveCount(0);
  for (const title of ['Phiên chợ của bà', 'Đi đò trên hồ']) await expect(card(page, title).locator('.kidchip')).toHaveText(['Sen', 'Cuội']);
  await page.getByRole('button', { name: 'Thêm Đi đò trên hồ cho...' }).click(); await expect(page.getByRole('dialog').getByLabel('Sen, 6 tuổi')).toBeDisabled(); await page.getByRole('button', { name: 'Đóng' }).click();

  await signInAs(tablet, kids[1]); const mine = async () => ((await api(tablet, 'GET', '/student/home')).lessons as { id: string }[]).map(l => l.id).sort();
  expect(await mine()).toEqual(['math-g1-market', 'vi-pre-ferry']);
  await page.getByRole('button', { name: 'Bỏ bài Đi đò trên hồ của Cuội' }).click(); await told(page, 'Đã bỏ bài của Cuội. Kết quả đã học vẫn được giữ.');
  await expect(card(page, 'Đi đò trên hồ').locator('.kidchip')).toHaveText(['Sen']); expect(await mine()).toEqual(['math-g1-market']);
});

test('filters work together, and all lessons on the screen can be chosen at once', async ({ page }) => {
  await parentIn(page, HOMES[5]!.parent); await library(page); await count(page, 4);
  await page.getByRole('button', { name: 'Toán' }).click(); await count(page, 2);
  await page.getByLabel(/Chọn cả 2 bài/).check(); await expect(page.locator('.bulk')).toContainText('Đã chọn 2 bài');
  await page.getByLabel('Chương trình').selectOption({ label: 'Lớp 1' }); await count(page, 2);
  await page.getByRole('button', { name: 'Tiếng Việt' }).click(); await count(page, 1); await expect(page.getByLabel('Chương trình')).toHaveValue(''); // no Grade 1 lessons in this subject yet
  await page.getByRole('group', { name: 'Lọc theo môn' }).getByRole('button', { name: 'Tất cả' }).click(); await page.getByLabel('Bộ bài học').selectOption({ label: 'Bên bờ hồ (22/12/2026)' });
  const inSet = await page.locator('.lib > li').count(); expect(inSet).toBeGreaterThan(0); expect(inSet).toBeLessThan(4);
  await page.getByRole('button', { name: 'Tiếng Anh' }).click(); await count(page, 1); await expect(page.getByLabel('Bộ bài học')).toHaveValue(''); await expect(page.getByLabel('Bộ bài học').locator('option')).toHaveText(['Tất cả', 'Phiên chợ quê (20/12/2026)']); // the set by the lake has nothing in English
  await page.getByLabel('Trạng thái').selectOption({ label: 'Đã thêm cho Cuội' }); await expect(page.getByText('Không có bài nào khớp bộ lọc.')).toBeVisible();
  await page.getByRole('button', { name: 'Bỏ hết bộ lọc' }).click(); await count(page, 4); await expect(page.locator('.bulk')).toContainText('Đã chọn 2 bài');
  await page.getByRole('button', { name: 'Bỏ chọn' }).click(); await expect(page.locator('.bulk')).toHaveCount(0);
  const kids = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; await api(page, 'POST', '/parent/assignments', { lessons: ['en-g1-farm'], students: [kids[0]!.id] });
  await page.reload(); await count(page, 4);
  for (const [label, n] of [['Đã thêm cho Sen', 1], ['Chưa thêm cho Sen', 3], ['Đã thêm cho Cuội', 0], ['Chưa thêm cho bạn nào', 3], ['Mới', 4]] as const) { await page.getByLabel('Trạng thái').selectOption({ label }); await count(page, n); }
  await page.getByLabel('Trạng thái').selectOption(''); await page.getByLabel('Kỹ năng').selectOption({ index: 1 }); expect(await page.locator('.lib > li').count()).toBeLessThan(4);
});

test('a preview plays every stop in any order and saves nothing', async ({ page }) => {
  await pretendVoice(page); await parentIn(page, HOMES[6]!.parent); await library(page);
  const writes: string[] = []; page.on('request', r => { if (r.method() !== 'GET') writes.push(r.url()); });
  await page.getByRole('button', { name: 'Xem trước Phiên chợ của bà' }).click();
  await expect(page.getByText('Đang xem trước. Kết quả không được lưu.')).toBeVisible();
  const lesson = lessonOf('math-g1-market');
  await playStop(page, lesson, 0); await expect(page.locator('.stop.done')).toHaveCount(1);
  await page.locator('.stop').nth(5).click(); await expect(page).toHaveURL(new RegExp(`/${lesson.stops[5]!.id}$`)); await expect(page.locator('.player')).toBeVisible();
  await page.goBack(); await expect(page.locator('.trip')).toBeVisible();
  await page.locator('.stop').last().click(); await expect(page.locator('.party')).toBeVisible(); await page.locator('.go').click();
  await expect(page).toHaveURL(/\/parent\/library$/); expect(writes).toEqual([]);
  await page.goto('/parent/lesson/khong-co'); await expect(page.getByRole('alert')).toContainText('Không tìm thấy'); await page.getByRole('button', { name: 'Về khu phụ huynh' }).click(); await expect(page).toHaveURL(/\/parent\/library$/);
});

test('new lessons are given straight from the home page', async ({ page }) => {
  await parentIn(page, HOMES[7]!.parent); await expect(page.getByText('Có 4 bài mới chưa thêm cho bạn nào.')).toBeVisible();
  await page.getByRole('button', { name: 'Thêm bài Animals on the farm cho Cuội' }).click(); await told(page, 'Đã thêm "Animals on the farm" cho Cuội');
  await expect(page.getByText('Đã thêm cho Cuội')).toBeVisible(); await expect(page.getByText('Có 3 bài mới')).toBeVisible();
  await page.getByRole('button', { name: 'Thêm bài cho con' }).click(); await expect(page).toHaveURL(/\/library$/); await expect(page.getByLabel('Trạng thái')).toHaveValue('new');
});

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`the library fits a ${width}px screen`, async ({ page }) => {
    await pretendVoice(page); await page.setViewportSize({ width, height }); await parentIn(page, HOMES[7]!.parent);
    const look = async (name: string, fullPage = true) => { await fits(page, name); await page.screenshot({ path: `test-results/look/shelf-${width}-${name}.png`, fullPage }); };
    await expect(page.getByText('Bài mới trong thư viện')).toBeVisible(); await look('1-home');
    await library(page); await count(page, 4); await look('2-library');
    await page.getByLabel(/Chọn cả 4 bài/).check(); await look('3-chosen', false); await page.getByRole('button', { name: 'Thêm cho học sinh' }).click(); await look('4-give', false); await page.getByRole('button', { name: 'Đóng' }).click();
    await page.getByRole('button', { name: 'Xem trước Animals on the farm' }).click(); await expect(page.locator('.trip')).toBeVisible(); await look('5-preview');
    await page.locator('.stop').nth(6).click(); await expect(page.locator('.player')).toBeVisible(); await look('6-stop');
  });
}
