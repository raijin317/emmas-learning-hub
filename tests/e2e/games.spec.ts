/* The seven newer games, played to the end on every size of screen. The lesson is made up; it holds one game after another. */
import { Lesson } from '#content';
import { expect, type Locator, type Page } from '@playwright/test';
import { EN_GAMES, gameOf, VI_GAMES } from '../helpers/games.ts';
import { LEARNERS } from './accounts.ts';
import { api, fits, forget, heard, lessonOf, nothingCut, playStop, pretendVoice, signInAs, test } from './play.ts';

/** Two lessons for each language, so that two browsers share the waiting. */
const lessonWith = (id: string, games: typeof VI_GAMES): Lesson => { const base = lessonOf(id), end = base.stops.at(-1)!; return Lesson.parse({ ...base, stops: [...games.map((g, i) => ({ id: `g${i + 1}`, kind: 'game', title: `Game ${i + 1}`, icon: 'star', activities: [g] })), end] }); };
const LESSONS = { vi: [lessonWith('math-g1-ten', VI_GAMES.slice(0, 4)), lessonWith('math-g1-ten', VI_GAMES.slice(4))], en: [lessonWith('en-g1-farm', EN_GAMES.slice(0, 3)), lessonWith('en-g1-farm', EN_GAMES.slice(3))] };
/** As much as the rules allow: the longest words, the most tiles, full baskets. */
const w = (text: string, image?: string) => ({ text, ...image ? { image } : {} }), MATH = { skill: 'math-add' }, h = { hints: ['Con xem lại từ đầu thật chậm nhé, đọc to cho bố mẹ cùng nghe.'] }, three = <T,>(make: (n: number) => T): T[] => [0, 1, 2].map(make);
const FULL = [
  { id: 'stall', type: 'game', template: 'market-stall', instruction: w('Khách tới đông quá! Con lấy đúng món, đúng số quả cho từng khách nhé.'), ...h, items: three(n => ({ id: `a${n}`, ...MATH, prompt: w('Bác mua ba quả cam, ba quả dâu, hai quả bưởi và hai quả xoài để nấu chè cho cả nhà nhé.'), goods: [['quả cam', 'orange', 3], ['quả dâu', 'strawberry', 3], ['quả bưởi', 'pomelo', 2], ['quả xoài', 'mango', 2]].map(([text, image, want]) => ({ text, image, want })) })) },
  { id: 'sort', type: 'game', template: 'sort-baskets', instruction: w('Con xếp mỗi thẻ vào đúng giỏ nhé.'), ...h, baskets: [{ id: 'x', text: 'Con vật sống ở trên', image: 'cow' }, { id: 'y', text: 'Đồ chơi của các bạn', image: 'teddy' }, { id: 'z', text: 'Nghiêng nghiêng nha' }], items: ['nghiêng nghiêng', 'trường của em nè', 'con trâu', 'WWWWWWWW', '123 + 456 = 579', 'quả', 'bươm bướm', 'chuồn chuồn', 'ô'].map((text, n) => ({ id: `b${n}`, ...MATH, thing: w(text), basket: 'xyz'[n % 3] })) },
  { id: 'path', type: 'game', template: 'treasure-path', instruction: w('Con tìm đường tới kho báu nhé.'), ...h, items: three(n => ({ id: `c${n}`, ...MATH, prompt: w('Con đi qua các ô có chữ được viết bằng chữ in hoa nhé'), start: w('NGHIÊNG'), steps: ['HƯƠU CAO', 'MƯỜI MỘT', 'NGHIÊNGG', '100 + 25'].map((r, k) => ({ right: w(r), wrong: [w(`nghiêng${k}`), w(`mươi ${k}${k}`)] })) })) },
  { id: 'odd', type: 'game', template: 'odd-one-out', instruction: w('Bạn nào đi lạc? Con chạm vào bạn đó nhé.'), ...h, items: three(n => ({ id: `d${n}`, ...MATH, prompt: w('Trong các từ dưới đây, từ nào không cùng nhóm với các từ còn lại?'), things: ['chuồn chuồn', 'nghiêng ngả', '10 + 25 = 35', 'bươm bướm', 'con châu chấu'.slice(0, 12)].map(x => w(x)), odd: '10 + 25 = 35', reasons: ['Vì đó là một phép tính, còn các từ kia đều nói về con vật.', 'Vì đó là tên của một con vật, còn các từ kia là phép tính.', 'Vì đó là từ dài nhất trong tất cả các từ ở trên màn hình.'], reason: 'Vì đó là một phép tính, còn các từ kia đều nói về con vật.' })) },
  { id: 'scale', type: 'game', template: 'balance-scale', instruction: w('Con thêm hoặc bớt dưa hấu ở bên phải để cân thăng bằng nhé.'), ...h, items: three(n => ({ id: `e${n}`, ...MATH, prompt: w('Bên trái có hai rổ, bên phải mới có một rổ thôi'), image: 'pomelo', unit: 'quả bưởi da xanh', left: n ? [5, 5] : [1, 1], right: n ? 8 : 10 })) },
  { id: 'train', type: 'game', template: 'missing-piece', instruction: w('Con tìm toa tàu còn thiếu nhé.'), ...h, items: three(n => ({ id: `f${n}`, ...MATH, prompt: w('Toa nào còn thiếu để thành một câu đúng?'), image: 'kite', cells: ['Nghiêng', 'cánh', 'NGHIÊNGG', 'bay', 'mênh', 'mông'].map(x => w(x)), gap: 2, others: ['MƯƠI HAI', 'thả diều', 'ơi'].map(x => w(x)) })) },
  { id: 'catch', type: 'game', template: 'catch-by-ear', instruction: w('Con nghe rồi chạm đúng bong bóng nhé.'), ...h, things: ['NGHIÊNGG', 'MƯƠI HAI', 'thả diều', '12 + 345', 'bò', '1000'].map(x => w(x)), items: ['bò', '1000', 'NGHIÊNGG', 'thả diều'].map((x, n) => ({ id: `g${n}`, ...MATH, prompt: w(x), answer: x })) },
] as unknown as typeof VI_GAMES;
for (const [k, [width, height]] of ([[320, 568], [375, 667], [667, 375], [1024, 768]] as const).entries()) for (const [part, games] of [FULL.slice(0, 2), FULL.slice(2, 4), FULL.slice(4)].entries()) test(`the fullest games fit at ${width}px, part ${part + 1}`, async ({ page }) => {
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2); await signInAs(page, LEARNERS.at(-19 - k * 3 - part)!);
  const child = (await api(page, 'GET', '/me')).me.id as string, lesson = lessonWith('math-g1-ten', games);
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${lesson.id}`);
  for (let i = 0; i < games.length; i++) await playStop(page, lesson, i, { wrong: true, look: async name => { await page.screenshot({ path: `test-results/look/fullgame-${width}-${part + 1}-${name}.png`, fullPage: true }); await fits(page, name); await nothingCut(page, name); } });
});

const SIZES = [['vi', 320, 568], ['vi', 375, 667], ['en', 375, 667], ['vi', 667, 375], ['vi', 768, 1024], ['vi', 1440, 900], ['en', 1440, 900]] as const;
for (const [k, [which, width, height]] of SIZES.entries()) for (const [half, lesson] of LESSONS[which].entries()) test(`the newer games can be played in ${which} at ${width}px, part ${half + 1}`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2); await signInAs(page, LEARNERS.at(-5 - k * 2 - half)!);
  const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${lesson.id}`);
  for (const [i, stop] of lesson.stops.entries()) {
    const name = stop.activities[0]!.type === 'game' ? (stop.activities[0] as { template: string }).template : 'finish';
    await playStop(page, lesson, i, { wrong: true, look: async part => { await page.screenshot({ path: `test-results/look/game-${which}-${width}-${name}-${part.split('-')[1]}.png`, fullPage: true }); await fits(page, `${name} ${part}`); await nothingCut(page, `${name} ${part}`); } });
  }
  await expect(page.locator('.player')).toHaveCount(0);
});

