import { expect, test as base, type Page } from '@playwright/test';
import { GUESSED_KID, KID, LOCKED_KID, NEW_KID, PARENT } from './accounts.ts';

/* Every test also fails on any script error or blocked resource. */
const test = base.extend<{ problems: string[] }>({
  problems: [async ({ page }, use) => {
    const list: string[] = [];
    page.on('pageerror', e => list.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/status of (4\d\d|500)|ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(m.text())) list.push(m.text()); });
    await use(list);
    expect(list).toEqual([]);
  }, { auto: true }],
});
const signIn = async (page: Page, role: 'student' | 'parent', who: { username: string; password: string }) => {
  await page.goto(`/login/${role}`);
  await page.getByLabel('Tên đăng nhập').fill(who.username);
  await page.getByLabel('Mật khẩu').fill(who.password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
};

test('a child signs in from the front page, stays signed in after a reload, then leaves', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Học sinh/ }).click();
  await page.getByLabel('Tên đăng nhập').fill(' BI.thu ');
  await page.getByLabel('Mật khẩu').fill(KID.password);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Chào Bi!' })).toBeVisible();
  await expect(page).toHaveURL(/\/student$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Chào Bi!' })).toBeVisible();
  await page.goto('/parent');
  await expect(page).toHaveURL(/\/student$/);
  await page.getByRole('button', { name: 'Thoát' }).click();
  await expect(page).toHaveURL(/\/login\/student$/);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Chào Bi!' })).toHaveCount(0);
});
test('a child sees the lessons a parent has added, and a kind line when there are none', async ({ page }) => {
  await signIn(page, 'student', KID);
  await expect(page.getByRole('button', { name: /chặng$/ })).toHaveCount(2);
  await page.getByRole('button', { name: 'Tiếng Việt' }).click();
  await expect(page.getByRole('button', { name: 'Đi đò trên hồ, 0 trên 8 chặng' })).toBeVisible();
  await page.getByRole('button', { name: 'Tiếng Anh' }).click();
  await expect(page.getByRole('button', { name: 'Animals on the farm, 0 of 8 steps' })).toBeVisible();
  await expect(page.locator('.kid')).not.toContainText(/[ăâđêôơư]/i);
  await page.getByRole('button', { name: 'Exit' }).click();
  await signIn(page, 'student', NEW_KID);
  await expect(page.getByText('Chưa có bài ở đây')).toBeVisible();
  await expect(page.locator('.isle')).toHaveCount(0);
});
test('next time the child taps a face and only types the password', async ({ page }) => {
  await signIn(page, 'student', KID);
  await page.getByRole('button', { name: 'Thoát' }).click();
  await page.getByRole('button', { name: 'Bi', exact: true }).click();
  await expect(page.getByLabel('Mật khẩu')).toBeFocused();
  await page.keyboard.type(KID.password);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Chào Bi!' })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + document.cookie)).not.toContain(KID.password);
});
test('a parent sees the children of the family', async ({ page }) => {
  await signIn(page, 'parent', PARENT);
  await expect(page.getByRole('heading', { name: 'Chào Mẹ Thử' })).toBeVisible();
  await expect(page.getByRole('article', { name: 'Bi', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(4); // the learners of the other tests live elsewhere: they made this page too heavy to take a picture of
  await expect(page.getByText('đang tạm khóa')).toHaveCount(1);
  await page.goto('/student');
  await expect(page).toHaveURL(/\/parent$/);
});
test('kind messages for a wrong password, a locked account and too many tries', async ({ page }) => {
  await signIn(page, 'student', { ...GUESSED_KID, password: '0000' });
  await expect(page.getByRole('alert')).toHaveText(/Chưa đúng rồi/);
  await expect(page.getByLabel('Mật khẩu')).toHaveValue('');
  await signIn(page, 'student', LOCKED_KID);
  await expect(page.getByRole('alert')).toHaveText(/đang tạm khóa/);
  for (let i = 0; i < 5; i++) { await signIn(page, 'student', { ...GUESSED_KID, password: '0000' }); await expect(page.getByRole('alert')).not.toBeEmpty(); }
  await expect(page.getByRole('alert')).toHaveText(/chờ 15 phút/);
});
test('strangers are sent to the right door', async ({ page }) => {
  const kid = ['', '/trophies', '/lesson/math-g1-market', '/lesson/math-g1-market/game'], parent = ['', '/children', '/children/x', '/library', '/settings', '/edit/math-g1-market', '/lesson/math-g1-market'];
  for (const [from, to] of [...kid.map(p => [`/student${p}`, '/login/student']), ...parent.map(p => [`/parent${p}`, '/login/parent']), ['/khong-co', '/'], ['/login/khac', '/']]) { await page.goto(from!); await expect(page, from).toHaveURL(new RegExp(`${to}$`)); }
  await expect(page.locator('.par, .isle')).toHaveCount(0);
});
for (const [role, who, home, deep] of [['parent', PARENT, '.par', '/parent/library'], ['student', KID, '.kid.home', '/student']] as const) {
  test(`a ${role} who closed the browser has to sign in again, whatever address is typed`, async ({ page, context }) => {
    await signIn(page, role, who); await expect(page.locator(home)).toBeVisible();
    await page.goto(deep); await expect(page.locator(home)).toBeVisible(); // still open: no need to sign in again
    expect((await context.cookies()).filter(c => c.expires !== -1)).toEqual([]); // a browser keeps nothing after it was closed
  });
  test(`a ${role} who closed the website has to sign in again, also when the browser stayed open`, async ({ page, context }) => {
    await signIn(page, role, who); await expect(page.locator(home)).toBeVisible();
    const second = await context.newPage(); await second.goto(deep); await expect(second.locator(home)).toBeVisible(); // another tab of the same visit
    await page.close(); await second.reload(); await expect(second.locator(home)).toBeVisible(); // one tab is still open
    const cookies = await context.cookies(); expect(cookies).toHaveLength(1); await second.close();
    const later = await context.newPage(); await later.goto(deep); await expect(later).toHaveURL(new RegExp(`/login/${role}$`)); await expect(later.locator(home)).toHaveCount(0);
    await context.addCookies(cookies); await later.reload(); await expect(later).toHaveURL(new RegExp(`/login/${role}$`)); // the old sign-in is over on the server too
  });
}
test('a tab that the browser opens again later does not bring the old visit back', async ({ page }) => {
  await signIn(page, 'student', KID); await expect(page.locator('.kid.home')).toBeVisible();
  await page.goto('/robots.txt'); await page.evaluate(() => sessionStorage.setItem('emma-visit', String(Date.now() - 60_000))); // left a minute ago
  await page.goto('/student'); await expect(page).toHaveURL(/\/login\/student$/);
});
test('a closed website stays shut while there is no network', async ({ page, context }) => {
  await signIn(page, 'student', KID); await expect(page.locator('.kid.home')).toBeVisible(); await page.close();
  const later = await context.newPage(); await later.route('**/api/logout', r => r.abort('internetdisconnected')); await later.goto('/student');
  await expect(later.getByRole('alert')).toHaveText(/Chưa kết nối được/); await later.unroute('**/api/logout'); await later.getByRole('button', { name: 'Thử lại' }).click();
  await expect(later).toHaveURL(/\/login\/student$/);
});
test('when the session is over, the child is asked to sign in again', async ({ page, context }) => {
  await signIn(page, 'student', KID);
  await expect(page.getByRole('heading', { name: 'Chào Bi!' })).toBeVisible();
  await context.clearCookies();
  await page.route('**/api/me', r => r.fulfill({ json: { me: { role: 'student', id: 'x', name: 'Bi', avatar: 'turtle' } } }));
  await page.reload();
  await expect(page.getByRole('alert')).toHaveText(/đăng nhập lại để học tiếp/);
});
test('without a network the page says so and can try again', async ({ page }) => {
  await page.goto('/login/student');
  await page.getByLabel('Tên đăng nhập').fill(KID.username);
  await page.getByLabel('Mật khẩu').fill(KID.password);
  await page.route('**/api/**', r => r.abort('internetdisconnected'));
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('alert')).toHaveText(/Không có mạng/);
  await page.goto('/student');
  await expect(page.getByRole('alert')).toHaveText(/Chưa kết nối được/);
  await page.unroute('**/api/**');
  await page.getByRole('button', { name: 'Thử lại' }).click();
  await expect(page).toHaveURL(/\/login\/student$/);
});
test('pages carry the safety headers and are hidden from search engines', async ({ request }) => {
  const h = (await request.get('/')).headers();
  expect(h['content-security-policy']).toContain("default-src 'self'");
  expect(h['x-robots-tag']).toContain('noindex');
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});
for (const [w, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`fits a ${w}px screen with big enough buttons`, async ({ page }) => {
    await page.setViewportSize({ width: w, height });
    const look = async (name: string) => {
      await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('a, button, input')].filter(e => e.checkVisibility()).map(e => ({ text: e.textContent, b: e.getBoundingClientRect() })).filter(x => x.b.width < 48 || x.b.height < 48).map(x => `${x.text} ${x.b.width}x${x.b.height}`) }));
      await page.screenshot({ path: `test-results/look/${w}-${name}.png`, fullPage: true });
      expect(r, name).toEqual({ wide: 0, small: [] });
    };
    await page.goto('/'); await expect(page.getByRole('link', { name: /Học sinh/ })).toBeVisible(); await look('1-door');
    await signIn(page, 'student', KID); await expect(page.locator('.isle')).toHaveCount(2); await look('3-student');
    await page.getByRole('button', { name: 'Thoát' }).click(); await expect(page.getByRole('button', { name: 'Bi', exact: true })).toBeVisible(); await look('2-login');
    await signIn(page, 'parent', PARENT); await expect(page.getByRole('article', { name: 'Bi', exact: true })).toBeVisible(); await look('4-parent');
  });
}
