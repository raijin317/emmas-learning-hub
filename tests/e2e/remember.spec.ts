/* What a child did is never lost, never counted twice, and always read to the end. */
import { expect, type Page } from '@playwright/test';
import { LEARNERS, PARENT } from './accounts.ts';
import { sentencesOf } from '../../apps/web/src/learn/spoken.ts';
import { api, forget, goOn, heard, lessonOf, playStop, pretendVoice, signInAs, solve, test, WAV } from './play.ts';
import { stepsOf } from '../../apps/web/src/learn/steps.ts';

const FIRST = 16; // the ones before study in learn.spec.ts
const kid = LEARNERS.slice(FIRST), MATH = 'math-g1-market', VIET = 'vi-pre-ferry', ENG = 'en-g1-farm';
const saved = async (page: Page, id: string) => { const r = await api(page, 'GET', `/student/lessons/${id}`); return { finished: r.finished as boolean, done: (r.round?.done ?? []) as string[], answers: (r.round?.answers ?? []).map((a: { item: string; retries: number }) => [a.item, a.retries]) as [string, number][] }; };
/** Puts a child further along the road, without playing every stop. */
async function walk(page: Page, id: string, stops: number) {
  const { me } = await api(page, 'GET', '/me'), now = Date.now();
  expect(await api(page, 'PUT', `/student/rounds/${crypto.randomUUID()}`, { child: me.id, lesson: id, sentAt: now, startedAt: now, at: now, seconds: 60, stop: null, done: lessonOf(id).stops.slice(0, stops).map(s => s.id), tries: {}, answers: [], finished: stops === lessonOf(id).stops.length })).toMatchObject({ ok: true });
}
const start = async (page: Page, who: number, id: string, stops = 0, pace = 1) => { await pretendVoice(page, pace); await signInAs(page, kid[who]!); if (stops) await walk(page, id, stops); await page.goto(`/student/lesson/${id}`); await expect(page.locator('.trip')).toBeVisible(); };
const badges = async (page: Page) => (await api(page, 'GET', '/student/home')).badges.length as number;
const step = (id: string, stop: number, n = 0) => stepsOf(lessonOf(id).stops[stop]!)[n]!;

test('leaving in the middle of a stop and coming back counts every question once', async ({ page }) => {
  await start(page, 0, VIET, 2);
  await page.locator('.cta').click();
  await solve(page, step(VIET, 2), true);
  await page.getByRole('button', { name: 'Về bản đồ' }).click();
  await expect(page.locator('.stop.done')).toHaveCount(2);
  await page.locator('.cta').click();
  await solve(page, step(VIET, 2), true); await goOn(page); await solve(page, step(VIET, 2, 1)); await goOn(page);
  await expect(page.locator('.stop.done')).toHaveCount(3);
  await expect.poll(() => saved(page, VIET)).toEqual({ finished: false, done: ['s1', 's2', 's3'], answers: [['hear-1', 1], ['join-1', 0], ['join-2', 0], ['join-3', 0]] });
});

test('lessons keep their place on the road, and any of them can be chosen first', async ({ page }) => {
  await pretendVoice(page, 1); await signInAs(page, kid[26]!); await page.locator('.isle').first().waitFor(); const TEN = 'math-g1-ten';
  const names = [lessonOf(MATH).title, lessonOf(TEN).title], road = async (here: number) => {
    await expect(page.locator('.isle .name')).toHaveText(names); await expect(page.locator('.isle .num')).toHaveText(['1', '2']);
    await expect(page.locator('.isle').nth(here)).toHaveClass(/here/); await expect(page.locator('.isle.here')).toHaveCount(1); await expect(page.locator('.guide .bubble')).toContainText(names[here]!);
  };
  await road(0);
  await page.locator('.land').nth(1).click(); await expect(page).toHaveURL(new RegExp(`/student/lesson/${TEN}$`)); await expect(page.locator('.trip')).toBeVisible();
  await walk(page, TEN, 3); await page.goto('/student'); await road(1); // the guide waits where the child is studying
  await walk(page, TEN, lessonOf(TEN).stops.length); await page.goto('/student'); await road(0); await expect(page.locator('.land').nth(1)).toHaveAccessibleName(/8 trên 8 chặng/);
  await expect(page.locator('.road path[stroke="#FFD468"]')).toHaveCount(0); // no lesson behind the first one was walked past
  await walk(page, MATH, lessonOf(MATH).stops.length); await page.goto('/student'); await expect(page.locator('.isle .num')).toHaveText(['1', '2']); await expect(page.locator('.isle.here')).toHaveCount(0); await expect(page.locator('.road path[stroke="#FFD468"]')).toHaveCount(1);
});

