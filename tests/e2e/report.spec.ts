/* A parent sees how each child is doing. */
import { expect, type Page } from '@playwright/test';
import { HOMES } from './accounts.ts';
import { api, fits, lessonOf, parentIn, playStop, pretendVoice, signInAs, test } from './play.ts';

const MATH = 'math-g1-market', VIET = 'vi-pre-ferry', HOUR = 3_600_000;
const card = (page: Page, name: string) => page.getByRole('article', { name }), stats = (page: Page) => page.locator('.kid-hero .p-stats dd');
const kidsOf = async (page: Page) => ((await api(page, 'GET', '/parent/students')).students as { id: string }[]).map(k => k.id);
const give = async (page: Page, lessons: string[], students: string[]) => { expect(await api(page, 'POST', '/parent/assignments', { lessons, students })).toMatchObject({ ok: true }); };

/** A family that has studied for weeks. Only the answer of the server is made up; the pages are the real ones. */
async function busy(page: Page, [sen, cuoi]: string[]) {
  const now = Date.now(), ago = (days: number) => now - days * 24 * HOUR, hour = (days: number) => Math.floor(ago(days) / HOUR), skill = (id: string, right: number, all: number, level: string, trend: string | null = null) => ({ skill: id, right, all, level, trend });
  const round = (lesson: string, title: string, subject: string, days: number, more: object = {}) => ({ lesson, title, cover: lesson, subject, at: ago(days), finished: true, done: 8, seconds: 900, practice: [9, 12], game: [3, 4], retries: 4, ...more });
  const reports = {
    [sen!]: {
      skills: [skill('math-count', 18, 20, 'strong', 'up'), skill('math-add', 9, 20, 'need', 'down'), skill('math-shape', 13, 20, 'mid'), skill('vi-word', 17, 20, 'strong'), skill('vi-sentence', 3, 5, 'few'), skill('en-vocab', 10, 20, 'need')],
      badges: [{ id: 'old', name: 'Bạn nhỏ', cover: MATH, subject: 'math' }, { id: MATH, name: 'Người bán cam', cover: MATH, subject: 'math' }], open: [VIET], hours: { [hour(0)]: 760, [hour(1)]: 1500, [hour(3)]: 480, [hour(5)]: 20 },
      rounds: [round(MATH, 'Phiên chợ của bà', 'math', 0), round(VIET, 'Đi đò trên hồ', 'vietnamese', 1, { finished: false, done: 3, seconds: 300, practice: [0, 0], game: [0, 0], retries: 0 }), round('old', 'Một bài có tên khá dài để thử xuống dòng trên điện thoại', 'math', 9)],
    },
    [cuoi!]: { skills: [], badges: [], open: [], hours: {}, rounds: [] },
  };
  await page.route('**/api/parent/reports', r => r.fulfill({ json: { reports } }));
}

