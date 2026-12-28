/* Splits a text into words a child can tap, and finds the new words in it. */
import type { Lesson } from '#content';
import { syllables } from '#content/text';

export type NewWord = NonNullable<Lesson['newWords']>[number];
export interface Word { n: number; text: string }
/** Chunks are what stands between two spaces; punctuation stays with its word, so a line never starts with a comma. */
export function split(text: string): { chunks: (string | Word)[][]; words: string[] } {
  const words: string[] = [];
  const chunks = text.trim().split(/\s+/).map(chunk => chunk.split(/([\p{L}\p{M}\p{N}]+(?:['’-][\p{L}\p{M}\p{N}]+)*)/u).flatMap((part, i): (string | Word)[] => (!part ? [] : i % 2 ? [{ n: words.push(part) - 1, text: part }] : [part])));
  return { chunks, words };
}
/** For every word of the text: the new word it belongs to, or null. A new word may be longer than one syllable. */
export function newWordsIn(words: string[], news: readonly NewWord[]): (NewWord | null)[] {
  const plain = words.map(w => syllables(w).join(' ')), found: (NewWord | null)[] = words.map(() => null);
  for (const item of news) {
    const parts = syllables(item.text);
    plain.forEach((_, i) => { if (parts.length && parts.every((p, k) => plain[i + k] === p)) parts.forEach((_, k) => { found[i + k] = item; }); });
  }
  return found;
}
