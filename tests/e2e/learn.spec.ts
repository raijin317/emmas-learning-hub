/* A child studies from the first stop to the badge. */
import { expect, type Page } from '@playwright/test';
import { LEARNERS } from './accounts.ts';
import { lessonOf, playStop, pretendVoice, signInAs, test, wordsOf } from './play.ts';

const openLesson = async (page: Page, id: string) => { await page.goto(`/student/lesson/${id}`); await expect(page.locator('.trip')).toBeVisible(); };
const fits = async (page: Page, name: string) => {
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('a, button:enabled')].map(e => ({ text: e.getAttribute('aria-label') ?? e.textContent, b: e.getBoundingClientRect(), hidden: getComputedStyle(e).visibility === 'hidden' })).filter(x => !x.hidden && (x.b.width < 47.5 || x.b.height < 47.5)).map(x => `${x.text} ${Math.round(x.b.width)}x${Math.round(x.b.height)}`) }));
  expect.soft(r, name).toEqual({ wide: 0, small: [] });
};

const SIZES = [[375, 667], [768, 1024], [1440, 900], [320, 568]] as const, LESSONS = ['math-g1-market', 'vi-pre-ferry', 'en-g1-farm', 'math-g1-ten'];
for (const [n, id] of LESSONS.entries()) for (const [k, [width, height]] of SIZES.entries()) {
  test(`${id} at ${width}px: every stop with a mistake first, then the badge`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width, height }); await pretendVoice(page); await signInAs(page, LEARNERS[n * 4 + k]!);
    const lesson = lessonOf(id), t = wordsOf(lesson), look = async (name: string) => { await fits(page, `${id} ${name}`); await page.screenshot({ path: `test-results/look/${id}-${width}-${name}.png` }); };
    await fits(page, 'home'); await page.screenshot({ path: `test-results/look/home-${width}-${n}.png`, fullPage: true });
    await openLesson(page, id);
    for (let i = 0; i < lesson.stops.length; i++) {
      await expect(page.locator('.stop.done')).toHaveCount(i);
      if (i === 0 || i === 4) { await expect(page.locator('.walking')).toHaveCount(0); await look(`${i}-road`); }
      await playStop(page, lesson, i, { wrong: true, look });
    }
    await expect(page).toHaveURL(/\/student$/);
    await expect(page.getByRole('link', { name: /3 (sao|stars)/ })).toBeVisible();
    await openLesson(page, id);
    await expect(page.locator('.stop.done')).toHaveCount(lesson.stops.length);
    await expect(page.locator('.cta')).toContainText(t.restart);
  });
}
