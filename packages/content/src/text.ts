/** The syllables of a text, in lower case and without punctuation: "Bà và bé đi đò." -> bà, và, bé, đi, đò. */
export const syllables = (text: string): string[] => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];

/** True when a text has a letter that only Vietnamese uses. */
export const looksVietnamese = (text: string): boolean => /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/iu.test(text.normalize('NFC'));

/** Every piece of text inside a value, with the path that leads to it. */
export function* texts(value: unknown, path = ''): Generator<[path: string, text: string]> {
  if (typeof value === 'string') yield [path, value];
  else if (value && typeof value === 'object') for (const [key, inner] of Object.entries(value)) yield* texts(inner, path ? `${path}.${key}` : key);
}