test('what a child just studied is in the report, and not in the one of the brother', async ({ page, browser }) => {
  test.setTimeout(120_000);
  const { parent, kids } = HOMES[15]!, lesson = lessonOf(MATH), tablet = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage();
  await parentIn(page, parent); const [sen, cuoi] = await kidsOf(page); await give(page, [MATH, VIET], [sen!]); await give(page, [VIET], [cuoi!]); await page.reload();
  await expect(card(page, 'Sen')).toContainText('Bài tiếp theo'); await expect(card(page, 'Sen')).toContainText('Phiên chợ của bà'); await expect(card(page, 'Sen')).toContainText('Sau đó còn 1 bài đang chờ'); await expect(card(page, 'Sen').locator('.p-stats dd')).toHaveText(['0', '0', '0']);

  await pretendVoice(tablet); await signInAs(tablet, kids[0]); await tablet.goto(`/student/lesson/${MATH}`);
  for (const i of lesson.stops.keys()) {
    await playStop(tablet, lesson, i, { wrong: i > 0 });
    if (i !== 3) continue;
    await expect.poll(async () => (await api(page, 'GET', '/parent/reports')).reports[sen!].open).toEqual([MATH]);
    await page.reload(); await expect(card(page, 'Sen')).toContainText('Đang học dở');
  }
  await expect.poll(async () => (await api(page, 'GET', '/parent/reports')).reports[sen!].badges.length).toBe(1);
  await page.reload();
  await expect(card(page, 'Sen').locator('.p-stats dd').first()).toHaveText('3'); await expect(card(page, 'Sen').locator('.p-stats dd').nth(1)).not.toHaveText('0');
  await expect(card(page, 'Sen').getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1'); await expect(card(page, 'Sen')).toContainText('1/3 huy hiệu'); await expect(card(page, 'Sen')).toContainText('Đi đò trên hồ'); await expect(card(page, 'Sen')).toContainText('Đây là bài cuối đang chờ');
  await expect(card(page, 'Cuội').locator('.p-stats dd')).toHaveText(['0', '0', '0']);

  await card(page, 'Sen').getByRole('button', { name: 'Xem chi tiết' }).click();
  const row = page.locator('.log li'); await expect(row).toHaveCount(1); await expect(row).toContainText('Phiên chợ của bà'); await expect(row).toContainText(/Hôm nay, học \d+ phút/);
  const [practice, retries, game] = await row.locator('dd').allTextContents(); // a mistake was made at every question on purpose, but only in the first round of a game
  expect(practice).toBe('0/2'); expect(parseInt(retries!)).toBeGreaterThan(2); expect(game).toMatch(/^[2-6]\/7$/);
  await expect(stats(page).first()).toHaveText('1'); await expect(page.locator('.lead')).toContainText('Trong 7 ngày qua, Sen học 1 ngày, tổng cộng');
  await expect(page.locator('.garden li').first()).toContainText('Chưa đủ dữ liệu'); await expect(page.getByText('Hiện chưa đủ dữ liệu để gợi ý. Sen cần học thêm vài bài nữa.')).toBeVisible();
  await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.locator('.lead')).toHaveText('Cuội chưa học bài nào. Báo cáo sẽ có ngay sau bài đầu tiên.'); await expect(page.getByText('Vườn còn trống.')).toBeVisible(); await expect(page.locator('.log')).toHaveCount(0); await expect(page.getByText('Cuội có 1 bài đang chờ học.')).toBeVisible();
});

