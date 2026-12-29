/* Pictures to look at while a lesson is made: drawings of the picture set, and the screens of a lesson side by side. */
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { Art } from '#art';

const SCREENS = 'test-results/look';
/** name: big, and as small as on the cards of a phone. cover:name: square, and round like the badge. scene:name, and grid:name with the percentages a spot needs. */
export function artHtml(names: readonly string[]): string {
  const box = (w: number, h: number, inner: string, more = '') => `<div style="position:relative;width:${w}px;height:${h}px;background:#EAF7FF;border-radius:18px;overflow:hidden;display:grid;place-items:center${more}">${inner}</div>`, fit = (svg: string, size: string) => svg.replace('<svg ', `<svg style="width:${size};height:${size}" `);
  return names.map(n => {
    const [kind, name] = n.includes(':') ? n.split(':') as [string, string] : ['pic', n], has = kind === 'pic' ? Art.book[name] : kind === 'cover' ? Art.covers.includes(name) : (kind === 'scene' || kind === 'grid') && Art.stage[name];
    if (!has) throw new Error(`Không có "${n}". Viết: tên hình, cover:tên ảnh bìa, scene:tên cảnh, hoặc grid:tên cảnh để đọc vị trí`);
    const tens = [10, 20, 30, 40, 50, 60, 70, 80, 90], line = (css: string, label = '') => `<i style="position:absolute;font:700 13px sans-serif;color:#B00;${css}">${label}</i>`;
    const grid = kind === 'grid' ? tens.map(p => line(`left:${p}%;top:0;bottom:0;border-left:1px solid #B006`, String(p)) + line(`top:${p}%;left:0;right:0;border-top:1px solid #B006`, String(p))).join('') : '';
    const body = kind === 'pic' ? box(300, 300, fit(Art.pic(name), '88%')) + box(56, 48, fit(Art.pic(name), '36px'), ';margin-top:6px') : kind === 'cover' ? box(300, 300, fit(Art.cover(name), '100%')) + box(90, 90, fit(Art.cover(name), '100%'), ';margin-top:6px;border-radius:50%') : /* the badge is round */ box(900, 540, fit(Art.scene(name), '100%') + grid);
    return `<figure style="margin:0">${body}<figcaption style="font:15px sans-serif">${n}</figcaption></figure>`;
  }).join('');
}
/** The screens of one lesson that lessons.spec has left behind, in the order in which a child sees them. */
export function screensOf(id: string, files: readonly string[]): { name: string; height: number; files: string[] }[] {
  const order = (f: string) => f.replace('-start.', '-1.').replace('-card', '-2').replace('-done.', '-3.'); // what the child finds, the cards in between, what it has done
  const pick = (width: number, end: string, per: number, height: number) => { const all = files.filter(f => f.startsWith(`lesson-${id}-${width}-`) && f.endsWith(end)).sort((a, b) => (order(a) < order(b) ? -1 : 1)); return Array.from({ length: Math.ceil(all.length / per) }, (_, i) => ({ name: `sheet-${id}-${width}-${i + 1}.png`, height, files: all.slice(i * per, (i + 1) * per) })); };
  return [...pick(375, '.png', 6, 640), ...pick(1440, '-done.png', 4, 380)];
}

async function shoot(sheets: { out: string; html: string }[]) {
  const { chromium } = await import('@playwright/test'), browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 2200, height: 900 } });
    for (const { out, html } of sheets) { mkdirSync(dirname(out), { recursive: true }); await page.setContent(`<body style="margin:8px"><div id="x" style="display:inline-flex;flex-wrap:wrap;gap:12px;align-items:start;background:#fff">${html}</div>`); await page.locator('#x').screenshot({ path: out }); console.log(out); }
  } finally { await browser.close(); }
}
export const lookAtArt = (names: readonly string[]) => shoot([{ out: `test-results/art/${names[0]!.replace(':', '-')}.png`, html: artHtml(names) }]); // named after the first one, so the next sheet does not replace it
export async function lookAtLesson(id: string) {
  const sheets = screensOf(id, existsSync(SCREENS) ? readdirSync(SCREENS) : []);
  if (!sheets.length) throw new Error(`Chưa có ảnh của bài "${id}". Chơi thử trước: npm run e2e -- lessons.spec -g "${id}"`);
  await shoot(sheets.map(s => ({ out: join(SCREENS, s.name), html: s.files.map(f => `<figure style="margin:0"><img style="height:${s.height}px" src="data:image/png;base64,${readFileSync(join(SCREENS, f)).toString('base64')}"><figcaption style="font:14px sans-serif">${f.slice(`lesson-${id}-`.length, -4)}</figcaption></figure>`).join('') })));
}
