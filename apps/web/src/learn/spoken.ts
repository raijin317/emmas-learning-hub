/* What is really said, for the voice of the device and for the recordings alike. scripts/voice uses this too, so nothing here may touch the page. */
import { soundOf, spellLetter, spellRhyme } from '#content/rhymes';
import { aloud } from './numbers.ts';

/** What to say: plain text, or a block of a lesson whose spoken form or recording may differ from what is written. */
export type Spoken = string | { text: string; speech?: string | null; audio?: string | null };
/* No Vietnamese word begins with "iê": it is written "yê" then. Voices know "yêm" and stumble over "iêm", which sounds the same. */
const known = (text: string) => text.normalize('NFC').replace(/(?<!\p{L})i(?=[êế])/gu, 'y');
/** The words that are read: signs become words, and a letter with a mark is spelt. */
export function spokenForm(what: Spoken, lang: string): string {
  const text = aloud(typeof what === 'string' ? what : what.speech ?? what.text, lang);
  return lang.startsWith('vi') ? spellLetter(known(text)) : text;
}
/** A rhyme by itself is spelt first: "i, ê, mờ, iêm". */
export const rhymeAlone = (r: { text: string; speech?: string | null; audio?: string | null }): Spoken => ({ text: r.text, speech: spellRhyme(r.text, r.speech ?? undefined), audio: r.audio });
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
