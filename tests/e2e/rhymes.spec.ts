/* Learning rhymes: the voice spells a rhyme and then reads it, words are read as a whole, and the rhyme stands out where a child learns. */
import { Lesson } from '#content';
import { expect, type Page } from '@playwright/test';
import { FULLEST, rhymeLesson, RHYME_STOPS } from '../helpers/rhymes.ts';
import { LEARNERS } from './accounts.ts';
import { api, fits, forget, goOn, heard, lessonOf, nothingCut, playStop, pretendVoice, signInAs, test } from './play.ts';

const lesson = rhymeLesson(lessonOf('vi-pre-ferry'));
async function open(page: Page, who: number, show: Lesson) {
  await signInAs(page, LEARNERS.at(-31 - who)!);
  const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson: show, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${show.id}`);
}
const from = (stop: number): Lesson => ({ ...lesson, stops: RHYME_STOPS.slice(stop) });

const SIZES = [[320, 568], [375, 667], [667, 375], [768, 1024], [1440, 900]] as const;
for (const [k, [width, height]] of SIZES.entries()) test(`a rhyme lesson can be played at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2);
  const full = Lesson.parse({ ...lesson, stops: [...lesson.stops.slice(0, 5), ...FULLEST.map((a, i) => ({ id: `full-${i}`, kind: i ? 'practice' : 'learn', title: 'Đầy nhất', icon: 'star', activities: [a] })), lesson.stops[5]] });
  await open(page, k, full);
  for (const i of full.stops.keys()) await playStop(page, full, i, { wrong: true, look: async part => { await page.screenshot({ path: `test-results/look/rhymes-${width}-${part}.png`, fullPage: true }); await fits(page, part); await nothingCut(page, part); } });
});

