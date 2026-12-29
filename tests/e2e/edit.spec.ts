/* A parent changes a lesson, the child studies the changed one, and the original comes back. */
import { expect, type Page } from '@playwright/test';
import { HOMES } from './accounts.ts';
import { api, fits, parentIn, pretendVoice, signInAs, test } from './play.ts';

const MATH = 'math-g1-market', told = (page: Page, text: string | RegExp) => expect(page.locator('#toast')).toHaveText(text), stop = (page: Page, n: number) => page.locator('.edit-stop').nth(n - 1), open = (page: Page, n: number) => stop(page, n).locator('summary').click();
const give = async (page: Page, ...lessons: string[]) => { const kids = (await api(page, 'GET', '/parent/students')).students as { id: string }[]; expect(await api(page, 'POST', '/parent/assignments', { lessons, students: kids.map(k => k.id) })).toMatchObject({ ok: true }); };
const save = (page: Page) => page.getByRole('button', { name: 'Lưu', exact: true }).click();

test('new words and a new answer reach the child; one button brings the original back', async ({ page, browser }) => {
  const { parent, kids } = HOMES[8]!, tablet = await (await browser.newContext()).newPage(); await pretendVoice(tablet);
  await parentIn(page, parent); await give(page, MATH); await page.getByRole('link', { name: 'Thư viện' }).click(); await page.getByRole('button', { name: 'Sửa bài Phiên chợ của bà' }).click();
  await expect(page.getByText('Đang giống bản gốc')).toBeVisible(); await expect(page.getByRole('button', { name: 'Lưu', exact: true })).toBeDisabled();
  await page.getByLabel('Tên bài', { exact: true }).fill('Chợ nhà mình'); await open(page, 3);
  const three = stop(page, 3); await expect(three.getByLabel('Câu hỏi: lời đọc', { exact: true })).toHaveValue('Năm cộng hai bằng mấy?');
  await three.getByLabel('Câu hỏi', { exact: true }).fill('4 + 2 = ?'); await expect(three.getByLabel('Câu hỏi: lời đọc', { exact: true })).toHaveValue(''); // the old spoken words went with the written ones
  await three.getByLabel('Số hình ở nhóm 1', { exact: true }).fill('4'); await three.getByLabel('Đáp án đúng: A').check();
  await expect(three.getByText('Bản gốc: 5 + 2 = ?')).toBeVisible(); await expect(three.locator('summary')).toContainText('Đã sửa 4 chỗ'); await expect(page.getByText('Có thay đổi chưa lưu')).toBeVisible();
  await page.getByRole('link', { name: 'Các con' }).click(); await page.goBack(); await expect(page.getByLabel('Tên bài', { exact: true })).toHaveValue('Chợ nhà mình'); // looking at another page loses nothing
  await save(page); await told(page, 'Đã lưu bản sửa. Các con sẽ học bản này.'); await expect(page.getByText('Đang khác bản gốc 5 chỗ')).toBeVisible();

  await signInAs(tablet, kids[0]); await tablet.goto(`/student/lesson/${MATH}`); await expect(tablet.getByRole('heading', { name: 'Chợ nhà mình' })).toBeVisible();
  const lesson = (await api(tablet, 'GET', `/student/lessons/${MATH}`)).lesson as { stops: { activities: { items: object[] }[] }[] }; expect(lesson.stops[2]!.activities[0]!.items[0]).toMatchObject({ prompt: { text: '4 + 2 = ?' }, groups: { counts: [4, 2] }, answer: 'a' });
  await page.getByRole('button', { name: 'Khôi phục bản gốc' }).click(); await page.getByRole('dialog').getByRole('button', { name: 'Khôi phục' }).click(); await told(page, 'Đã khôi phục bản gốc');
  await expect(page.getByLabel('Tên bài', { exact: true })).toHaveValue('Phiên chợ của bà'); await expect(page.getByText('Đang giống bản gốc')).toBeVisible();
  await tablet.goto(`/student/lesson/${MATH}`); await expect(tablet.getByRole('heading', { name: 'Phiên chợ của bà' })).toBeVisible();
});

