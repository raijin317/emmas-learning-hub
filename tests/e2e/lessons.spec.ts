/* Plays every lesson of library/ the way a child does, so a new lesson is tried out without writing a test for it.
   Only some of them: npx playwright test lessons.spec -g "math-g1-more" */
import { expect } from '@playwright/test';
import { looksVietnamese } from '#content/text';
import { loadLibrary } from '../../scripts/library/load.ts';
import { HOMES } from './accounts.ts';
import { api, fits, nothingCut, parentIn, playStop, pretendVoice, test } from './play.ts';

const { subjects, lessons } = loadLibrary();
for (const { id, lesson, issues } of lessons) for (const [width, height] of [[375, 667], [1440, 900]] as const) {
  if (!lesson || issues.length) continue; // a draft; npm run library:validate says what is wrong with it
  test(`${id} can be played at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height }); await pretendVoice(page, .2);
    /* The test server knows the sample lessons only, so this lesson is handed to the page directly. */
    await parentIn(page, HOMES[24]!.parent); const shelf = { ...await api(page, 'GET', '/parent/library'), subjects };
    await page.route('**/api/parent/library', r => r.fulfill({ json: shelf }));
    await page.route(`**/api/parent/lessons/${id}`, r => r.fulfill({ json: { lesson } }));
    await page.goto(`/parent/lesson/${id}`); await expect(page.locator('.trip')).toBeVisible();
    const english = subjects.find(s => s.id === lesson.subject)!.uiLanguage === 'en';
    const look = async (name: string) => {
      await page.screenshot({ path: `test-results/look/lesson-${id}-${width}-${name}.png`, fullPage: true });
      await fits(page, `${id} ${name}`); await nothingCut(page, `${id} ${name}`);
      if (english) expect.soft((await page.locator('body').innerText()).split('\n').filter(line => looksVietnamese(line) && !line.startsWith('Đang xem trước'))).toEqual([]);
    };
    await look('0-road');
    for (let i = 0; i < lesson.stops.length; i++) await playStop(page, lesson, i, { wrong: true, look });
    await expect(page).toHaveURL(/\/parent\/library$/);
  });
}