test('skills, days and suggestions; a suggested lesson is given with one tap', async ({ page }) => {
  await parentIn(page, HOMES[16]!.parent); const kids = await kidsOf(page); await give(page, [MATH, VIET], [kids[0]!]); await busy(page, kids); await page.reload();
  const sen = card(page, 'Sen'); await expect(sen.locator('.p-stats dd')).toHaveText(['6', '47', '0']); await expect(sen.locator('.p-next').first()).toHaveText('Đang học dởĐi đò trên hồĐây là bài cuối đang chờ');
  await expect(sen.locator('.p-lines li')).toHaveText(['Đang vữngĐếm đến 10Đọc từ', 'Nên luyện thêmCộng trong phạm vi 10Từ vựng tiếng Anh']);
  await expect(card(page, 'Cuội').locator('.p-lines')).toHaveText('Nên luyện thêmChưa đủ dữ liệu');
  await sen.getByRole('button', { name: 'Xem chi tiết' }).click();
  await expect(stats(page)).toHaveText(['2', '47', '67%']); await expect(page.locator('.kid-hero .lead')).toHaveText('Trong 7 ngày qua, Sen học 4 ngày, tổng cộng 47 phút. Con đang vững đếm đến 10 và đọc từ. Tuần này nên luyện thêm cộng trong phạm vi 10 và từ vựng tiếng Anh.');
  await expect(page.locator('.garden li.strong')).toHaveCount(2); await expect(page.locator('.garden li.few small')).toHaveText('Mới làm 5 câu');
  await page.getByText('Xem dạng bảng').click(); await expect(page.locator('tbody tr')).toHaveCount(7); await expect(page.locator('tbody tr').last()).toHaveText('Hôm nay13'); await expect(page.locator('.col b')).toHaveText(['1', '8', '25', '13']); await expect(page.getByRole('img', { name: 'Hôm qua: 25 phút; Hôm nay: 13 phút' })).toBeVisible();
  await expect(page.locator('.garden li').first()).toContainText('Đang vững, đang tăng'); await expect(page.locator('.garden li.need').first()).toContainText('Nên luyện thêm, đang giảm'); await expect(page.locator('.garden li.need').first()).toContainText('9/20 câu đúng lần đầu');
  await expect(page.locator('.log li').nth(1)).toHaveText('Đi đò trên hồHôm qua, đang học dở, 5 phútLuyện tậpKhông cóThử lại0 lầnTrò chơiKhông có');

  const title = lessonOf('math-g1-ten').title; await expect(page.locator('.sugs li')).toHaveCount(1); await expect(page.locator('.sugs li')).toContainText(`${title}Luyện cộng trong phạm vi 10`);
  await page.getByRole('button', { name: 'Thêm cho Sen' }).click(); await expect(page.locator('#toast')).toHaveText(`Đã thêm "${title}" cho Sen`); await expect(page.locator('.sugs')).toHaveCount(0); await expect(page.getByText('Chưa có bài mới phù hợp trong thư viện.')).toBeVisible();
  expect(((await api(page, 'GET', '/parent/library')).lessons as { id: string; kids: string[] }[]).find(l => l.id === 'math-g1-ten')!.kids).toEqual([kids[0]]);
  await page.getByRole('link', { name: 'Trang chủ' }).click(); await sen.getByRole('button', { name: 'Thêm bài cho Sen' }).click(); await expect(page).toHaveURL(/\/parent\/library$/); await expect(page.getByLabel('Trạng thái')).toHaveValue(`-${kids[0]}`);
});

test('a locked child keeps the report; without a connection the page says so and tries again', async ({ page }) => {
  await parentIn(page, HOMES[17]!.parent); const kids = await kidsOf(page); await busy(page, kids); await api(page, 'PUT', `/parent/students/${kids[0]}/status`, { status: 'locked' }); await page.reload();
  await expect(card(page, 'Sen').locator('header')).toContainText('Đang tạm khóa'); await card(page, 'Sen').getByRole('button', { name: 'Xem chi tiết' }).click(); await expect(page.locator('.profile')).toContainText('Đang tạm khóa'); await expect(page.locator('.log li')).toHaveCount(3);
  await page.unroute('**/api/parent/reports'); await page.route('**/api/parent/reports', r => r.abort('internetdisconnected')); await page.reload();
  await expect(page.getByRole('alert').filter({ hasText: 'Không kết nối được' })).toBeVisible(); await page.unroute('**/api/parent/reports'); await page.getByRole('button', { name: 'Thử lại' }).click(); await expect(page.getByText('Vườn còn trống.')).toBeVisible(); await expect(page.getByText('Không kết nối được')).toHaveCount(0);
});

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`the home page and the report fit a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height }); await parentIn(page, HOMES[18]!.parent); const kids = await kidsOf(page); await give(page, [MATH, VIET], [kids[0]!]); await busy(page, kids); await page.reload();
    await expect(card(page, 'Sen')).toBeVisible(); await fits(page, 'home'); await page.screenshot({ path: `test-results/look/home-${width}.png`, fullPage: true });
    await card(page, 'Sen').getByRole('button', { name: 'Xem chi tiết' }).click(); await expect(page.locator('.garden').first()).toBeVisible(); await fits(page, 'report'); await page.screenshot({ path: `test-results/look/report-${width}.png`, fullPage: true });
    await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click(); await expect(page.getByText('Vườn còn trống.')).toBeVisible(); await fits(page, 'empty report'); await page.screenshot({ path: `test-results/look/report-empty-${width}.png`, fullPage: true });
  });
}
