/* Trophies: one reward ladder built only from finished lessons.
   Finish a lesson: 3 stars and the badge of that lesson. A full page of badges: a trophy. Doing a lesson again adds nothing. */
export interface Badge { id: string; name: string; cover: string; subject: string }
export interface Page { i: number; name: string; nameEn: string; icon: string; tone: string; size: number; got: Badge[]; done: boolean; /** Lessons finished when this page is full. */ upTo: number }
export interface Album { cups: number; pages: Page[]; next: Page }
export const STARS = 3;

const THEMES = [ // Vietnamese name, English name, picture, colour
  ['Vườn nhà bà', "Grandma's garden", 'mango', 'grass'], ['Ao cá nhà em', 'Fish pond', 'fish', 'sky'], ['Đồng lúa', 'Rice field', 'rice', 'sun'], ['Đêm Trung thu', 'Lantern night', 'lanternstar', 'orange'], ['Đường đến trường', 'Way to school', 'backpack', 'berry'],
  ['Biển xanh', 'Blue sea', 'shell', 'sky'], ['Rừng xanh', 'Green forest', 'elephant', 'grass'], ['Bản làng trên núi', 'Mountain village', 'mountain', 'grape'], ['Ngày Tết', 'Tet holiday', 'peach', 'berry'], ['Trời sao', 'Starry sky', 'star', 'grape'],
] as const;
/** The first trophies come early, then every page holds 5 badges. */
const sizeOf = (i: number) => [3, 4][i] ?? 5;
export const METALS = { bronze: { fill: '#F7B98C', dark: '#C9753F', vi: 'Cúp đồng', en: 'Bronze trophy' }, silver: { fill: '#E9F0F7', dark: '#94A8BD', vi: 'Cúp bạc', en: 'Silver trophy' }, gold: { fill: '#FFDD6E', dark: '#DE9A1B', vi: 'Cúp vàng', en: 'Gold trophy' } };
export const metalOf = (i: number) => METALS[i < 3 ? 'bronze' : i < 7 ? 'silver' : 'gold'];
/** What the guide in the trophy room says about the next trophy. */
export function cupLine({ cups, next }: Album): string {
  const left = next.size - next.got.length;
  return cups || next.got.length ? `Học xong ${left} bài nữa là con được cúp ${next.name}!` : `Con học xong ${next.size} bài là được chiếc cúp đầu tiên!`;
}
export const pageName = (p: Page, lang: 'vi' | 'en') => (lang === 'en' ? p.nameEn : p.name);

/** There is always one unfinished page at the end, so a child always has a next trophy to walk towards. */
export function album(badges: readonly Badge[]): Album {
  const pages: Page[] = [];
  for (let i = 0, at = 0; i < THEMES.length || pages[i - 1]!.done; i++) {
    const [name, nameEn, icon, tone] = THEMES[i % THEMES.length]!, lap = Math.floor(i / THEMES.length), more = lap ? ` ${lap + 1}` : '', size = sizeOf(i), got = badges.slice(at, at + size);
    at += size;
    pages.push({ i, name: name + more, nameEn: nameEn + more, icon, tone, size, got, done: got.length === size, upTo: at });
  }
  const cups = pages.filter(p => p.done).length;
  return { cups, pages, next: pages[cups]! };
}
