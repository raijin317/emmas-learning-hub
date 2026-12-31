/* A real browser that is closed and started again with "continue where you left off": it brings back its tabs, its cookies and the notes of every tab. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium, expect, test } from '@playwright/test';
import { KID } from './accounts.ts';

/* Without scripts nothing can sign out, so the first run shows what the browser itself keeps. */
for (const [name, scripts, address, cookies] of [['brings the old sign-in back', false, '/student', ['sid']], ['does not open the old visit, because the website ends it', true, '/login/student', []]] as const) {
  test(`a browser that opens its old tabs again ${name}`, async ({ baseURL }, info) => {
    const profile = info.outputPath('profile'); mkdirSync(`${profile}/Default`, { recursive: true }); writeFileSync(`${profile}/Default/Preferences`, JSON.stringify({ session: { restore_on_startup: 1 } }));
    const start = (javaScriptEnabled: boolean) => chromium.launchPersistentContext(profile, { channel: 'msedge', javaScriptEnabled, args: ['--restore-last-session'] });
    const before = await start(true), page = before.pages()[0]!;
    await page.goto(`${baseURL}/login/student`); await page.getByLabel('Tên đăng nhập').fill(KID.username); await page.getByLabel('Mật khẩu').fill(KID.password); await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page.locator('.kid.home')).toBeVisible(); await page.reload(); await expect(page.locator('.kid.home')).toBeVisible(); await before.close();
    const after = await start(scripts); await expect.poll(() => after.pages().map(p => p.url())).toContain(`${baseURL}${address}`);
    expect((await after.cookies(baseURL!)).map(c => c.name)).toEqual(cookies); await after.close();
  });
}
