/* Reviews and tests: worksheets in parts, lines between two columns, letters that are missing, and a stamp at the end. */
import { expect, type Page } from '@playwright/test';
import type { Lesson } from '#content';
import { Lesson as Shape } from '#content';
import { reviewLesson, testLesson } from '../helpers/sheets.ts';
import { LEARNERS } from './accounts.ts';
import { api, fits, forget, goOn, heard, lessonOf, linesMeet, nothingCut, playStop, pretendVoice, signInAs, test } from './play.ts';

const review = Shape.parse(reviewLesson(lessonOf('vi-pre-ferry'))), exam = Shape.parse(testLesson(lessonOf('vi-pre-ferry')));
interface Sent { done: string[]; finished: boolean; tries: Record<string, number>; answers: { item: string; retries: number }[] }
/** The server of the tests does not know these lessons, so they are handed to the page, and what the page sends is kept here. */
async function open(page: Page, who: number, show: Lesson, done: string[] = []) {
  const sent: Sent[] = []; await signInAs(page, LEARNERS.at(-41 - who)!);
  const child = (await api(page, 'GET', '/me')).me.id as string, now = Date.now(), round = done.length ? { id: crypto.randomUUID(), lesson: show.id, startedAt: now, at: now, seconds: 0, spent: {}, stop: null, done, tries: {}, answers: [], finished: false } : null;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson: show, version: 1, finished: false, fixed: 0, round } }));
  await page.route('**/api/student/rounds/*', r => { const body = r.request().postDataJSON() as Sent; sent.push(body); return r.fulfill({ json: { id: r.request().url().split('/').at(-1), done: body.done } }); });
  await page.goto(`/student/lesson/${show.id}`); await expect(page.locator('.review-map')).toBeVisible();
  return sent;
}
const from = (l: Lesson, sheet: string): string[] => l.stops.slice(0, l.stops.findIndex(s => s.id === sheet)).map(s => s.id);
const card = (page: Page, name: string) => page.locator(`[data-card="${name}"]`), hint = (page: Page) => page.locator('.feedback.hint');

