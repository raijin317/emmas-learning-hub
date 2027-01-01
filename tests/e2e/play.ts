/* Plays a lesson the way a child does: it only looks at the screen and taps. What is right comes from the lesson file. */
import { expect, test as base, type Page } from '@playwright/test';
import type { Activity, Lesson } from '#content';
import { partsFor, partsOf } from '#content/rhymes';
import { loadLibrary } from '../../scripts/library/load.ts';
import { SAMPLES } from '../helpers/samples.ts';
import { LOOK, WORDS } from '../../apps/web/src/learn/words.ts';
import { stepsOf, type Step } from '../../apps/web/src/learn/steps.ts';

const library = loadLibrary(SAMPLES);
export const lessonOf = (id: string): Lesson => library.lessons.find(l => l.id === id)!.lesson!;
export const wordsOf = (l: Lesson) => WORDS[library.subjects.find(s => s.id === l.subject)!.uiLanguage];

export interface Heard { text: string; lang: string; rate: number; /** False when something else took over. */ whole: boolean }
declare global { interface Window { heard: Heard[]; voicePace: number } }

/* Every test also fails on any script error or blocked resource. Beating buttons never stand still, so these tests ask for less motion. */
export const test = base.extend<{ problems: string[] }>({
  contextOptions: { reducedMotion: 'reduce' },
  problems: [async ({ page }, use) => {
    const list: string[] = [];
    page.on('pageerror', e => list.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/status of (4\d\d|500)|ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(m.text())) list.push(m.text()); });
    await use(list);
    expect(list).toEqual([]);
  }, { auto: true }],
});

/** A third of a second of silence, for every recording. */
export const WAV = Buffer.alloc(44 + 2666, 128); WAV.write('RIFF', 0); WAV.writeUInt32LE(36 + 2666, 4); WAV.write('WAVEfmt ', 8); [16, 24, 28].forEach((at, i) => WAV.writeUInt32LE([16, 8000, 8000][i]!, at)); WAV.writeUInt16LE(1, 20); WAV.writeUInt16LE(1, 22); WAV.writeUInt16LE(1, 32); WAV.writeUInt16LE(8, 34); WAV.write('data', 36); WAV.writeUInt32LE(2666, 40);
/** Which lines have a recording. '*' stands for every line there can be, '*vi' for every Vietnamese one. */
export const shelfOf = (lines: readonly string[]) => ({ name: 'Ngọc Thử', folder: 'test', version: 1, lines });
/** A voice nobody hears. It writes down what is played and how long that would take, much faster than a real one. */
export const pretendVoice = async (page: Page, pace = 1, lines: readonly string[] = ['*']) => {
  await page.route('**/voice.json', r => r.fulfill({ json: shelfOf(lines) })); await page.route('**/voice/test/**', r => r.fulfill({ body: WAV, contentType: 'audio/wav' }));
  await page.addInitScript(pace => {
    window.heard = []; window.voicePace = pace; const { play, pause } = HTMLMediaElement.prototype, has = Set.prototype.has; let timer = 0;
    Set.prototype.has = function (x) { return has.call(this, x) || (typeof x === 'string' && (has.call(this, '*') || (has.call(this, '*vi') && !x.startsWith('en-')))); };
    HTMLMediaElement.prototype.pause = function () { clearTimeout(timer); pause.call(this); };
    HTMLMediaElement.prototype.play = function () {
      clearTimeout(timer); if (!this.src.includes('/voice/')) return play.call(this);
      const entry = { text: this.title, lang: this.lang, rate: Math.round(this.defaultPlaybackRate * 90) / 100, whole: false }; window.heard.push(entry); this.onplaying?.(new Event('playing'));
      timer = window.setTimeout(() => { entry.whole = true; this.onended?.(new Event('ended')); }, entry.text.length * window.voicePace); return Promise.resolve();
    };
  }, pace);
};
export const heard = (page: Page) => page.evaluate(() => window.heard);
export const forget = (page: Page) => page.evaluate(() => { window.heard.length = 0; });