test('after a reload the child stands where it stopped', async ({ page }) => {
  await start(page, 1, MATH);
  for (let i = 0; i < 3; i++) await playStop(page, lessonOf(MATH), i);
  await page.reload();
  await expect(page.locator('.stop.done')).toHaveCount(3);
  await expect(page.locator('.stop.here')).toHaveAccessibleName(/Chặng 4, Học: Ếch nhảy tiếp/);
  await page.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 3 trên 8 chặng' })).toBeVisible();
});

test('without a network the lesson goes on, and everything arrives when the network is back', async ({ page, context }) => {
  await start(page, 2, MATH, 2);
  await context.setOffline(true);
  for (let i = 2; i < 5; i++) await playStop(page, lessonOf(MATH), i, { wrong: i === 2 });
  await page.getByRole('button', { name: 'Về trang chủ' }).click();
  await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 5 trên 8 chặng' })).toBeVisible();
  await context.setOffline(false);
  await expect.poll(() => saved(page, MATH)).toEqual({ finished: false, done: ['s1', 's2', 's3', 's4', 's5'], answers: [['add-1', 1], ['fill-1', 0]] });
});

test('answers given without a network survive closing the page', async ({ page, context }) => {
  await start(page, 3, MATH, 2);
  await page.route('**/api/student/rounds/**', r => r.abort('internetdisconnected'));
  await playStop(page, lessonOf(MATH), 2);
  await page.close();
  const later = await context.newPage(); await pretendVoice(later); await signInAs(later, kid[3]!); await later.goto(`/student/lesson/${MATH}`); // closing the page also ended the visit
  await expect(later.locator('.stop.done')).toHaveCount(3);
  await expect.poll(() => saved(later, MATH)).toEqual({ finished: false, done: ['s1', 's2', 's3'], answers: [['add-1', 0]] });
});

