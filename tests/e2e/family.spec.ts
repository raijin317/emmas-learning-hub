/* A parent looks after the accounts of the family. */
import { expect, type Page } from '@playwright/test';
import { HOMES } from './accounts.ts';
import { api, fits, parentIn, signInAs, test } from './play.ts';

const menu = (page: Page, name: string) => page.getByRole('navigation', { name: 'Khu vực phụ huynh' }).getByRole('link', { name }).click();
const told = (page: Page, text: string | RegExp) => expect(page.locator('#toast')).toHaveText(text);
const profile = (page: Page) => page.locator('.profile');

test('add a child, write down the password, and the child can sign in', async ({ page, browser }) => {
  const { parent, kids } = HOMES[0]!;
  await parentIn(page, parent); await menu(page, 'Các con');
  await expect(profile(page)).toContainText(kids[0].username);
  await page.getByRole('button', { name: 'Thêm bé' }).click();
  const form = page.getByRole('dialog');
  await form.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(form.getByRole('alert')).toHaveText('Chưa có tên');
  await form.getByLabel('Tên của bé').fill('Đậu Đỏ');
  await expect(form.getByLabel('Tên đăng nhập')).toHaveValue(/^dau\.do\d\d$/);
  await form.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(form.getByRole('alert')).toHaveText('Chưa chọn tuổi');
  await form.getByLabel('Tuổi').selectOption('7'); await form.getByLabel('Chuồn chuồn').check();
  await form.getByLabel('Tên đăng nhập').fill(kids[1].username);
  await form.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(form.getByRole('alert')).toHaveText(/đã có người dùng/);
  await form.getByLabel('Tên đăng nhập').fill('Dau.Do.Thu');
  const old = await form.getByLabel('Mật khẩu').inputValue(); expect(old).toMatch(/^\d{4}$/);
  await expect(async () => { await form.getByRole('button', { name: 'Số khác' }).click(); expect(await form.getByLabel('Mật khẩu').inputValue()).not.toBe(old); }).toPass();
  const password = await form.getByLabel('Mật khẩu').inputValue();
  await form.getByRole('button', { name: 'Tạo tài khoản' }).click();
  await expect(form.getByRole('heading')).toHaveText('Đã tạo tài khoản cho Đậu Đỏ');
  await expect(form.locator('dd')).toHaveText(['dau.do.thu', password]);
  await form.getByRole('button', { name: 'Đã ghi lại' }).click();
  await expect(profile(page).getByRole('heading')).toHaveText('Đậu Đỏ, 7 tuổi');
  await expect(page.getByRole('button', { name: 'Đậu Đỏ, 7 tuổi' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('body').innerText()).not.toContain(password);
  const tablet = await (await browser.newContext()).newPage(); await signInAs(tablet, { username: 'dau.do.thu', password });
  expect(await api(tablet, 'GET', '/me')).toMatchObject({ me: { name: 'Đậu Đỏ', avatar: 'dragonfly' } });
});

test('change the profile, set a new password, lock and open again', async ({ page, browser }) => {
  const { parent, kids } = HOMES[1]!, tablet = await (await browser.newContext()).newPage();
  await signInAs(tablet, kids[1]); await parentIn(page, parent); await menu(page, 'Các con');
  await page.getByRole('button', { name: 'Cuội, 5 tuổi' }).click();
  await expect(page).toHaveURL(/\/parent\/children\/[\w-]+$/); await page.reload();
  await expect(profile(page).getByRole('heading')).toHaveText('Cuội, 5 tuổi');
  await page.getByRole('button', { name: 'Sửa hồ sơ' }).click();
  await page.getByLabel('Tên của bé').fill('Cuội Con'); await page.getByLabel('Tuổi').selectOption('6'); await page.getByLabel('Cá', { exact: true }).check();
  await page.getByRole('button', { name: 'Lưu' }).click();
  await told(page, 'Đã lưu hồ sơ của Cuội Con'); await expect(profile(page).getByRole('heading')).toHaveText('Cuội Con, 6 tuổi');
  expect(await api(tablet, 'GET', '/me')).toMatchObject({ me: { name: 'Cuội Con', avatar: 'fish' } });

  await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click();
  const pin = page.getByRole('dialog').getByRole('textbox'); await pin.fill('12'); await page.getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveText(/ít nhất 4 ký tự/i);
  await pin.fill('9753'); await page.getByRole('button', { name: 'Đặt lại', exact: true }).click();
  await expect(page.getByRole('dialog').locator('dd')).toHaveText([kids[1].username, '9753']);
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0);
  await tablet.reload(); await expect(tablet).toHaveURL(/\/login\/student$/);
  await signInAs(tablet, { ...kids[1], password: '9753' });

  await page.getByRole('button', { name: 'Tạm khóa' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Đóng' }).click(); await expect(page.getByText('Đang tạm khóa')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tạm khóa' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Tạm khóa' }).click();
  await told(page, 'Đã tạm khóa tài khoản của Cuội Con'); await expect(profile(page)).toContainText('Đang tạm khóa');
  await tablet.reload(); await expect(tablet).toHaveURL(/\/login\/student$/);
  await page.getByRole('button', { name: 'Mở khóa' }).click(); await expect(profile(page)).not.toContainText('Đang tạm khóa');
  await tablet.goto('/student'); await expect(tablet.getByRole('button', { name: 'Thoát' })).toBeVisible(); // no need to sign in again
});

test('the account of the parent: name, and a new password that signs out the other devices', async ({ page, browser }) => {
  const { parent } = HOMES[2]!, phone = await (await browser.newContext()).newPage();
  await parentIn(phone, parent); await parentIn(page, parent); await menu(page, 'Cài đặt');
  await expect(page.getByText(parent.username)).toBeVisible();
  await page.getByLabel('Tên hiển thị').fill('Bố Cuội'); await page.getByRole('button', { name: 'Lưu tên' }).click(); await told(page, 'Đã lưu tên hiển thị');
  const change = async (old: string, password: string, again = password) => { await page.getByLabel('Mật khẩu hiện tại').fill(old); await page.getByLabel('Mật khẩu mới', { exact: false }).first().fill(password); await page.getByLabel('Gõ lại mật khẩu mới').fill(again); await page.getByRole('button', { name: 'Đổi mật khẩu' }).click(); };
  const said = page.locator('.p-card', { hasText: 'Mật khẩu hiện tại' }).getByRole('alert');
  await change(parent.password, 'mot-hai-ba', 'mot-hai-bon'); await expect(said).toHaveText(/không giống nhau/);
  await change('sai-roi', 'mot-hai-ba'); await expect(said).toHaveText('Mật khẩu hiện tại chưa đúng.');
  await change(parent.password, 'mot-hai-ba'); await told(page, 'Đã đổi mật khẩu'); await expect(page.getByLabel('Mật khẩu hiện tại')).toHaveValue('');
  await page.reload(); await menu(page, 'Trang chủ'); await expect(page.getByRole('heading', { name: 'Chào Bố Cuội!' })).toBeVisible();
  await phone.reload(); await expect(phone).toHaveURL(/\/login\/parent$/);
  await parentIn(phone, { ...parent, password: 'mot-hai-ba' });
});

test('from the parent area to the door of the children, and out', async ({ page }) => {
  await parentIn(page, HOMES[3]!.parent);
  await page.goto('/parent/khong-co'); await expect(page).toHaveURL(/\/parent$/);
  await page.getByRole('button', { name: 'Vào khu học sinh' }).click(); await expect(page).toHaveURL(/\/login\/student$/);
  expect(await api(page, 'GET', '/me')).toEqual({ error: 'signed-out' });
  await parentIn(page, HOMES[3]!.parent); await page.getByRole('button', { name: 'Đăng xuất' }).click(); await expect(page).toHaveURL(/\/login\/parent$/);
});

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`managing the family fits a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height }); await parentIn(page, HOMES[3]!.parent);
    const look = async (name: string) => { await fits(page, name); await page.screenshot({ path: `test-results/look/family-${width}-${name}.png`, fullPage: !await page.locator('dialog[open]').count() }); };
    await expect(page.getByRole('heading', { name: 'Sen, 6 tuổi' })).toBeVisible(); await look('1-home');
    await menu(page, 'Các con'); await expect(profile(page)).toBeVisible(); await look('2-children');
    await page.getByRole('button', { name: 'Thêm bé' }).click(); await page.getByLabel('Tên của bé').fill('Bảo Ngọc'); await look('3-add'); await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Đặt lại mật khẩu' }).click(); await look('4-password'); await page.getByRole('button', { name: 'Đóng' }).click();
    await page.getByRole('button', { name: 'Tạm khóa' }).click(); await look('5-lock'); await page.getByRole('button', { name: 'Đóng' }).click();
    await menu(page, 'Cài đặt'); await expect(page.getByRole('heading', { name: 'Đổi mật khẩu' })).toBeVisible(); await look('6-settings');
  });
}