test('hiding stops, a preview of the result, and a clear message for what cannot work', async ({ page }) => {
  await pretendVoice(page); await parentIn(page, HOMES[9]!.parent); await page.goto(`/parent/edit/${MATH}`); await expect(page.locator('.edit-stop')).toHaveCount(8);
  await open(page, 6); await stop(page, 6).getByLabel('Cho con học chặng này').uncheck(); await expect(stop(page, 6).locator('summary')).toContainText('Đang ẩn'); await open(page, 8); await expect(stop(page, 8).getByLabel('Cho con học chặng này')).toHaveCount(0);
  await open(page, 3); await stop(page, 3).getByLabel('Lựa chọn A', { exact: true }).fill('7'); await save(page);
  await expect(page.getByRole('alert')).toHaveText('Chặng 3, câu 1: Hai lựa chọn giống hệt nhau: "7"'); await expect(stop(page, 3).getByLabel('Câu hỏi', { exact: true })).toBeFocused();
  await stop(page, 3).getByRole('button', { name: 'Dùng lại bản gốc của Lựa chọn A' }).click(); await expect(stop(page, 3).getByLabel('Lựa chọn A', { exact: true })).toHaveValue('6');
  await open(page, 1); await stop(page, 1).getByLabel('Số hình để đếm', { exact: true }).fill(''); await save(page); await expect(page.getByRole('alert')).toHaveText('Chặng 1: Chưa có số'); await stop(page, 1).getByLabel('Số hình để đếm', { exact: true }).fill('6');
  await page.getByRole('button', { name: 'Lưu và xem trước' }).click(); await expect(page.locator('.trip')).toBeVisible(); await expect(page.locator('.stop')).toHaveCount(7);
  await page.locator('.stop').first().click(); await expect(page.locator('.host button')).toHaveCount(6); await page.goBack(); await page.locator('.exit').click(); await expect(page).toHaveURL(new RegExp(`/parent/edit/${MATH}$`));
  for (const n of [2, 3, 4, 5, 7, 1]) { if (!await stop(page, n).getAttribute('open').then(v => v !== null)) await open(page, n); await stop(page, n).getByLabel('Cho con học chặng này').uncheck(); } await save(page); await expect(page.getByRole('alert')).toContainText('ít nhất một hoạt động');
});

test('the original gets better: keep the own version, or take the new one', async ({ page }) => {
  /* The answers of the server are changed on the way, because the test website has only one version of every lesson. */
  await parentIn(page, HOMES[10]!.parent); let asked = 'update';
  expect(await api(page, 'PUT', `/parent/lessons/${MATH}/edit`, { version: 1, seen: null, changes: { 'title#text': 'Chợ nhà mình', 's3/add/add-1#prompt': 'Bà có mấy quả?' }, hidden: [] })).toMatchObject({ ok: true });
  await page.route('**/api/parent/library', async r => { const a = await r.fetch(), d = await a.json(); for (const l of d.lessons) if (l.id === MATH) l.updated = asked === 'update'; await r.fulfill({ response: a, json: d }); });
  await page.route(`**/api/parent/lessons/${MATH}`, async r => { const a = await r.fetch(), d = await a.json(); if (d.edit && asked === 'update') d.edit = { ...d.edit, update: true, conflicts: ['s3/add/add-1'] }; await r.fulfill({ response: a, json: d }); });
  await page.route('**/edit/keep', async r => { asked = 'kept'; await r.fulfill({ json: { ok: true, dropped: 1 } }); });
  await page.getByRole('link', { name: 'Thư viện' }).click(); await page.getByRole('button', { name: 'Chọn bản muốn dùng của Chợ nhà mình' }).click();
  await expect(page.getByText('Có chỗ cả bạn và bản mới cùng sửa: Chặng 3, câu 1.')).toBeVisible(); await expect(page.locator('.edit-stop')).toHaveCount(0); await fits(page, 'choose a version');
  await page.getByRole('button', { name: 'Giữ bản của tôi' }).click(); await told(page, 'Đã giữ bản của bạn. 1 chỗ không còn hợp với bài mới nên đã bỏ.'); await expect(page.getByLabel('Tên bài', { exact: true })).toHaveValue('Chợ nhà mình');
  asked = 'update'; await page.reload(); await page.getByRole('button', { name: 'Dùng bản gốc mới' }).click(); await told(page, 'Đã dùng bản gốc mới'); await expect(page.getByLabel('Tên bài', { exact: true })).toHaveValue('Phiên chợ của bà');
});