test('the third badge brings a trophy, in the language of the lesson; doing it again brings nothing', async ({ page }) => {
  await pretendVoice(page); await signInAs(page, kid[4]!); await walk(page, MATH, 8); await walk(page, VIET, 8); await walk(page, ENG, 7);
  await page.goto(`/student/lesson/${ENG}`); await page.locator('.cta').click();
  const party = page.getByRole('dialog', { name: 'You won a trophy!' });
  await expect(party).toContainText('Bronze trophy "Grandma\'s garden"');
  await expect(party.locator('.medal')).toHaveCount(3);
  await expect.poll(async () => (await heard(page)).at(-1)).toMatchObject({ text: 'You finished 3 lessons.', lang: 'en-US' }); expect((await heard(page)).at(-2)).toMatchObject({ text: "You won the Grandma's garden trophy!", whole: true });
  await page.screenshot({ path: 'test-results/look/cup-party.png' });
  await party.getByRole('button', { name: 'Hooray!' }).click();
  await goOn(page);
  const purse = page.getByRole('link', { name: /9 stars, 1 trophy|9 sao, 1 cúp/ });
  await expect(purse).toBeVisible(); expect(await badges(page)).toBe(3);

  await page.goto(`/student/lesson/${ENG}`); await page.getByRole('button', { name: 'Play again' }).click();
  await expect(page.locator('.stop.done')).toHaveCount(0);
  await walk(page, ENG, 7); await page.reload(); await page.locator('.cta').click();
  await expect(page.getByText('Your badge')).toBeVisible(); await expect(page.locator('.go')).toBeEnabled();
  await page.waitForTimeout(2000); await expect(page.getByRole('dialog')).toHaveCount(0);
  await goOn(page); await expect(purse).toBeVisible(); expect(await badges(page)).toBe(3);

  await purse.click();
  await expect(page.getByRole('heading', { name: 'Tủ cúp của Bông' })).toBeVisible();
  await expect(page.locator('.shelf .won')).toHaveCount(1);
  await page.screenshot({ path: 'test-results/look/cabinet.png', fullPage: true });
  await page.locator('.shelf .won').click(); await page.getByRole('button', { name: 'Mở lại lúc nhận cúp' }).click();
  await expect(page.getByRole('dialog', { name: 'Cúp của con' })).toBeVisible();
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('looking back at a finished stop changes nothing', async ({ page }) => {
  await start(page, 5, MATH, 3);
  await page.locator('.stop.done').nth(2).click(); await solve(page, step(MATH, 2), true); await goOn(page);
  await expect(page.locator('.stop.done')).toHaveCount(3);
  expect((await saved(page, MATH)).answers).toEqual([]);
  await page.locator('.stop.later').first().click(); await expect(page.locator('.bubble')).toHaveText(/Mình đi tới đây sau nhé/);
  await page.goto(`/student/lesson/${MATH}/s8`); await expect(page).toHaveURL(new RegExp(`${MATH}$`));
  await page.goto('/student/lesson/khong-co'); await expect(page.getByRole('alert')).toHaveText(/không còn ở đây/);
  await page.getByRole('button', { name: 'Về trang chủ' }).click(); await expect(page.locator('.kid.home')).toBeVisible();
});

test('a brother or sister who signs in on the same tablet never gets these answers', async ({ page, context }) => {
  await start(page, 6, MATH, 2);
  const rounds = '**/api/student/rounds/**'; await context.route(rounds, r => r.abort('internetdisconnected')); // in both tabs, or the second one would send the answer while its own child is still signed in
  await page.locator('.cta').click(); await solve(page, step(MATH, 2));
  const other = await context.newPage(), become = async (who: { username: string; password: string }) => { await other.goto('/student'); await api(other, 'POST', '/logout'); await api(other, 'POST', '/login', { role: 'student', ...who }); await other.goto('/student'); await expect(other.locator('.kid.home')).toBeVisible(); };
  await pretendVoice(other); await become(kid[7]!);
  await context.unroute(rounds); await page.evaluate(() => { dispatchEvent(new Event('online')); });
  await expect(page.locator('.kid.home')).toBeVisible(); await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 0 trên 8 chặng' })).toBeVisible(); // the home of the other child
  expect(await saved(other, MATH)).toEqual({ finished: false, done: [], answers: [] });
  await page.close();
  await become(kid[6]!);
  await expect.poll(() => saved(other, MATH)).toEqual({ finished: false, done: ['s1', 's2'], answers: [['add-1', 0]] });
});

test('the same lesson in two tabs without a network: what both did arrives', async ({ page, context }) => {
  await start(page, 15, MATH, 2);
  const two = await context.newPage(); await pretendVoice(two); await two.goto(`/student/lesson/${MATH}`); await expect(two.locator('.stop.done')).toHaveCount(2);
  const rounds = '**/api/student/rounds/**'; await context.route(rounds, r => r.abort('internetdisconnected'));
  for (let i = 2; i < 8; i++) await playStop(page, lessonOf(MATH), i);
  await two.locator('.cta').click(); await solve(two, step(MATH, 2), true); // the older tab goes on from where it was
  await context.unroute(rounds); await page.evaluate(() => { dispatchEvent(new Event('online')); });
  await expect.poll(() => saved(page, MATH)).toMatchObject({ finished: true }); expect(await badges(page)).toBe(1);
  await two.goto('/student'); await expect(two.getByRole('button', { name: /Phiên chợ của bà, 8 trên 8 chặng/ })).toBeVisible();
});
test('the road was left open on a second device: starting there goes on where the child is', async ({ page, context, browser }) => {
  await start(page, 22, MATH);
  const tablet = await browser.newContext({ reducedMotion: 'reduce' }), two = await tablet.newPage(), tab = await context.newPage();
  await start(two, 22, MATH); await pretendVoice(tab); await tab.goto(`/student/lesson/${MATH}`); await expect(tab.locator('.trip')).toBeVisible();
  for (let i = 0; i < 3; i++) await playStop(page, lessonOf(MATH), i);
  await expect.poll(async () => (await saved(page, MATH)).done).toEqual(['s1', 's2', 's3']); const before = await saved(page, MATH); // the last stop may still be on its way to the server
  await expect(two.locator('.stop.done')).toHaveCount(0); await playStop(two, lessonOf(MATH), 0);
  await expect(two.locator('.stop.done')).toHaveCount(3); expect(await saved(two, MATH)).toEqual(before); // nothing is lost, and the road knows
  await playStop(two, lessonOf(MATH), 3); await expect.poll(async () => (await saved(page, MATH)).done).toEqual(['s1', 's2', 's3', 's4']);
  await expect(tab.locator('.stop.done')).toHaveCount(0); await tab.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); });
  await expect(tab.locator('.stop.done')).toHaveCount(4); // coming back to the tab is enough
  await tablet.close();
});
test('a page of one child never shows the lesson or the home of another who has signed in since', async ({ page, context }) => {
  await pretendVoice(page); await signInAs(page, kid[23]!);
  const lessons = '**/api/student/lessons/**', mark = () => page.evaluate(() => { document.title = 'old page'; }), reopened = () => expect.poll(() => page.evaluate(() => [document.title === 'old page', location.pathname]).catch(() => null)).toEqual([false, '/student']);
  await page.route(lessons, r => r.abort('internetdisconnected')); await page.locator('.land').first().click(); await expect(page.getByRole('alert')).toBeVisible();
  const other = await context.newPage(), become = async (who: { username: string; password: string }) => { await other.goto('/login/student'); await api(other, 'POST', '/logout'); await api(other, 'POST', '/login', { role: 'student', ...who }); };
  await pretendVoice(other); await become(kid[24]!); await walk(other, MATH, 2);
  await mark(); await page.unroute(lessons); await page.getByRole('button', { name: 'Thử lại' }).click(); await reopened();
  await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 2 trên 8 chặng' })).toBeVisible(); // now it is the home of the other child
  await become(kid[23]!); await mark(); await page.locator('.stars').click(); await reopened();
  await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 0 trên 8 chặng' })).toBeVisible();
});
test('a parent signs in in another tab: the page of the child follows and does not blame the network', async ({ page, context }) => {
  await pretendVoice(page); await signInAs(page, kid[25]!);
  const other = await context.newPage(); await other.goto('/login/parent'); await api(other, 'POST', '/logout'); await api(other, 'POST', '/login', { role: 'parent', username: PARENT.username, password: PARENT.password });
  await page.locator('.land').first().click(); await expect(page).toHaveURL(/\/parent$/); await expect(page.getByRole('alert')).toHaveCount(0);
});
test('on a tablet whose clock is a day slow a lesson can be done again', async ({ page }) => {
  await page.addInitScript(() => { const now = Date.now; Date.now = () => now() - 864e5; });
  await start(page, 16, VIET, 8); await page.locator('.cta').click(); await expect(page.locator('.stop.done')).toHaveCount(0);
  for (let i = 0; i < 2; i++) await playStop(page, lessonOf(VIET), i);
  await page.reload(); await expect(page.locator('.stop.done')).toHaveCount(2);
});
test('a save that hangs keeps nobody waiting, also not the next child', async ({ page }) => {
  await start(page, 17, MATH); const free: (() => void)[] = []; await page.route('**/api/student/rounds/**', async r => { await new Promise<void>(ok => { free.push(ok); }); await r.continue().catch(() => {}); });
  await playStop(page, lessonOf(MATH), 0);
  await page.getByRole('button', { name: 'Về trang chủ' }).click(); await expect(page.getByRole('button', { name: 'Phiên chợ của bà, 1 trên 8 chặng' })).toBeVisible();
  await page.goto(`/student/lesson/${VIET}`); await expect(page.locator('.trip')).toBeVisible();
  await page.getByRole('button', { name: 'Về trang chủ' }).click(); await page.getByRole('button', { name: 'Thoát' }).click(); await signInAs(page, kid[18]!);
  free.forEach(f => f()); await page.waitForTimeout(1500);
  await expect(page.locator('.kid.home')).toBeVisible(); expect((await api(page, 'GET', '/student/home')).open).toEqual({});
});
test('the home opens at the subject the child has just studied', async ({ page }) => {
  await start(page, 19, ENG); await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: 'English' })).toHaveAttribute('aria-current', 'page');
});
test('the hints of a bridge fit what the round asks for', async ({ page }) => {
  const TEN = 'math-g1-ten', planks = async (list: string[]) => { for (const p of list) await page.locator('.tray .word-tile', { hasText: new RegExp(`^${p}$`) }).click(); };
  await start(page, 20, TEN, 5); await page.locator('.cta').click();
  for (const row of [['2', '4', '7'], ['3', '5', '6', '9']]) { await planks(row); await expect(page.locator('.feedback')).toBeEmpty({ timeout: 6000 }); }
  await planks(['1', '4', '8', '10']); await expect(page.locator('.feedback.hint')).toBeVisible();
  await expect(page.locator('.tray .word-tile')).toHaveCount(4); await planks(['1', '4', '8', '10']);
  await expect(page.locator('.feedback.hint')).toHaveText('Con tìm số lớn nhất và đặt trước nhé.');
});