const texts = async (page: Page, whole = true) => (await heard(page)).filter(h => h.whole || !whole).map(h => h.text);
test('a word is silent until the child wants to hear it, and the last one is read before the praise', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 5, from(1)); await page.locator('.cta').click();
  await expect.poll(async () => (await texts(page)).slice(-2)).toEqual(['Con nghe vần, rồi tự đánh vần nhé.', 'a, o, ao']); // the screen opens with the rhyme
  await expect(page.locator('.face .rhyme')).toHaveText('ao'); await forget(page);
  await page.locator('.next').click(); await expect(page.locator('.face strong')).toHaveText('táo'); await expect(page.locator('.face .rhyme')).toHaveText('áo');
  await page.locator('.next').click(); await expect(page.locator('.face strong')).toHaveText('sao'); await page.waitForTimeout(300); expect(await texts(page, false)).toEqual([]);
  await expect(page.locator('.go')).toBeEnabled(); await expect(page.locator('.feedback.show')).toHaveCount(0); // listening is no condition
  await page.locator('.face').click(); await page.locator('.prev').click(); await page.locator('.face').click();
  await expect.poll(() => texts(page)).toContain('Con đã học xong vần "ao"!'); const all = await texts(page); expect(all.at(-2)).toBe('táo');
  await goOn(page); await expect(page.locator('.face .rhyme')).toHaveText('âu');
});
test('building a word: only the whole rhyme and the whole word are read, never the onset or the tone, and nothing is spelt', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 6, { ...lesson, stops: [{ ...RHYME_STOPS[2]!, activities: [RHYME_STOPS[2]!.activities[1]!] }, ...RHYME_STOPS.slice(3)] }); await page.locator('.cta').click();
  await expect.poll(async () => (await texts(page)).slice(-2)).toEqual(['Con nghe rồi ghép tiếng nhé.', 'trâu']); await forget(page);
  const tile = (name: string) => page.locator('.build .word-tile').and(page.getByRole('button', { name, exact: true }));
  await expect(page.locator('.build .rhyme')).toHaveCount(0); // a question does not show the answer
  await tile('tr').click(); await expect(page.locator('.build .count')).toHaveText('Con chọn vần'); await page.waitForTimeout(200); expect(await texts(page, false)).toEqual([]);
  await tile('ao').click(); await expect(page.locator('.feedback.hint')).toBeVisible(); await expect(tile('ao')).toBeDisabled();
  await tile('âu').click(); await expect(page.locator('.built')).toHaveText('trâu'); await expect(page.locator('.built .rhyme')).toHaveText('âu');
  await expect.poll(() => texts(page)).toContain('Đúng rồi!'); const all = await texts(page, false); expect(all).not.toContain('tr'); expect((await texts(page)).slice(-3)).toEqual(['âu', 'trâu', 'Đúng rồi!']); // the rhyme is read whole and to its end, then the word
  await goOn(page); await expect(page.locator('.part.of-onset')).toHaveText('t'); await forget(page); // what is not asked stands there already
  await tile('ao').click(); await page.getByRole('button', { name: 'dấu huyền' }).click(); await expect(page.locator('.feedback.hint')).toBeVisible(); await page.getByRole('button', { name: 'dấu sắc' }).click();
  await expect.poll(() => texts(page)).toContain('Con ghép được tiếng táo rồi!'); expect((await texts(page, false)).filter(x => /huyền|sắc|dấu/.test(x))).toEqual([]);
});
test('the rhymes of the lesson stand out in its sentences, not in its questions', async ({ page }) => {
  await pretendVoice(page, .2); await open(page, 7, { ...lesson, stops: [RHYME_STOPS[3]!, RHYME_STOPS[2]!, RHYME_STOPS[1]!, RHYME_STOPS[5]!] }); await page.locator('.cta').click();
  await expect(page.locator('.big-sentence .rhyme')).toHaveText(['âu']); await expect(page.locator('.count')).toHaveText('1 trong 2'); await page.locator('.more').click(); await expect(page.locator('.big-sentence .rhyme')).toHaveText(['âu', 'ấu', 'áo']);
  await goOn(page); await page.locator('.cta').click(); await expect(page.locator('.options .opt').first()).toBeVisible(); await expect(page.locator('.host .rhyme')).toHaveCount(0);
});
test('on a phone all cards of a rhyme stand in one row, a full stop stays at its word, and a gap can show a picture', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 }); await pretendVoice(page, .2);
  const cards = { ...RHYME_STOPS[1]!, activities: [{ id: 'rhymes', type: 'rhyme-cards', instruction: { text: 'Con nghe vần mới. Sau đó con tự đánh vần từng từ, rồi chạm để nghe nhé.' }, rhymes: [{ text: 'oa', words: [{ text: 'hoa', image: 'flower' }, { text: 'loa', image: 'clock' }, { text: 'tòa nhà', image: 'house' }, { text: 'chìa khóa', image: 'hat' }] }] }] };
  const read = { ...RHYME_STOPS[3]!, activities: [{ id: 'sentences', type: 'sentence-cards', instruction: { text: 'Con tự đọc nhé.' }, sentences: [{ text: 'Dâu to.', images: ['strawberry'] }] }] };
  const gap = { ...RHYME_STOPS[4]!, activities: [{ id: 'gaps', type: 'drag-drop', instruction: { text: 'Con kéo vần nhé.' }, items: [{ id: 'gap', skill: 'vi-rhyme', before: 'd', after: '', pieces: ['âu', 'ao'], answer: 'âu', image: 'strawberry', hints: ['Con nhìn hình nhé.'] }] }] };
  const show = Lesson.parse({ ...lesson, stops: [cards, read, gap, RHYME_STOPS[5]!] });
  await open(page, 8, show); await page.locator('.cta').click(); await expect(page.locator('.thumb')).toHaveCount(5); await page.evaluate(() => document.fonts.ready);
  const row = await page.locator('.thumb').evaluateAll(list => list.map(e => e.getBoundingClientRect()).map(b => ({ y: b.y, width: b.width }))); expect(new Set(row.map(b => b.y)).size, 'rows').toBe(1); expect(Math.min(...row.map(b => b.width))).toBeGreaterThanOrEqual(48); // a second row is hidden by the bar on a low screen
  await fits(page, 'cards'); await nothingCut(page, 'cards');
  await page.locator('.thumb').last().click(); expect(await page.locator('.face strong').evaluate(e => new Set([...e.children].map(x => Math.round(x.getBoundingClientRect().bottom))).size), 'lines of "chìa khóa"').toBe(1); // two lines push the cards down
  await page.goto(`/student/lesson/${show.id}`); await playStop(page, show, 0); await page.locator('.cta').click();
  expect(await page.locator('.big-sentence .keep').last().evaluate(e => { const [word, dot] = [e.children[0]!, e.children[1]!], r = document.createRange(); r.selectNodeContents(word); return dot.getBoundingClientRect().left - r.getBoundingClientRect().right; })).toBeLessThan(6);
  await goOn(page); await page.locator('.cta').click();
  await expect(page.locator('.host .show-pics .art')).toBeVisible(); await expect(page.locator('.egg-tray')).toHaveCount(0);
});
