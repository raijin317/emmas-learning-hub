/* Plays every lesson of library/ the way a child does, so a new lesson is tried out without writing a test for it.
   Only some of them: npx playwright test lessons.spec -g "math-g1-more" */
import { expect } from '@playwright/test';
import { looksVietnamese } from '#content/text';
import { lineId, sentencesOf } from '../../apps/web/src/learn/spoken.ts';
import { loadLibrary } from '../../scripts/library/load.ts';
import { linesOf } from '../../scripts/voice/lines.ts';
import { HOMES } from './accounts.ts';
import { api, fits, heard, nothingCut, parentIn, playStop, pretendVoice, test } from './play.ts';

const library = loadLibrary(), { subjects, lessons } = library, lines = new Set(linesOf(library).map(l => l.id));
for (const { id, lesson, issues } of lessons) for (const [width, height] of [[375, 667], [1440, 900]] as const) {
  if (!lesson || issues.length) continue; // a draft; npm run library:validate says what is wrong with it
  test(`${id} can be played at ${width}px`, async ({ page }) => {
    test.setTimeout(lesson.form ? 0 : 60_000); // a review or the test of a whole book takes as long as it takes; a step that hangs still fails on its own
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
    /* Whatever was read is on the list of npm run voice:make. Games also say sentences that nobody can know beforehand. */
    if (!lesson.stops.some(s => s.activities.some(a => a.type === 'game'))) expect.soft([...new Set((await heard(page)).filter(h => h.lang === 'vi-VN').flatMap(h => sentencesOf(h.text, h.lang)))].filter(s => !lines.has(lineId(s)))).toEqual([]);
    await expect(page).toHaveURL(/\/parent\/library$/);
  });
}