/* ---------- the voice ---------- */
test('the last thing a child touches is read to the end before the praise', async ({ page }) => {
  await start(page, 8, MATH, 0, 12);
  const check = async (id: string, stop: number, n: number, act: () => Promise<void>, want: [string, string]) => {
    await page.goto(`/student/lesson/${id}/s${stop + 1}`); await expect(page.locator('.player')).toBeVisible();
    if (n) { await page.evaluate(() => { window.voicePace = 1; }); for (let i = 0; i < n; i++) { await solve(page, step(id, stop, i)); await goOn(page); } await page.evaluate(() => { window.voicePace = 12; }); }
    await act();
    const lines = [want[0], ...sentencesOf(want[1], 'vi-VN')]; // a long line is played sentence by sentence
    await expect.poll(async () => (await heard(page)).slice(-lines.length).map(h => [h.text, h.whole]), { message: `${id} ${stop}`, timeout: 8000 }).toEqual(lines.map(t => [t, true]));
  };
  await check(MATH, 0, 0, () => solve(page, step(MATH, 0)), ['bốn', 'Bốn quả cam. Con đếm đủ rồi!']);
  await walk(page, MATH, 3);
  await check(MATH, 3, 0, () => solve(page, step(MATH, 3)), ['chín', 'Bảy, tám, chín. Sáu thêm ba là chín.']);
  await check(VIET, 0, 0, () => solve(page, step(VIET, 0)), ['cá', 'Con đã tìm đủ: bà, bé, đò, cò, cá.']);
  await walk(page, VIET, 1);
  await check(VIET, 1, 0, () => solve(page, step(VIET, 1)), ['nhỏ', 'Con đã đọc đủ 7 từ!']);
  await walk(page, VIET, 4);
  await check(VIET, 4, 0, () => solve(page, step(VIET, 4)), ['to', 'Cò có cá to. Con xếp đúng rồi!']);
});

