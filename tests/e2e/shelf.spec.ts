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

test('lessons are removed one by one or together, leave the children, and can be brought back', async ({ page, browser }) => {
  const { parent, kids } = HOMES[25]!, tablet = await (await browser.newContext()).newPage(), bin = page.locator('.bin');
  await parentIn(page, parent); const list = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; await api(page, 'POST', '/parent/assignments', { lessons: ['math-g1-market', 'vi-pre-ferry'], students: list.map(k => k.id) });
  await signInAs(tablet, kids[0]); const mine = async () => ((await api(tablet, 'GET', '/student/home')).lessons as { id: string }[]).map(l => l.id).sort(); expect(await mine()).toEqual(['math-g1-market', 'vi-pre-ferry']);
  await library(page); await count(page, 4); await expect(bin).toHaveCount(0);
  await page.getByRole('button', { name: 'Xóa bài Phiên chợ của bà' }).click(); const ask = page.getByRole('dialog', { name: 'Xóa "Phiên chợ của bà"?' });
  await expect(ask).toContainText('Sen và Cuội đang có bài này và sẽ không thấy bài nữa.'); await ask.getByRole('button', { name: 'Đóng' }).click(); await count(page, 4); expect(await mine()).toHaveLength(2); // nothing happens before the parent says yes
  await page.getByRole('button', { name: 'Xóa bài Phiên chợ của bà' }).click(); await ask.getByRole('button', { name: 'Xóa bài' }).click();
  await told(page, 'Đã xóa "Phiên chợ của bà". Bạn có thể khôi phục ở cuối trang.'); await count(page, 3); await expect(card(page, 'Phiên chợ của bà')).toHaveCount(0); expect(await mine()).toEqual(['vi-pre-ferry']);

  await page.getByLabel('Bộ bài học').selectOption({ label: 'Phiên chợ quê (20/12/2026)' }); await page.getByLabel(/^Chọn cả/).check(); const n = await page.locator('.lib > li').count(); expect(n).toBeGreaterThan(0);
  await page.locator('.bulk').getByRole('button', { name: 'Xóa bài' }).click(); await expect(page.getByRole('dialog')).toContainText('Animals on the farm'); await page.getByRole('dialog').getByRole('button', { name: 'Xóa bài' }).click();
  await count(page, 3 - n); await expect(page.locator('.bulk')).toHaveCount(0); await expect(page.getByLabel('Bộ bài học')).toHaveValue(''); // the set is empty now, so the filter lets go of it
  await page.getByLabel(/^Chọn cả/).check(); await page.locator('.bulk').getByRole('button', { name: 'Xóa bài' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Xóa bài' }).click();
  await count(page, 0); await expect(page.getByText('Thư viện chưa có bài nào.')).toBeVisible(); expect(await mine()).toEqual([]); await page.reload(); await expect(bin).toContainText('Bài đã xóa (4)');

  await bin.locator('summary').click(); await expect(bin.locator('li')).toHaveCount(4); await bin.getByRole('button', { name: 'Khôi phục Phiên chợ của bà' }).click();
  await told(page, 'Đã khôi phục "Phiên chợ của bà". Bạn thêm lại cho con khi cần nhé.'); await count(page, 1); await expect(bin.locator('li')).toHaveCount(3); await expect(card(page, 'Phiên chợ của bà').locator('.kidchip')).toHaveCount(0); expect(await mine()).toEqual([]);
  await page.goto('/parent/lesson/vi-pre-ferry'); await expect(page.getByRole('alert')).toContainText('Không tìm thấy');
});

test('a question about a lesson knows who has it, also when that arrives after it was opened', async ({ page }) => {
  await parentIn(page, HOMES[27]!.parent); const list = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; await api(page, 'POST', '/parent/assignments', { lessons: ['math-g1-market'], students: list.map(k => k.id) });
  let arrive = () => {}; const hold = async () => { const slow = new Promise<void>(done => { arrive = done; }); await page.route('**/api/parent/library', async route => { await slow; await route.continue(); }); };
  await hold();
  await library(page); await page.getByRole('button', { name: 'Xóa bài Phiên chợ của bà' }).click(); const ask = page.getByRole('dialog'); await expect(ask).toContainText('khôi phục được'); await expect(ask).not.toContainText('đang có bài này');
  arrive(); await expect(ask).toContainText('Sen và Cuội đang có bài này và sẽ không thấy bài nữa.');
  await ask.getByRole('button', { name: 'Đóng' }).click(); await page.getByRole('link', { name: 'Trang chủ' }).click(); await page.unroute('**/api/parent/library'); await hold(); await library(page); await page.getByRole('button', { name: 'Xóa bài Phiên chợ của bà' }).click(); await expect(ask).toBeVisible();
  await api(page, 'POST', '/parent/lessons/remove', { lessons: ['math-g1-market'] }); arrive(); await expect(ask).toHaveCount(0); // meanwhile it was removed on another device
  await page.locator('.bin summary').click(); await page.getByRole('button', { name: 'Khôi phục Phiên chợ của bà' }).click(); await count(page, 4); await expect(ask).toHaveCount(0);
});

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`removing lessons fits a ${width}px screen`, async ({ page }) => {
    const { parent } = HOMES[26]!; await page.setViewportSize({ width, height }); await parentIn(page, parent); await api(page, 'POST', '/parent/lessons/remove', { lessons: ['math-g1-ten', 'en-g1-farm'] });
    const look = async (name: string, fullPage = true) => { await fits(page, name); await page.screenshot({ path: `test-results/look/remove-${width}-${name}.png`, fullPage }); };
    await library(page); await count(page, 2); await page.locator('.bin summary').click(); await expect(page.locator('.bin li')).toHaveCount(2); await look('1-bin');
    await page.getByLabel('Chọn bài Phiên chợ của bà').check(); await look('2-chosen', false); if (width < 700) expect(await page.locator('.bulk .p-btn').evaluateAll(all => all.filter(b => b.clientHeight > 60).length), 'no button of three lines').toBe(0); await page.getByRole('button', { name: 'Xóa bài Đi đò trên hồ' }).click(); await expect(page.getByRole('dialog')).toBeVisible(); await look('3-ask', false);
  });
}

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
