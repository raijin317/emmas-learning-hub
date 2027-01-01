/* What is really said, for the voice of the device and for the recordings alike. scripts/voice uses this too, so nothing here may touch the page. */
import { soundOf, spellRhyme } from '#content/rhymes';
import { aloud } from './numbers.ts';

/** What to say: plain text, or a block of a lesson whose spoken form or recording may differ from what is written. */
export type Spoken = string | { text: string; speech?: string | null; audio?: string | null };
/** Letters that voices call by another name than the cards do, where a rhyme is spelt: "xê" for "cờ". They already say "nờ", "mờ" and "gờ". */
const LETTERS: Record<string, string> = { c: 'cờ', t: 'tờ', p: 'pờ', h: 'hờ' };
/* What voices stumble over, written the way they know.
   A rhyme that ends in c, ch, p or t is no word without a tone: "vần âp" is read letter by letter, as "a pê", and has to be "vần ấp".
   No Vietnamese word begins with "iê" either: it is written "yê" then. "yêm" sounds the same as "iêm". */
const known = (text: string) => text.normalize('NFC')
  .replace(/(?<![\p{L}\p{M}])[aăâeêioôơuưy]+(?:ch|[cpt])(?![\p{L}\p{M}])/gu, soundOf).replace(/(?<!\p{L})i(?=[êế])/gu, 'y')
  .replace(/(?<=hai chữ )([cn])h(?!\p{L})/gu, (_, first: string) => `${LETTERS[first] ?? 'nờ'} ${LETTERS.h}`).replace(/(?<=chữ )[cpth](?!\p{L})/gu, l => LETTERS[l]!);
/** The words that are read: signs become words. Every word is read whole, also one of a single letter ("ở"); only rhymeAlone spells. */
export function spokenForm(what: Spoken, lang: string): string {
  const text = aloud(typeof what === 'string' ? what : what.speech ?? what.text, lang);
  return lang.startsWith('vi') ? known(text) : text;
}
/** A rhyme on its card, where it is learnt, is spelt first: "i, ê, mờ, iêm". Nothing else in a lesson is spelt. */
export const rhymeAlone = (r: { text: string; speech?: string | null; audio?: string | null }): Spoken => ({ text: r.text, speech: spellRhyme(r.text, r.speech ?? undefined), audio: r.audio });
/** A rhyme on a tile of an exercise is read whole: "iêm". */
export const rhymeWhole = (text: string): Spoken => ({ text, speech: soundOf(text) });
/** How a rhyme is read inside a sentence. */
export const rhymeInside = (r: { text: string; speech?: string | null }): string => r.speech ?? soundOf(r.text);

/** The sentences of a line. Each is recorded once and used wherever it is said: "Đúng rồi!" stands in hundreds of lines. */
export const sentencesOf = (what: Spoken, lang: string): string[] => spokenForm(what, lang).trim().split(/(?<=[.!?…]["”’»)]*)\s+(?=["“‘«(]*[\p{Lu}\d])/u).map(s => spokenForm(s, lang));

/** The name of the recording of a line. Capitals, spaces and a full stop at the end make no difference to the ear. */
export function lineId(text: string): string {
  const line = text.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim().replace(/(?<=\p{L})\.$/u, '');
  let a = 0xdeadbeef, b = 0x41c6ce57; // cyrb53: short, fast and spread evenly; it guards no secret
  for (let i = 0; i < line.length; i++) { const c = line.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
}