test('every round of the boat reads its own task', async ({ page }) => {
  await start(page, 9, ENG, 5); const boat = step(ENG, 5).activity; if (boat.type !== 'game' || boat.template !== 'load-the-boat') throw new Error('the lesson has changed');
  await page.locator('.cta').click();
  for (const [i, q] of boat.items.entries()) {
    await expect(page.locator('.goal')).toContainText(q.prompt.text);
    await expect.poll(async () => (await heard(page)).at(-1)?.text).toBe(q.prompt.text);
    for (const button of ['.goal .listen', '.ask .listen']) { await forget(page); await page.locator(button).click(); await expect.poll(async () => (await heard(page)).map(h => h.text)).toEqual(button.startsWith('.ask') ? [boat.instruction.text, q.prompt.text] : [q.prompt.text]); }
    if (q.mode === 'pick') for (const g of q.goal) await page.locator('.crates').getByRole('button', { name: g, exact: true }).click();
    await page.locator('.run').click(); await expect(page.locator('.feedback.good')).toBeVisible();
    if (i < 2) await expect(page.locator('.feedback.good')).toHaveCount(0, { timeout: 8000 });
  }
});

test('sentences and the passage can be left before they are read to the end', async ({ page }) => {
  await start(page, 10, VIET, 3, 20);
  await page.locator('.cta').click();
  await expect(page.locator('.go')).toBeDisabled();
  await page.getByRole('button', { name: 'Nghe câu' }).click(); await page.getByRole('button', { name: 'Câu tiếp' }).click(); await page.getByRole('button', { name: 'Câu tiếp' }).click();
  await forget(page); await page.waitForTimeout(400); expect(await heard(page)).toEqual([]);
  await goOn(page); await expect(page.locator('.stop.done')).toHaveCount(4);
  await walk(page, VIET, 5); await page.goto(`/student/lesson/${VIET}/s6`);
  await expect(page.locator('.go')).toBeEnabled();
  await page.getByRole('button', { name: 'Nghe cả đoạn' }).click(); await expect(page.locator('.sent.now')).toHaveCount(1); await expect(page.locator('.syl.hot')).toHaveCount(1);
  await page.getByRole('button', { name: 'Con tự đọc' }).click(); await expect(page.locator('.sent.now, .syl.hot')).toHaveCount(0);
  await forget(page); await page.locator('.syl').first().click(); await page.waitForTimeout(200); expect(await heard(page)).toEqual([]);
  await page.getByRole('button', { name: 'Con tự đọc' }).click();
  await page.locator('.syl', { hasText: /^và$/ }).click(); await expect(page.locator('.feedback')).toHaveText('và: nối hai người, hai vật với nhau. Bà và bé.');
  await goOn(page); await expect(page.locator('.stop.done')).toHaveCount(6);
});
test('the whole passage is read sentence by sentence, then the button beats', async ({ page }) => {
  await start(page, 11, VIET, 5); await page.locator('.cta').click(); await expect.poll(async () => (await heard(page)).length).toBeGreaterThan(0);
  await forget(page); await page.getByRole('button', { name: 'Nghe cả đoạn' }).click();
  await expect(page.locator('.go.ready')).toBeVisible();
  expect((await heard(page)).map(h => [h.text, h.whole])).toEqual([['Bà và bé đi đò.', true], ['Cò có cá to.', true], ['Bé có cá nhỏ.', true]]);
});