test('two devices change one lesson: nothing gets lost', async ({ page, browser }) => {
  const { parent } = HOMES[20]!, phone = await (await browser.newContext()).newPage(), name = (p: Page) => p.getByLabel('Tên bài', { exact: true }), about = (p: Page) => p.getByLabel('Mô tả cho phụ huynh', { exact: true });
  for (const p of [page, phone]) { await parentIn(p, parent); await p.goto(`/parent/edit/${MATH}`); await expect(name(p)).toHaveValue('Phiên chợ của bà'); }
  await name(page).fill('Chợ nhà mình'); await about(phone).fill('Bài học buổi tối'); await open(phone, 3); await stop(phone, 3).getByLabel('Lựa chọn A', { exact: true }).fill('5'); await save(phone); await told(phone, 'Đã lưu bản sửa. Các con sẽ học bản này.');
  await save(page); await expect(page.getByText('Trang đã gộp phần đó với phần bạn đang sửa')).toBeVisible(); await expect(name(page)).toHaveValue('Chợ nhà mình'); await expect(about(page)).toHaveValue('Bài học buổi tối'); await expect(page.getByText('Có thay đổi chưa lưu')).toBeVisible();
  await save(page); await told(page, 'Đã lưu bản sửa. Các con sẽ học bản này.'); await expect(page.getByText('Đang khác bản gốc 3 chỗ')).toBeVisible(); await expect(page.getByText('Trang đã gộp phần đó')).toHaveCount(0);
  expect((await api(page, 'GET', `/parent/lessons/${MATH}`)).edit).toMatchObject({ changes: { 'title#text': 'Chợ nhà mình', 'description#text': 'Bài học buổi tối', 's3/add/add-1#options.a': '5' } });
  /* Saved, but the connection is gone before the page has read it back. */
  await page.route(`**/api/parent/lessons/${MATH}`, r => r.abort('internetdisconnected')); await name(page).fill('Chợ quê'); await save(page); await expect(page.getByRole('alert')).toContainText('Đã lưu, nhưng trang chưa tải lại được'); await page.unroute(`**/api/parent/lessons/${MATH}`);
  await save(page); await expect(page.getByText('Đang khác bản gốc 3 chỗ')).toBeVisible(); await expect(name(page)).toHaveValue('Chợ quê'); // pressing again does no harm
});

test('the original gets better while a parent is typing: the unsaved words stay', async ({ page }) => {
  /* A new version of the original, as the server would tell it. */
  await parentIn(page, HOMES[21]!.parent); let update = false, kept = false;
  expect(await api(page, 'PUT', `/parent/lessons/${MATH}/edit`, { version: 1, seen: null, changes: { 'title#text': 'Chợ nhà mình' }, hidden: [] })).toMatchObject({ ok: true });
  await page.route(`**/api/parent/lessons/${MATH}`, async r => { const a = await r.fetch(), d = await a.json(); if (update) Object.assign(d, { version: 2, edit: { ...d.edit, update: !kept, conflicts: [] } }); await r.fulfill({ response: a, json: d }); });
  await page.route('**/edit', async r => { update = true; await r.fulfill({ status: 409, json: { ok: false, error: 'lesson-changed' } }); }); await page.route('**/edit/keep', async r => { kept = true; await r.fulfill({ json: { ok: true, dropped: 0 } }); });
  await page.goto(`/parent/edit/${MATH}`); await page.getByLabel('Mô tả cho phụ huynh', { exact: true }).fill('Bài học buổi tối'); await save(page);
  await page.getByRole('button', { name: 'Giữ bản của tôi' }).click(); await told(page, 'Đã giữ bản của bạn'); await expect(page.getByLabel('Mô tả cho phụ huynh', { exact: true })).toHaveValue('Bài học buổi tối'); await expect(page.getByLabel('Tên bài', { exact: true })).toHaveValue('Chợ nhà mình'); await expect(page.getByText('Có thay đổi chưa lưu')).toBeVisible();
});

for (const [width, height] of [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const) {
  test(`the edit page fits a ${width}px screen, with every stop of every lesson open`, async ({ page }) => {
    await page.setViewportSize({ width, height }); await parentIn(page, HOMES[11]!.parent);
    for (const id of [MATH, 'math-g1-ten', 'vi-pre-ferry', 'en-g1-farm']) {
      await page.goto(`/parent/edit/${id}`); await expect(page.locator('.edit-stop')).toHaveCount(8); if (id === MATH) { await fits(page, 'closed'); await page.screenshot({ path: `test-results/look/edit-${width}-closed.png`, fullPage: true }); }
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); if (id === MATH) await stop(page, 3).getByLabel('Lựa chọn A', { exact: true }).fill('77'); await fits(page, id); await page.screenshot({ path: `test-results/look/edit-${width}-${id}.png`, fullPage: true });
    }
  });
}
