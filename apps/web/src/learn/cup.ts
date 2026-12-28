import { Art, Pen } from '../art/index.js';
import { metalOf, type Page } from './trophies.ts';

/** The trophy of a page: its metal shows how far the child has come, its picture is the theme of the page. */
export function cupArt(page: Page, size: number): string {
  const { fill, dark } = metalOf(page.i), { P, LN, R, C, T, at } = Pen, [w, h, draw] = Art.book[page.icon]!, s = Math.min(40 / w, 40 / h), handles = 'M30 27C2 21 4 63 38 63M90 27c28-6 26 36-8 36';
  return `<svg class="cup" viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}" aria-hidden="true">${LN(handles, dark, 11)}${LN(handles, fill, 5.5)}
    ${P('M52 76h16l5 18H47z', dark, dark)}${P('M25 17h70c2 36-10 64-35 64S23 53 25 17z', fill, dark)}${R(19, 9, 82, 13, 6.5, fill, dark)}${C(60, 47, 24, '#fff')}${at(draw(), 60 - w * s / 2, 47 - h * s / 2, s)}${LN('M32 30q0 16 5 26', '#fff', 5)}
    ${R(36, 92, 48, 12, 5, fill, dark)}${R(26, 104, 68, 22, 8, '#D9A06A', '#9C6A3C')}${T(60, 120.5, 15, page.i + 1, '#4A2C14')}</svg>`;
}
