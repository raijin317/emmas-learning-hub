/* How a Vietnamese syllable is put together: onset + rhyme + tone. "trâu" = tr + âu, "bàn" = b + an + huyền.
   Used by the checks and by the screens, so it only takes types from the schema. */
import type { Lesson } from './schema.ts';

export const TONES = ['ngang', 'huyền', 'sắc', 'hỏi', 'ngã', 'nặng'] as const;
export type Tone = (typeof TONES)[number];
const MARKS: Record<string, Tone> = { '\u0300': 'huyền', '\u0301': 'sắc', '\u0309': 'hỏi', '\u0303': 'ngã', '\u0323': 'nặng' };

export const ONSETS = ['ngh', 'ng', 'nh', 'gh', 'gi', 'g', 'kh', 'k', 'ph', 'p', 'th', 'tr', 't', 'ch', 'c', 'qu', 'b', 'd', 'đ', 'h', 'l', 'm', 'n', 'r', 's', 'v', 'x', 'q'] as const;
const ONSET = new RegExp(`^(${ONSETS.join('|')})`);
/** Every rhyme that Vietnamese words are written with, without a tone. */
export const RHYMES: ReadonlySet<string> = new Set(`
  a e ê i y o ô ơ u ư ia ua ưa oa oe uê uy uơ uya
  ai ay ây oi ôi ơi ui ưi oai oay uây uôi ươi ao au âu eo êu iu ưu iêu yêu ươu oao oeo uyu uêu
  am ăm âm em êm im om ôm ơm um ưm iêm yêm uôm ươm oam oăm  ap ăp âp ep êp ip op ôp ơp up iêp ươp oap uyp
  an ăn ân en ên in on ôn ơn un ưn iên yên uôn ươn oan oăn oen uân uyên uyn  at ăt ât et êt it ot ôt ơt ut ưt iêt yêt uôt ươt oat oăt oet uât uyêt uyt
  ang ăng âng eng ong ông ung ưng iêng yêng uông ương oang oăng oong uâng  ac ăc âc ec oc ôc uc ưc iêc uôc ươc oac oăc ooc
  anh ênh inh oanh uênh uynh  ach êch ich oach uêch uych`.trim().split(/\s+/));

/** These rhymes only live with the tones sắc and nặng. */
const STOPPED = /(p|t|c|ch)$/;

export interface Parts {
  onset: string; /** Without its tone: "an" in "bàn". */ rhyme: string; tone: Tone;
  /** Where the rhyme begins in the written syllable: 1 in "bàn". */ from: number;
}
/** Takes one syllable apart; null when it is not a Vietnamese syllable. */
export function partsOf(syllable: string): Parts | null {
  let tone = 'ngang' as Tone;
  const bare = syllable.normalize('NFD').toLowerCase().replace(/[\u0300\u0301\u0303\u0309\u0323]/gu, mark => { tone = MARKS[mark]!; return ''; }).normalize('NFC');
  let onset = ONSET.exec(bare)?.[1] ?? '', from = onset.length;
  /* The i of "gì" and "giếng" is written once and belongs to both. */
  if (onset === 'gi' && !/^[aăâeoôơuư]/.test(bare.slice(2))) from = 1;
  if (bare === 'gi') onset = 'g';
  /* "quýt" is only taught as q + uyt; "quyên" can be both, see namesOf. */
  if (onset === 'qu' && !RHYMES.has(bare.slice(2)) && RHYMES.has(bare.slice(1))) { onset = 'q'; from = 1; }
  const rhyme = bare.slice(from);
  /* "bat" is a slip for "bát" or "bạt"; a rhyme on its own is written without a tone: "at". */
  if (STOPPED.test(rhyme) && tone !== 'sắc' && tone !== 'nặng' && (onset || tone !== 'ngang')) return null;
  return RHYMES.has(rhyme) ? { onset, rhyme, tone, from } : null;
}
/** The names under which a rhyme may have been taught: "quyên" is qu + yên for one book and q + uyên for another. */
export const namesOf = (p: Parts): string[] => (p.onset === 'qu' && p.rhyme.length > 1 && p.rhyme.startsWith('y') ? [p.rhyme, `u${p.rhyme}`].filter(r => RHYMES.has(r)) : [p.rhyme]);
/** Takes a word apart for the tiles it is built from: "quyển" is q + uyên when "uyên" is among them, otherwise qu + yên. */
export function partsFor(word: string, rhymes: readonly string[]): Parts | null {
  const p = partsOf(word), name = p && !rhymes.includes(p.rhyme) ? namesOf(p).find(n => rhymes.includes(n)) : undefined;
  return p && name ? { ...p, onset: 'q', rhyme: name, from: p.from - 1 } : p;
}
const ENDS = ['c', 'ch', 'm', 'n', 'ng', 'nh', 'p', 't'], isVowel = (x: string) => /^[aeiouy]/.test(x.normalize('NFD'));
/** What a child reads when a word is cut into pieces: "c", "a", "n" -> "can". Whole words stay as they are. */
export function joined(words: readonly string[]): string[] {
  /* Letters are one word, or an alphabet to be put in order: "o", "ô", "ơ", "p". */
  if (words.every(w => w.length === 1)) { const word = words.join(''); return partsOf(word) ? [word] : [...words]; }
  const out: string[] = [];
  for (let i = 0; i < words.length;) {
    const first = (ONSETS as readonly string[]).includes(words[i]!) ? words[i]! : '', k = first ? i + 1 : i, middle = words[k], last = words[k + 1], then = words[k + 2];
    if (middle === undefined || !isVowel(middle)) { out.push(words[i++]!); continue; }
    /* A consonant in front of a vowel begins the next word: "bà ở ch ợ". */
    const ends = last !== undefined && (ENDS.includes(last) ? then === undefined || !isVowel(then) : !!first && (last === 'i' || last === 'o' || last === 'u' || (last === 'y' && then === undefined)));
    const whole = [ends ? first + middle + last : '', first + middle].find(x => x && partsOf(x));
    if (!whole) { out.push(words[i++]!); continue; }
    out.push(whole); i = whole === first + middle ? k + 1 : k + 2;
  }
  return out;
}

