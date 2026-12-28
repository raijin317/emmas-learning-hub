/* "hoà" and "hòa", "thuý" and "thúy" are the same syllable in two spellings; the second one is used for comparing. */
const oneSpelling = (syllable: string) => syllable.normalize('NFD').replace(/(?<!q)(o(?=[ae])|u(?=y))([aey])([\u0300\u0301\u0303\u0309\u0323])$/u, '$1$3$2').normalize('NFC');
/** The syllables of a text, in lower case and without punctuation: "Bà và bé đi đò." -> bà, và, bé, đi, đò. */
export const syllables = (text: string): string[] => (text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).map(oneSpelling);

/** How many sentences a text holds. A closing mark only ends a sentence when a capital letter follows: "Bé có cá... nhỏ." is one sentence. */
export const countSentences = (text: string): number => text.split(/[.!?…]+["”’»)]*\s*(?=["“‘«(–—-]*\s*\p{Lu})|\n/u).filter(part => syllables(part).length).length;

/* English words that keep their accents. */
const BORROWED = /(?<!\p{L})(caf[ée]s?|cr[êe]pes?|pur[ée]es?|d[ée]cor)(?!\p{L})/giu;
/** True when a text has a letter with a mark that English does not use. */
export const looksVietnamese = (text: string): boolean => /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/iu.test(text.normalize('NFC').replace(BORROWED, ''));

/** Every piece of text inside a value, with the path that leads to it. */
export function* texts(value: unknown, path = ''): Generator<[path: string, text: string]> {
  if (typeof value === 'string') yield [path, value];
  else if (value && typeof value === 'object') for (const [key, inner] of Object.entries(value)) yield* texts(inner, path ? `${path}.${key}` : key);
}