/** Opens one made-up lesson that begins with this game. */
async function open(page: Page, k: number, game: (typeof VI_GAMES)[number]) {
  await page.setViewportSize({ width: 768, height: 1024 }); await signInAs(page, LEARNERS.at(-1 - k)!);
  const child = (await api(page, 'GET', '/me')).me.id as string, lesson = lessonWith('math-g1-ten', [game, gameOf(VI_GAMES, game.template === 'odd-one-out' ? 'missing-piece' : 'odd-one-out')]);
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${lesson.id}`); await page.locator('.cta').click();
}
const said = async (page: Page) => (await heard(page)).filter(h => h.whole).map(h => h.text);

test('a thing can be dragged into its basket; dropped beside the baskets it goes back', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 0, gameOf(VI_GAMES, 'sort-baskets'));
  const card = page.locator('.sort-card'), count = page.locator('.stage .count'), move = async (to: Locator) => { const a = (await card.boundingBox())!, b = (await to.boundingBox())!; await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 }); await page.mouse.up(); };
  await move(page.getByRole('heading', { level: 1 })); await expect(count).toHaveText('Còn 6 thẻ'); await expect(page.locator('.feedback.show')).toHaveCount(0);
  const small = ['3', '2 + 2', '1'].includes((await card.textContent())!); await move(page.locator('.sort-basket').nth(small ? 0 : 1)); await expect(count).toHaveText('Còn 5 thẻ');
});
test('the last tile of a path is read before the praise', async ({ page }) => {
  await pretendVoice(page, 8); await open(page, 1, gameOf(VI_GAMES, 'treasure-path'));
  for (const n of ['4', '6', '8', '10']) await page.locator('.now').getByRole('button', { name: n, exact: true }).click();
  await expect.poll(() => said(page)).toContain('Con tới kho báu rồi!'); const all = await said(page);
  expect(all[all.indexOf('Con tới kho báu rồi!') - 1]).toBe('10');
});
test('what has to be heard is not written down, and can be heard again', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 2, gameOf(VI_GAMES, 'catch-by-ear'));
  await expect.poll(() => said(page)).toContain('Số bảy'); expect(await page.locator('.task').innerText()).not.toContain('Số bảy');
  await forget(page); await page.getByRole('button', { name: 'Nghe lại' }).click(); await expect.poll(() => said(page)).toEqual(['Số bảy']);
});
test('the scale moves only when it is asked, and an empty basket is no mistake', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 3, gameOf(VI_GAMES, 'balance-scale'));
  const level = () => page.locator('.scales').evaluate(e => getComputedStyle(e).getPropertyValue('--tilt').trim());
  await page.getByRole('button', { name: 'Thêm 1 quả cam' }).click(); expect(await level()).toBe('0');
  await page.getByRole('button', { name: 'Cân thử' }).click(); await expect(page.locator('.feedback.hint')).toHaveText('Bên trái nặng hơn.'); expect(await level()).toBe('-2');
  await page.getByRole('button', { name: 'Thêm 1 quả cam' }).click(); expect(await level()).toBe('0'); await expect(page.locator('.feedback.show')).toHaveCount(0);
});
/** Both taps come from the clock of the page, so a busy computer does not turn them into two answers. */
const tapTwice = (what: Locator, apart: number) => what.evaluate((e: HTMLElement, apart) => new Promise<void>(done => { e.click(); setTimeout(() => { e.click(); done(); }, apart); }), apart);
test('two quick taps are one answer: the next thing waits for its own', async ({ page }) => {
  const game = gameOf(VI_GAMES, 'sort-baskets') as Extract<(typeof VI_GAMES)[number], { template: 'sort-baskets' }>, count = page.locator('.stage .count');
  await pretendVoice(page, .2); await open(page, 38, game);
  for (let left = game.items.length; left > 0; left--) {
    await expect(count).toHaveText(`Còn ${left} thẻ`); const name = await page.locator('.sort-card').getAttribute('aria-label') ?? await page.locator('.sort-card').textContent(), right = game.baskets.findIndex(b => b.id === game.items.find(i => i.thing.text === name)!.basket);
    const basket = page.locator('.sort-basket').nth(right); await expect(basket).toBeEnabled(); await tapTwice(basket, left % 2 ? 80 : 350);
    await expect(count).toHaveText(left > 1 ? `Còn ${left - 1} thẻ` : 'Xếp xong rồi!'); await expect(page.locator('.feedback.hint')).toHaveCount(0);
  }
});
test('two quick taps on "weigh" are one try', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 39, gameOf(VI_GAMES, 'balance-scale')); const weigh = page.getByRole('button', { name: 'Cân thử' });
  await tapTwice(weigh, 150); await expect(page.locator('.feedback.hint')).toHaveText('Bên trái nặng hơn.');
  await weigh.click(); await expect(page.locator('.feedback.hint')).not.toHaveText('Bên trái nặng hơn.'); // a second try later brings the next hint
});
test('the right reason is read to its end before the praise', async ({ page }) => {
  await pretendVoice(page, 8); const game = gameOf(VI_GAMES, 'odd-one-out') as Extract<(typeof VI_GAMES)[number], { template: 'odd-one-out' }>, q = game.items[0]!; await open(page, 40, game);
  await page.locator('.odd-card').and(page.getByRole('button', { name: q.odd, exact: true })).click(); await page.locator('.reason').and(page.getByRole('button', { name: q.reason, exact: true })).click();
  await expect.poll(async () => (await said(page)).slice(-3)).toEqual(expect.arrayContaining([q.reason, 'Đúng rồi!'])); const all = await said(page); expect(all[all.lastIndexOf('Đúng rồi!') - 1]).toBe(q.reason);
});
