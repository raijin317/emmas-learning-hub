/* Numbers the way they are said. The voice would read them too, but words sound the same on every device. */
const VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười', 'mười một', 'mười hai', 'mười ba', 'mười bốn', 'mười lăm', 'mười sáu', 'mười bảy', 'mười tám', 'mười chín', 'hai mươi'];
const EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
export const inWords = (n: number, lang: string) => (lang.startsWith('vi') ? VI : EN)[n] ?? String(n);

const SIGNS: [RegExp, vi: string, en: string][] = [
  [/\+/g, 'cộng', 'plus'], [/=/g, 'bằng', 'equals'], [/(?<=\s)[-−–](?=\s*[\d?])/g, 'trừ', 'minus'], [/×/g, 'nhân', 'times'], [/÷|(?<=\d )[:](?= \d)/g, 'chia', 'divided by'],
  [/(?<=\s)<(?=\s)/g, 'bé hơn', 'is less than'], [/(?<=\s)>(?=\s)/g, 'lớn hơn', 'is greater than'],
];
/** Written signs, the way they are read out loud: "3 + 2 = 5" -> "3 cộng 2 bằng 5". */
export const aloud = (text: string, lang: string) => SIGNS.reduce((s, [sign, vi, en]) => s.replace(sign, lang.startsWith('vi') ? vi : en), text);