/** Asks the server directly, as whoever is signed in on this page. */
export const api = (page: Page, method: string, path: string, body?: object) => page.evaluate(async ([method, path, body]) => (await fetch(`/api${path}`, { method, headers: { 'Content-Type': 'application/json' }, body })).json(), [method, path, body && JSON.stringify(body)] as const);
export async function signInAs(page: Page, who: { username: string; password: string }) {
  await page.goto('/login/student');
  await page.getByLabel('Tên đăng nhập').fill(who.username);
  await page.getByLabel('Mật khẩu').fill(who.password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('button', { name: /^(Thoát|Exit)$/ })).toBeVisible();
}
export async function parentIn(page: Page, who: { username: string; password: string }) {
  await page.goto('/login/parent');
  await page.getByLabel('Tên đăng nhập').fill(who.username);
  await page.getByLabel('Mật khẩu').fill(who.password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.locator('.par nav')).toBeVisible();
}
/** Nothing sticks out of the screen, every button is big enough for a finger, and only very long words are broken in two. */
export async function fits(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  const r = await page.evaluate(() => ({ hidden: [...document.querySelectorAll('.topbar h1')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent), wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('a, button:enabled, select, summary, input:not([type=radio], [type=checkbox]), label:has([type=radio], [type=checkbox])')].map(e => ({ text: e.getAttribute('aria-label') ?? e.textContent, b: e.getBoundingClientRect(), hidden: getComputedStyle(e).visibility === 'hidden' || !e.checkVisibility() })).filter(x => !x.hidden && (x.b.width < 47.5 || x.b.height < 47.5)).map(x => `${x.text} ${Math.round(x.b.width)}x${Math.round(x.b.height)}`) }));
  const broken = await page.evaluate(() => {
    const list: string[] = [], range = document.createRange(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, n => (n.parentElement!.closest('option, textarea') || !n.parentElement!.checkVisibility() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
    for (let n; (n = walk.nextNode());) for (const { 0: word, index } of n.textContent!.matchAll(/[\p{L}\d]{2,14}(?![\p{L}\d])/gu)) { range.setStart(n, index); range.setEnd(n, index + word.length); if (new Set([...range.getClientRects()].map(b => Math.round(b.top))).size > 1) list.push(word); }
    return list.filter(w => !/^W+$/.test(w)); // the tail of the made-up name of 40 letters
  });
  expect.soft({ ...r, broken }, name).toEqual({ hidden: [], wide: 0, small: [], broken: [] });
}
/** No text or picture of a task is cut off by its box or by the screen. */
export async function nothingCut(page: Page, name: string) {
  expect.soft(await page.evaluate(() => {
    const bad: string[] = [], out = (a: DOMRect, b: DOMRect) => a.left < b.left - 2 || a.right > b.right + 2 || a.top < b.top - 2 || a.bottom > b.bottom + 2;
    if (document.documentElement.scrollWidth > innerWidth) bad.push('the page is too wide');
    for (const e of document.querySelectorAll('.host :is(button, .plank, .goal, .equation, .badge, .slots, .slot, .gap, .ask-pic, .big-text, .part, .built, .water .load)')) {
      if (e.closest('.boat')) continue; // it sails off the screen
      const box = e.matches('.spot') ? new DOMRect(0, 0, innerWidth, 1e5) /* its name hangs below it */ : e.getBoundingClientRect(); if (box.width && (box.right > innerWidth + 1 || box.left < -1)) bad.push(`off the screen: ${e.className}`);
      for (const pic of e.matches('.ask-pic') ? e.querySelectorAll('.art') : []) if (out(pic.getBoundingClientRect(), box)) bad.push('a basket is cut off');
      const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange();
      for (let n; (n = walk.nextNode());) { range.selectNodeContents(n); if (n.textContent!.trim() && !n.parentElement!.closest('b') && out(range.getBoundingClientRect(), box)) bad.push(`${e.className} is too small for "${n.textContent}"`); }
    }
    return bad;
  }), name).toEqual([]);
}
export const goOn = (page: Page) => page.locator('.go').click();
const good = (page: Page) => expect(page.locator('.feedback.good')).toBeVisible();
const hinted = (page: Page) => expect(page.locator('.feedback.hint')).toBeVisible();

/** Does the task on the screen. wrong: makes a mistake first, wherever a mistake is possible. */
export async function solve(page: Page, { activity: a, item }: Step, wrong = false, card?: (n: number) => Promise<void>) {
  const host = page.locator('.host'), leaf = async (count: number, next: string) => { for (let i = 1; i <= count; i++) { await host.locator(next).click(); if (i < count) await card?.(i + 1); } }; // card: every card between the first and the last
  switch (a.type) {
    case 'tap-count': for (let i = 0; i < a.count; i++) await host.locator('button:enabled').first().click(); break;
    case 'merge-groups': await host.locator('.toy').click(); await expect(host.locator('.equation')).toContainText(String(a.a + a.b)); await expect(host.locator('.pile.sum')).toBeVisible(); break;
    case 'number-line': for (let i = 0; i < a.by; i++) await host.locator('.toy').click(); break;
    case 'picture-explore': for (let i = 0; i < a.spots.length; i++) await host.locator('.spot').nth(i).click(); break;
    case 'word-cards': await leaf(a.words.length - 1, '.next'); break;
    case 'rhyme-cards': await leaf(a.rhymes[item]!.words.length, '.next'); break; // hearing the words is not a condition
    case 'build-word': {
      const q = a.items[item]!, p = partsFor(q.word, q.rhymes)!;
      for (const [part, right, tiles] of [['onset', p.onset, q.onsets], ['rhyme', p.rhyme, q.rhymes], ['tone', p.tone, q.tones]] as const) {
        if (!tiles) continue;
        const tile = (x: string) => host.locator(`.word-tile.of-${part}`).filter({ hasText: new RegExp(`^${part === 'tone' && x === 'ngang' ? 'không dấu' : x}$`) });
        if (wrong) { await tile(tiles.find(x => x !== right)!).click(); await hinted(page); }
        await tile(right).click();
      }
      await expect(host.locator('.built')).toHaveText(q.word); break;
    }
    case 'sentence-cards': await leaf(a.sentences.length - 1, '.more'); break;
    case 'passage': break; // nothing has to be finished
    case 'choose': case 'listen-choose': {
      const q = a.items[item]!, right = q.options.findIndex(o => o.id === q.answer);
      if (q.groups) await expect(host.locator('.ask-pic .op')).toHaveCount(q.prompt.text.includes('+') ? q.groups.counts.length - 1 : 0); // baskets to compare are not added up
      if (wrong) { await host.locator('.opt').nth(right ? 0 : 1).click(); await hinted(page); }
      await host.locator('.opt').nth(right).click(); break;
    }
    case 'drag-drop': {
      const q = a.items[item]!;
      if (wrong) { await host.locator('.piece', { hasNotText: q.answer }).first().click(); await hinted(page); }
      await host.locator('.piece', { hasText: q.answer }).first().click(); if (/^[.!?]/.test(q.after)) await expect(host.locator('.held')).toHaveText(q.answer + q.after[0]!); break; // the full stop is right behind the word
    }
    case 'order': await putInOrder(page, a.items[item]!.pieces, wrong); break;
    case 'match': await pairUp(page, a.items, '.match', wrong); break;
    case 'columns': {
      const card = (side: 'a' | 'b', i: number) => host.locator(`[data-card="${side}${i}"]`);
      if (wrong) { await card('a', 0).click(); await card('b', 1).click(); await hinted(page); }
      for (const [i, q] of a.items.entries()) { await card('a', i).click(); await card('b', i).click(); await expect(host.locator('.finds li').nth(i)).toHaveClass('on'); if (a.look === 'words') await expect(host.locator('.finds li').nth(i)).toHaveText(`${q.a} ${q.b}`); }
      await expect(host.locator('.ink')).toHaveCount(a.items.length);
      await linesMeet(page);
      break;
    }
    case 'fill-letters': {
      const tile = (letter: string) => host.locator('.piece').filter({ hasText: new RegExp(`^${letter}$`) });
      for (const [i, q] of a.items.entries()) {
        const right = partsOf(q.word)!.onset, blank = host.locator('.blank').nth(i); await blank.click();
        if (wrong) { await tile(a.letters.find(l => l !== right)!).click(); await hinted(page); await expect(blank.locator('.hole')).toHaveText(''); } // the wrong word is never written
        await tile(right).click(); await expect(blank.locator('.word')).toHaveText(q.word);
      }
      break;
    }
    case 'swap-part': {
      const q = a.items[item]!, label = (word: string) => { const p = partsOf(word)!; return a.part === 'onset' ? p.onset : a.part === 'rhyme' ? word.slice(p.onset.length) : p.tone === 'ngang' ? 'không dấu' : p.tone; }, tile = (word: string) => host.locator('.piece').filter({ hasText: new RegExp(`^${label(word)}$`) });
      if (wrong) { await tile(q.choices.find(c => c !== q.to.word)!).click(); await hinted(page); }
      await tile(q.to.word).click(); await expect(host.locator('.swap-side.to .word')).toHaveText(q.to.word); break;
    }
    case 'open-question': await host.locator('.toy').click(); break;
    case 'finish': await expect(host.locator('.badge')).toContainText(a.badge); break;
    case 'game': await playGame(page, a, wrong);
  }
  await expect(page.locator('.go')).toBeEnabled({ timeout: 8000 });
}
async function putInOrder(page: Page, pieces: string[], wrong: boolean) {
  const tray = page.locator('.tray .word-tile'), tap = async (piece: string) => { for (const b of await tray.all()) if (await b.textContent() === piece) { await b.click(); return; } throw new Error(`no piece ${piece}`); };
  if (wrong) { for (const p of [...pieces].reverse()) await tap(p); await hinted(page); }
  /* Pieces that happened to stand right stay where they are. */
  const placed = await page.locator('.gap, .plank').evaluateAll(list => list.map(e => e.textContent));
  for (const [i, p] of pieces.entries()) if (!placed[i]) await tap(p);
}
async function pairUp(page: Page, items: { a: { text: string }; b: { text: string; image?: string | null } }[], look: string, wrong: boolean) {
  const top = page.locator('.pair-row').first().locator(look), bottom = page.locator('.pair-row').last(), partner = (i: number) => (items[i]!.b.image ? bottom.getByRole('button', { name: items[i]!.b.text, exact: true }) : bottom.locator(look).filter({ hasText: new RegExp(`^${items[i]!.b.text}$`) }));
  if (wrong) { await top.nth(0).click(); await partner(1).click(); await hinted(page); }
  for (let i = 0; i < items.length; i++) { await top.nth(i).click(); await partner(i).click(); await good(page); }
}
async function playGame(page: Page, a: Extract<Activity, { type: 'game' }>, wrong: boolean) {
  if (a.template === 'lantern-pairs') { await pairUp(page, a.items, '.lamp', wrong); return; }
  if (a.template === 'sort-baskets') { await sortOut(page, a, wrong); return; }
  for (const [round, q] of a.items.entries()) {
    await expect(page.locator('.stage .count')).toContainText(String(round + 1));
    if (a.template === 'bridge-builder') await putInOrder(page, (q as { pieces: string[] }).pieces, wrong && !round);
    else if (a.template !== 'load-the-boat') await playRound(page, a, round, wrong);
    else {
      const b = q as Extract<typeof a, { template: 'load-the-boat' }>['items'][number], crate = (name: string) => page.locator('.crates .crate', b.mode === 'sum' ? { hasText: new RegExp(`^${name}$`) } : undefined).and(b.mode === 'pick' ? page.getByRole('button', { name, exact: true }) : page.locator('.crate')).first();
      if (wrong && !round) { await page.locator('.crates .crate').first().click(); await page.locator('.run').click(); await hinted(page); await page.locator('.load .crate').first().click(); }
      for (const name of b.mode === 'pick' ? b.goal : sumUp(b.choices, b.goal)) await crate(name).click();
      await page.locator('.run').click();
    }
    await good(page);
    await expect(page.locator('.stage .count').filter({ hasText: String(round + 1) })).toHaveCount(round + 1 < a.items.length ? 0 : 1, { timeout: 8000 });
  }
}
const exactly = (page: Page, look: string, text: string) => page.locator(look).and(page.getByRole('button', { name: text, exact: true }));
/** The things come in an order of their own, so the screen tells which one is waiting. */
async function sortOut(page: Page, a: Extract<Activity, { template: 'sort-baskets' }>, wrong: boolean) {
  const card = page.locator('.sort-card'), basket = page.locator('.sort-basket');
  for (let left = a.items.length; left > 0; left--) {
    await expect(page.locator('.stage .count')).toContainText(String(left));
    const name = await card.getAttribute('aria-label') ?? await card.textContent(), q = a.items.find(i => i.thing.text === name)!, right = a.baskets.findIndex(b => b.id === q.basket);
    if (wrong && left === a.items.length) { await basket.nth(right ? 0 : 1).click(); await hinted(page); }
    await basket.nth(right).click(); await good(page);
  }
}
async function playRound(page: Page, a: Exclude<Extract<Activity, { type: 'game' }>, { template: 'lantern-pairs' | 'sort-baskets' | 'bridge-builder' | 'load-the-boat' }>, round: number, wrong: boolean) {
  const first = wrong && !round;
  switch (a.template) {
    case 'market-stall': {
      const { goods } = a.items[round]!, run = page.locator('.run');
      if (first) { const g = goods.find(x => x.want !== 1)!; await exactly(page, '.ware', g.text).click(); await run.click(); await hinted(page); await page.locator('.in-basket').click(); await expect(page.locator('.in-basket')).toHaveCount(0); }
      for (const g of goods) for (let i = 0; i < g.want; i++) await exactly(page, '.ware', g.text).click();
      await run.click(); break;
    }
    case 'treasure-path': for (const s of a.items[round]!.steps) { if (first && s === a.items[round]!.steps[0]) { await exactly(page, '.now .stone', s.wrong[0]!.text).click(); await hinted(page); } await exactly(page, '.now .stone', s.right.text).click(); } break;
    case 'odd-one-out': {
      const q = a.items[round]!;
      if (first) { await exactly(page, '.odd-card', q.things.find(t => t.text !== q.odd)!.text).click(); await hinted(page); }
      await exactly(page, '.odd-card', q.odd).click();
      if (first) { await exactly(page, '.reason', q.reasons.find(r => r !== q.reason)!).click(); await hinted(page); }
      await exactly(page, '.reason', q.reason).click(); break;
    }
    case 'balance-scale': {
      const q = a.items[round]!, total = q.left.reduce((x, y) => x + y, 0), run = page.locator('.run');
      if (first) { await run.click(); await hinted(page); }
      for (let n = q.right; n !== total; n += n < total ? 1 : -1) await page.locator('.hands .sun').nth(n < total ? 1 : 0).click();
      await run.click(); break;
    }
    case 'missing-piece': { const q = a.items[round]!; if (first) { await exactly(page, '.word-tile', q.others[0]!.text).click(); await hinted(page); } await exactly(page, '.word-tile', q.cells[q.gap]!.text).click(); break; }
    case 'catch-by-ear': { const q = a.items[round]!; if (first) { await exactly(page, '.floating', a.things.find(t => t.text !== q.answer)!.text).click(); await hinted(page); } await exactly(page, '.floating', q.answer).click(); break; }
  }
}
function sumUp(choices: number[], goal: number): string[] {
  for (let mask = 1; mask < 1 << choices.length; mask++) { const pick = choices.filter((_, i) => mask & 1 << i); if (pick.reduce((a, b) => a + b, 0) === goal) return pick.map(String); }
  throw new Error(`nothing adds up to ${goal}`);
}

/** Opens the stop that is waiting and plays it to the end. */
/** Two columns: every line begins and ends at its two cards, also when the page grew, moved or was turned after the line was drawn. */
export async function linesMeet(page: Page) {
  await expect.poll(() => page.locator('.pair-cols').evaluate(box => {
    const at = box.getBoundingClientRect(), edge = (side: 'a' | 'b', i: string) => { const r = box.querySelector(`[data-card="${side}${i}"]`)!.getBoundingClientRect(); return [(side === 'a' ? r.right : r.left) - at.left, r.top + r.height / 2 - at.top]; };
    return [...box.querySelectorAll<SVGPathElement>('.ink[data-ink]')].flatMap(line => { const d = line.getAttribute('d')!.match(/-?[\d.]+/g)!.map(Number), i = line.dataset.ink!, want = [...edge('a', i), ...edge('b', i)], got = [d[0]!, d[1]!, d[6]!, d[7]!]; return got.some((n, k) => Math.abs(n - want[k]!) > 2) ? [{ i, got: got.map(Math.round), want: want.map(Math.round) }] : []; });
  })).toEqual([]);
}
export async function playStop(page: Page, lesson: Lesson, index: number, { wrong = false, look }: { wrong?: boolean; look?: (name: string) => Promise<void> } = {}) {
  const stop = lesson.stops[index]!, steps = stepsOf(stop), cta = page.locator('.cta'), sheet = stop.kind === 'sheet', pages = 'abcdefghijklmnopqrstuvwxyz';
  await expect(cta.or(page.locator('.go'))).toBeVisible(); if (await cta.isVisible()) await cta.click(); // after a worksheet the next one may be open already
  for (const [i, step] of steps.entries()) {
    await expect(page.locator(`.player.k-${LOOK[stop.kind]}`).getByRole('heading', { level: 1 })).toHaveText(step.ask);
    await look?.(`${index + 1}${pages[i]}-start`);
    await solve(page, step, wrong, look && (n => look(`${index + 1}${pages[i]}-card${n}`)));
    await look?.(`${index + 1}${pages[i]}-done`); if (step.activity.type === 'columns') await linesMeet(page); // taking a picture of the whole page changes the size of the window for a moment
    await goOn(page);
  }
  if (!sheet) return;
  await expect(page.locator('.stamp')).toBeVisible(); await look?.(`${index + 1}-stamp`);
  const rest = page.locator('.to-map.sun'); await (await rest.isVisible() ? rest : page.locator('.next-sheet')).click(); // at the end of a part the child takes a break
}