test('without recordings for the language the child is told, and the lesson still works', async ({ page }) => {
  await pretendVoice(page, 1, ['*vi']); await signInAs(page, kid[12]!);
  await expect(page.getByRole('note')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tiếng Anh' }).click(); await expect(page.locator('.bubble')).toContainText('Animals on the farm'); await expect(page.getByRole('note')).toHaveCount(0); expect(await heard(page)).toEqual([]); // nothing is read here, so nothing is missing
  await page.goto(`/student/lesson/${ENG}`); await expect(page.getByRole('note')).toHaveText(/Ask your parents/); for (let i = 0; i < 2; i++) await playStop(page, lessonOf(ENG), i);
  expect((await heard(page)).filter(h => h.lang.startsWith('en'))).toEqual([]);
  await expect(page.locator('.stop.done')).toHaveCount(2);
});
test('sound off stays off, and the name of the child is never read', async ({ page }) => {
  await start(page, 13, MATH); await page.getByRole('button', { name: 'Tắt tiếng' }).click(); await forget(page);
  await playStop(page, lessonOf(MATH), 0); await page.reload(); await expect(page.getByRole('button', { name: 'Bật tiếng' })).toBeVisible(); expect(await heard(page)).toEqual([]);
  await page.getByRole('button', { name: 'Bật tiếng' }).click(); await page.goto('/student'); await expect(page.locator('.isle').first()).toBeVisible();
  await page.goto('/student/trophies'); await expect.poll(async () => (await heard(page)).length).toBeGreaterThan(0);
  expect(JSON.stringify(await heard(page))).not.toContain('Bông');
});

test('the own recording of a lesson comes before that of the website; one that hangs or is missing blocks nothing', async ({ page }) => {
  const lesson = structuredClone(lessonOf(MATH)), ask = lesson.stops[0]!.activities[0]!.instruction; ask.audio = 'f'.repeat(64);
  let how: 'good' | 'missing' | 'hangs' = 'good', played = 0;
  await page.route('**/api/audio/**', async r => { played++; if (how === 'good') await r.fulfill({ body: WAV, contentType: 'audio/wav' }); else if (how === 'missing') await r.fulfill({ status: 404, json: {} }); });
  await page.route('**/api/student/lessons/*', async r => { const a = await r.fetch(); await r.fulfill({ json: { ...await a.json(), lesson } }); });
  await start(page, 21, MATH); await forget(page); await page.locator('.cta').click();
  await expect.poll(() => played).toBe(1); await page.waitForTimeout(1500); expect(await heard(page)).toEqual([]);
  /* Without it the line is silent. Whatever the child touches next is heard, and the stop can be finished. */
  const listen = page.getByRole('button', { name: 'Nghe hướng dẫn' }), speaking = () => page.evaluate(() => document.body.classList.contains('speaking'));
  how = 'missing'; for (let n = 2; n <= 5; n++) { await listen.click(); await expect.poll(() => played).toBeGreaterThanOrEqual(n); await page.waitForTimeout(200); expect(await speaking()).toBe(false); expect(await heard(page)).toEqual([]); }
  how = 'hangs'; await listen.click(); await page.waitForTimeout(4500); expect(await speaking()).toBe(false); await solve(page, step(MATH, 0)); await expect.poll(async () => (await heard(page)).length).toBeGreaterThan(0); await goOn(page); await expect(page.locator('.stop.done')).toHaveCount(1);
});

test('a number can be dragged into the gap, and falls back when it is dropped elsewhere', async ({ page }) => {
  await start(page, 14, MATH, 4); await page.locator('.cta').click();
  const drag = async (text: string, x: number, y: number) => { const b = (await page.locator('.piece', { hasText: text }).boundingBox())!; await page.mouse.move(b.x + 30, b.y + 30); await page.mouse.down(); await page.mouse.move(b.x + 60, b.y + 10, { steps: 4 }); await page.mouse.move(x, y, { steps: 6 }); await page.mouse.up(); };
  const slot = (await page.locator('.slot').boundingBox())!, middle = [slot.x + slot.width / 2, slot.y + slot.height / 2] as const;
  await drag('3', 20, 300); await expect(page.locator('.feedback')).toBeEmpty();
  await drag('4', ...middle); await expect(page.locator('.feedback.hint')).toBeVisible();
  await drag('3', ...middle); await expect(page.locator('.slot')).toHaveText('3'); await expect(page.locator('.feedback.good')).toBeVisible();
  await goOn(page); await expect.poll(() => saved(page, MATH)).toMatchObject({ answers: [['fill-1', 1]] });
});