/** What a voice reads for a rhyme. One that ends in p, t, c or ch cannot be said without a tone: "at" is read as "át". */
export const soundOf = (rhyme: string): string => (STOPPED.test(rhyme) ? rhyme.normalize('NFC').replace(/([aăâeêioôơuưy])(?=[^aăâeêioôơuưy]+$)/u, v => (v + '\u0301').normalize('NFC')) : rhyme);

/** What a letter is called while spelling, when that is not the letter itself. */
const CALLED: Record<string, string> = { ă: 'á', â: 'ớ', y: 'i', c: 'cờ', ch: 'chờ', m: 'mờ', n: 'nờ', ng: 'ngờ', nh: 'nhờ', p: 'pờ', t: 'tờ' };
/** A rhyme on its own: its letters one by one, then the whole of it. "iêm" -> "i, ê, mờ, iêm". whole: how the rhyme is read, when a lesson says so. */
export function spellRhyme(rhyme: string, whole = soundOf(rhyme)): string {
  const letters = rhyme.normalize('NFC').toLowerCase().match(/ch|ng|nh|\p{L}/gu) ?? [];
  return letters.length > 1 ? [...letters.map(l => CALLED[l] ?? l), whole].join(', ') : whole;
}
/** One letter with a mark, all on its own: "ở" -> "ơ, hỏi, ở". Voices stop after the mark. Any other text stays as it is. */
export function spellLetter(text: string): string {
  const word = text.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu, ''), p = word.length === 1 ? partsOf(word) : null;
  return p && !p.onset && p.tone !== 'ngang' ? `${CALLED[p.rhyme] ?? p.rhyme}, ${p.tone}, ${word}` : text;
}

/** Splits a written word so that the rhymes being learnt can be shown in another colour: "Bàn" with "an" -> [["B", false], ["àn", true]]. */
export function markRhymes(text: string, rhymes: ReadonlySet<string>): [string, boolean][] {
  if (!rhymes.size) return [[text, false]];
  return text.normalize('NFC').split(/(\p{L}+)/u).flatMap((piece): [string, boolean][] => {
    const p = piece ? partsOf(piece) : null;
    if (!p) return piece ? [[piece, false]] : [];
    const alt = namesOf(p).find(name => rhymes.has(name)); if (!alt) return [[piece, false]];
    const from = p.from - (alt.length - p.rhyme.length); // "uyên" in "quyên" begins one letter earlier
    return from ? [[piece.slice(0, from), false], [piece.slice(from), true]] : [[piece, true]];
  });
}
/** The rhymes a lesson teaches. */
export const rhymesOf = (lesson: Lesson): string[] => [...new Set(lesson.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'rhyme-cards' ? a.rhymes.map(r => r.text) : []))))];