const SIZES = [[320, 568], [375, 667], [390, 844], [768, 1024], [1024, 768], [1440, 900]] as const;
for (const [k, [width, height]] of SIZES.entries()) test(`a review can be played at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2); await open(page, k, review);
  const look = async (name: string) => { await page.screenshot({ path: `test-results/look/review-${width}-${name}.png`, fullPage: true }); await fits(page, name); await nothingCut(page, name); };
  await look('0-map'); for (const i of review.stops.keys()) { await playStop(page, review, i, { wrong: true, look }); if (i === 1) await look('0-map-after'); }
});

test('a sheet that got its stamp is done, even when the child closes the page there; a later sheet waits', async ({ page }) => {
  await pretendVoice(page, .2); const sent = await open(page, 6, review);
  await expect(page.locator('.leaf.here')).toHaveAccessibleName('Phiếu 1: Nghe, tìm từ'); await page.locator('.leaf').nth(3).click(); await expect(page.getByRole('status')).toHaveText('Mình làm phiếu này sau nhé. Bây giờ con chạm vào phiếu đang sáng.');
  await playStop(page, { ...review, stops: [review.stops[0]!] }, 0); // it presses "next sheet"
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Con nối hai tiếng để thành một từ nhé.'); expect(sent.at(-1)!.done).toEqual(['p1']); await expect(page.locator('.sheet-top')).toHaveText('Phiếu 2. Nối thành từtờ 1/1');
  for (const i of [0, 1, 2, 3]) { await card(page, `a${i}`).click(); await card(page, `b${i}`).click(); } await goOn(page); await expect(page.locator('.stamp')).toBeVisible();
  await expect.poll(() => sent.at(-1)!.done).toEqual(['p1', 'p2']); await expect(page.getByText('Xong buổi 1 rồi!')).toBeVisible(); // before anything else is pressed
  await page.getByRole('button', { name: 'Nghỉ một chút' }).click(); await expect(page.locator('.session.all')).toHaveCount(1); await expect(page.locator('.leaf.here')).toHaveAccessibleName('Phiếu 3: Điền chữ'); await expect(page.getByRole('status')).toHaveText('Mình làm tiếp buổi 2 nhé!');
});
test('two columns: a line can be drawn with the finger, a wrong one goes away, and the second time the picture helps', async ({ page }) => {
  await pretendVoice(page, .2); const sent = await open(page, 7, review, from(review, 'p2')); await page.locator('.cta').click(); await expect(card(page, 'a0')).toBeVisible();
  const draw = async (a: string, b: string) => { const [p, q] = [(await card(page, a).boundingBox())!, (await card(page, b).boundingBox())!]; await page.mouse.move(p.x + p.width / 2, p.y + p.height / 2); await page.mouse.down(); await page.mouse.move(q.x - 40, q.y + 10, { steps: 4 }); await expect(page.locator('.ink.live')).toHaveCount(1); await page.mouse.move(q.x + 12, q.y + q.height / 2, { steps: 3 }); await page.mouse.up(); };
  await draw('a0', 'b0'); await expect(page.locator('.finds .on')).toHaveText('gà mái'); await expect(page.locator('.feedback.good')).toHaveText('Đúng rồi, gà mái!'); await expect(card(page, 'a0')).toBeDisabled();
  await draw('a1', 'b2'); await expect(hint(page)).toHaveText('Con đọc liền hai tiếng nhé.'); await expect(page.locator('.finds .peek')).toHaveCount(0); await expect(page.locator('.ink.slip')).toHaveCount(0, { timeout: 2000 });
  await forget(page); await card(page, 'b3').click(); await expect.poll(async () => (await heard(page)).map(h => h.text)).toEqual(['gái']); await card(page, 'a1').click(); // the other way round
  await expect(page.locator('.finds .peek')).toHaveCount(1); await expect(hint(page)).toHaveText('Con nhìn hình vừa hiện ra ở dưới nhé.'); await expect(page.locator('.go')).toBeDisabled();
  for (const i of [1, 2, 3]) { await card(page, `a${i}`).click(); await card(page, `b${i}`).click(); } await expect(page.locator('.go')).toBeEnabled();
  await expect.poll(() => sent.at(-1)!.answers.map(a => [a.item, a.retries])).toEqual([['join-1', 0], ['join-2', 2], ['join-3', 0], ['join-4', 0]]);
  await linesMeet(page); await page.setViewportSize({ width: 1024, height: 720 }); await linesMeet(page); // the cards moved, although the exercise is as wide and as high as before
});
test('a wrong letter is never written into the word, a wrong part shows a real word and goes away again', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 8, review, from(review, 'p3')); await page.locator('.cta').click();
  const words = () => page.locator('.blank .word').allTextContents(), tile = (text: string) => page.locator('.piece').filter({ hasText: new RegExp(`^${text}$`) });
  await expect(page.locator('.memo')).toHaveText('Nhớ nhé gh đứng trước i, e, ê.'); expect(await words()).toEqual(['ấu', 'ế', 'à']);
  await tile('gh').click(); await expect(hint(page)).toHaveText('Con xem chữ ngay sau ô trống nhé.'); expect(await words()).toEqual(['ấu', 'ế', 'à']);
  const from_ = (await tile('gh').boundingBox())!, to = (await page.locator('.blank').nth(1).boundingBox())!; await page.mouse.move(from_.x + 20, from_.y + 20); await page.mouse.down(); await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 6 }); await page.mouse.up(); expect(await words()).toEqual(['ấu', 'ghế', 'à']);
  await page.locator('.blank').nth(0).click(); await tile('g').click(); await tile('g').click(); expect(await words()).toEqual(['gấu', 'ghế', 'gà']); await expect(page.locator('.tray')).toHaveCount(0);
  await goOn(page); await page.locator('.next-sheet').click(); await forget(page); const made = page.locator('.swap-side.to .word'); await expect(made).toHaveText('áo');
  await tile('b').click(); await expect(made).toHaveText('báo'); await expect(hint(page)).toHaveText('Con vừa ghép được từ "báo". Con nhìn lại hình thứ hai nhé.'); await expect.poll(async () => (await heard(page)).map(h => h.text)).toEqual(['báo', 'Con nhìn lại hình thứ hai nhé.']);
  await expect(made).toHaveText('áo', { timeout: 4000 }); await tile('c').click(); await expect(made).toHaveText('cáo'); await expect(page.locator('.feedback.good')).toHaveText('Đúng rồi, táo thành cáo!');
});
test('a test gives no hint and one more try, then it shows the answer and goes on', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 }); await pretendVoice(page, .2); const sent = await open(page, 9, exam), shot = (name: string) => page.screenshot({ path: `test-results/look/test-375-${name}.png`, fullPage: true });
  await expect(page.locator('.session h2').first()).toHaveText('Phần 1Nghe, tìm từ'); await shot('map'); await page.locator('.cta').click();
  const last = () => sent.at(-1)!.answers.at(-1), missing = 'Chưa đúng. Con thử lại một lần nữa nhé.', shown = 'Đây là đáp án đúng. Mình đi tiếp nhé.';
  await page.locator('.opt').nth(1).click(); await expect(hint(page)).toHaveText(missing); await expect(page.locator('.go')).toBeDisabled(); await page.locator('.opt').nth(2).click(); await expect(hint(page)).toHaveText(shown); await expect(page.locator('.opt.right.shown')).toContainText('táo'); await shot('choose'); await expect.poll(last).toMatchObject({ item: 'hear-1', retries: 2 });
  await goOn(page); await page.locator('.opt').nth(0).click(); await page.locator('.opt').nth(1).click(); await expect(page.locator('.opt.right')).not.toHaveClass(/shown/); await expect.poll(last).toMatchObject({ item: 'find-1', retries: 1 }); await goOn(page); await expect(page.getByText('Xong phần 1 rồi!')).toBeVisible(); await page.locator('.next-sheet').click();
  await card(page, 'a0').click(); await card(page, 'b1').click(); await expect(hint(page)).toHaveText(missing); await card(page, 'a0').click(); await card(page, 'b2').click(); await expect(hint(page)).toHaveText(shown); await expect(page.locator('.ink.shown')).toHaveCount(1); await expect(page.locator('.finds .peek')).toHaveCount(0); await shot('columns'); await expect.poll(last).toMatchObject({ item: 'join-1', retries: 2 });
  for (const i of [1, 2, 3]) { await card(page, `a${i}`).click(); await card(page, `b${i}`).click(); } await goOn(page); await page.locator('.next-sheet').click();
  const tile = (text: string) => page.locator('.piece').filter({ hasText: new RegExp(`^${text}$`) }); await expect(page.locator('.memo')).toHaveCount(0);
  await tile('gh').click(); await tile('gh').click(); await expect(page.locator('.blank.shown .word')).toHaveText('gấu'); await shot('fill'); await tile('gh').click(); await tile('g').click(); await goOn(page); await page.locator('.next-sheet').click();
  await tile('b').click(); await expect(hint(page)).toHaveText(missing); await tile('b').click(); await expect(hint(page)).toHaveText(shown); await expect(page.locator('.swap-side.to .word')).toHaveText('cáo'); await shot('swap'); await goOn(page);
  await tile('ói').click(); await goOn(page); await tile('sắc').click(); await goOn(page); await page.locator('.next-sheet').click();
  for (const i of [0, 1, 2]) { await card(page, `a${i}`).click(); await card(page, `b${i}`).click(); } await goOn(page);
  const word = (text: string) => page.locator('.tray .word-tile').filter({ hasText: new RegExp(`^${text}$`) }); for (const w of ['to.', 'còi', 'có', 'Voi']) await word(w).click(); await expect(hint(page)).toHaveText(missing); for (const w of ['to.', 'còi', 'có', 'Voi']) await word(w).click();
  await expect(hint(page)).toHaveText(shown); await expect(page.locator('.slots')).toHaveText('Voicócòito.'); await shot('order'); await expect.poll(last).toMatchObject({ item: 'order-1', retries: 2 }); await goOn(page); await page.locator('.next-sheet').click();
  await goOn(page); await page.locator('.opt').nth(1).click(); await expect(page.locator('.feedback blockquote')).toHaveCount(0); await page.locator('.opt').nth(0).click(); await goOn(page); await page.locator('.opt').nth(1).click(); await goOn(page); await page.getByRole('button', { name: 'Nhận huy hiệu' }).click();
  const read = (await heard(page)).map(h => h.text); expect(read).toContain('Đây là đáp án đúng.'); expect(read.filter(x => x.includes('Mình đi tiếp'))).toEqual([]); // the way on is only written
  await expect(page.locator('.stars3')).toHaveText('Đi hết đườngLàm xong 6 phiếuLàm bài thật chăm chú'); await expect(page.locator('.badge')).toContainText('Bạn của phiếu'); await expect.poll(() => sent.at(-1)!.finished).toBe(true); // no number of right answers anywhere
});
test('on the home a review stands between the lessons without a number of its own', async ({ page }) => {
  await pretendVoice(page, .2); await signInAs(page, LEARNERS.at(-51)!); const home = await api(page, 'GET', '/student/home') as { lessons: { program: string; subject: string; title: string; form?: string }[] };
  const math = home.lessons.filter(l => l.subject === 'math'); math[0]!.form = 'review'; await page.route('**/api/student/home', r => r.fulfill({ json: home })); await page.goto('/student');
  await page.getByRole('navigation', { name: 'Môn học' }).getByRole('button', { name: 'Toán' }).click(); const numbers = page.locator('.isle .num'); await expect(numbers.nth(0).locator('svg')).toBeVisible(); await expect(numbers.nth(0)).toHaveText(''); await expect(numbers.nth(1)).toHaveText('1'); await page.screenshot({ path: 'test-results/look/review-home.png' });
});
