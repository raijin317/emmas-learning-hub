/* Taking syllables apart, and the rule that a child never meets a rhyme before it was taught. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Art } from '#art';
import { rhymeLesson } from '../../../tests/helpers/rhymes.ts';
import { SAMPLES } from '../../../tests/helpers/samples.ts';
import { applyPatch, checkEdited, checkLesson, exercisesOf, fieldsOf, joined, makePatch, markRhymes, partsFor, partsOf, Program, RHYMES, rhymesOf, scoredItems, soundOf, spellLetter, spellRhyme, Subject, taught, wordTable, type Context, type Lesson } from './index.ts';

describe('a syllable is taken apart', () => {
  test.each([
    ['bàn', 'b', 'an', 'huyền', 1], ['trâu', 'tr', 'âu', 'ngang', 2], ['áo', '', 'ao', 'sắc', 0], ['nghiêng', 'ngh', 'iêng', 'ngang', 3], ['Đỗ', 'đ', 'ô', 'ngã', 1], ['hoà', 'h', 'oa', 'huyền', 1], ['hòa', 'h', 'oa', 'huyền', 1], ['yến', '', 'yên', 'sắc', 0], ['kỹ', 'k', 'y', 'ngã', 1],
    ['gì', 'g', 'i', 'huyền', 1], ['ghì', 'gh', 'i', 'huyền', 2], ['già', 'gi', 'a', 'huyền', 2], ['giữ', 'gi', 'ư', 'ngã', 2], ['giếng', 'gi', 'iêng', 'sắc', 1], ['gìn', 'gi', 'in', 'huyền', 1], ['giuộc', 'gi', 'uôc', 'nặng', 2],
    ['quả', 'qu', 'a', 'hỏi', 2], ['quốc', 'qu', 'ôc', 'sắc', 2], ['quyển', 'qu', 'yên', 'hỏi', 2], ['quýt', 'q', 'uyt', 'sắc', 1], ['quỳnh', 'q', 'uynh', 'huyền', 1], ['khuya', 'kh', 'uya', 'ngang', 2], ['rượu', 'r', 'ươu', 'nặng', 1], ['thuyền', 'th', 'uyên', 'huyền', 2], ['xoong', 'x', 'oong', 'ngang', 1],
  ])('%s', (word, onset, rhyme, tone, from) => { expect(partsOf(word)).toEqual({ onset, rhyme, tone, from }); expect(partsOf(word.normalize('NFD'))).toEqual({ onset, rhyme, tone, from }); });
  test.each(['', 'tr', 'xyz', '12', 'boat', 'kite', 'hello', 'nghiêngg', 'bat', 'sàch'])('"%s" is no Vietnamese syllable', word => { expect(partsOf(word)).toBeNull(); });
  test('every rhyme comes out of a word again, with every tone it can have', () => {
    for (const rhyme of RHYMES) for (const mark of /[ptc]$|ch$/.test(rhyme) ? ['\u0301', '\u0323'] : ['', '\u0300', '\u0301', '\u0303', '\u0309', '\u0323']) {
      expect(partsOf(rhyme), rhyme).toEqual({ onset: '', rhyme, tone: 'ngang', from: 0 });
      const at = [...rhyme].findLastIndex(c => 'aăâeêioôơuưy'.includes(c)), word = ('l' + rhyme.slice(0, at + 1) + mark + rhyme.slice(at + 1)).normalize('NFC');
      expect(partsOf(word)?.rhyme, word).toBe(rhyme);
    }
  });
  test('the pieces of a word are read together, whole words stay as they are', () => {
    const read = (text: string) => joined(text.split(' ')).join(' ');
    for (const [pieces, words] of [['c a n', 'can'], ['tr âu', 'trâu'], ['con tr âu to', 'con trâu to'], ['b à n ghế', 'bàn ghế'], ['ngh iê ng', 'nghiêng'], ['a n', 'an'], ['tr â u', 'trâu'], ['t á o to', 'táo to'], ['gi ó', 'gió'], ['qu ả', 'quả'], ['b a n g', 'bang']]) expect(read(pieces!), pieces).toBe(words);
    for (const whole of ['bé có nón', 'con trâu ăn cỏ', 'bà ở nhà', 'mẹ và y tá', 'má có áo', 'tr', '', 'a b c', 'o ô ơ p', 'ô ơ p q', 'dâu pizza']) expect(read(whole), whole).toBe(whole);
    expect(read('má c ó')).toBe('má có'); expect(read('bà ở ch ợ')).toBe('bà ở chợ'); expect(read('c ô y tá')).toBe('cô y tá');
  });
  test('"quyển" is taken apart the way its rhyme was taught', () => {
    expect(partsFor('quyển', ['uyên', 'uyêt'])).toEqual({ onset: 'q', rhyme: 'uyên', tone: 'hỏi', from: 1 }); expect(partsFor('quyển', ['yên', 'uyên'])).toEqual(partsOf('quyển')); expect(partsFor('quyển', ['an'])).toEqual(partsOf('quyển')); expect(partsFor('quyết', ['uyêt'])).toMatchObject({ onset: 'q', rhyme: 'uyêt' });
    expect(partsFor('trâu', ['âu'])).toEqual(partsOf('trâu')); expect(partsFor('boat', ['oat'])).toEqual(partsOf('boat')); expect(partsFor('xyz', ['a'])).toBeNull();
  });
  test('a rhyme that ends in p, t, c or ch is read with a tone', () => { expect(['an', 'at', 'iêp', 'uôc', 'ach', 'oat', 'uyêt', 'uyt', 'âu', 'anh', 'ang'].map(soundOf)).toEqual(['an', 'át', 'iếp', 'uốc', 'ách', 'oát', 'uyết', 'uýt', 'âu', 'anh', 'ang']); });
  test('a rhyme on its own is spelt, then read as a whole', () => {
    for (const [rhyme, said] of [['iêm', 'i, ê, mờ, iêm'], ['iêng', 'i, ê, ngờ, iêng'], ['iêt', 'i, ê, tờ, iết'], ['ai', 'a, i, ai'], ['ay', 'a, i, ay'], ['ăn', 'á, nờ, ăn'], ['âu', 'ớ, u, âu'], ['at', 'a, tờ, át'], ['oanh', 'o, a, nhờ, oanh'], ['ach', 'a, chờ, ách'], ['ươp', 'ư, ơ, pờ, ướp'], ['uyên', 'u, i, ê, nờ, uyên'], ['ơ', 'ơ'], ['y', 'y']]) expect(spellRhyme(rhyme!), rhyme).toBe(said);
    expect(spellRhyme('ia', 'ìa')).toBe('i, a, ìa'); for (const r of RHYMES) expect(spellRhyme(r).split(', ').at(-1), r).toBe(soundOf(r));
  });
  test('one letter with a mark is spelt; whole words and sentences are left alone', () => {
    for (const [text, said] of [['ở', 'ơ, hỏi, ở'], ['Ở', 'ơ, hỏi, ở'], ['ở,', 'ơ, hỏi, ở'], ['à', 'a, huyền, à'], ['ý', 'i, sắc, ý'], ['o\u031b\u0309', 'ơ, hỏi, ở']]) expect(spellLetter(text!), text).toBe(said);
    for (const same of ['ô', 'ơ', 'áo', 'ổi', 'bà', 'Bà ở nhà.', 'ở nhà', 'a', '3', '', 'máy bay']) expect(spellLetter(same), same).toBe(same);
  });
  test('the rhyme stands out inside a word', () => {
    const mark = (text: string, ...rhymes: string[]) => markRhymes(text, new Set(rhymes)).map(([part, hot]) => (hot ? `[${part}]` : part)).join('');
    expect(mark('Bàn ghế, bạn Lan.', 'an')).toBe('B[àn] ghế, b[ạn] L[an].'); expect(mark('áo', 'ao')).toBe('[áo]'); expect(mark('giếng', 'iêng')).toBe('g[iếng]'); expect(mark('quyển', 'uyên')).toBe('q[uyển]'); expect(mark('quyển', 'yên')).toBe('qu[yển]');
    expect(mark('oan', 'an')).toBe('oan'); expect(mark('bàn')).toBe('bàn'); expect(mark('Ba\u0300n', 'an')).toBe('B[àn]');
  });
});

const json = (path: string): unknown => JSON.parse(readFileSync(`${SAMPLES}/vietnamese/${path}`, 'utf8'));
const program = (change: (p: { reading: { rhymes?: unknown } }) => void = () => {}) => { const p = json('pre-primary/program.json') as { reading: { rhymes?: unknown } }; change(p); return p; };
const place = (more: Partial<Context> = {}): Context => ({ subject: Subject.parse(json('subject.json')), program: Program.parse(program()), pictures: new Set(Object.keys(Art.book)), covers: new Set(Art.covers), scenes: new Set(Object.keys(Art.stage)), learnt: new Map(), rhymes: new Map(), audio: new Set(), ...more });
const base = json('pre-primary/vi-pre-ferry/lesson.json') as Lesson, lesson = () => rhymeLesson(base);
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests break lessons in ways the types forbid
type Loose = any;
const messages = (damage: (l: Loose) => void = () => {}, more: Partial<Context> = {}) => { const l = lesson(); damage(l); return checkLesson(l, place(more)).issues.map(i => `${i.where}: ${i.message}`); };
const act = (l: Loose, stop: number, activity = 0) => l.stops[stop].activities[activity];

test('the rhyme lesson passes', () => { expect(messages()).toEqual([]); });
test('it is seen by everything that looks at lessons', () => {
  const l = lesson();
  expect(rhymesOf(l)).toEqual(['ao', 'âu']); expect(exercisesOf(l)).toEqual(['listen-choose', 'build-word', 'order']); expect(taught(l)).toEqual(['táo', 'sao', 'trâu', 'gấu', 'dâu']);
  expect(scoredItems(l).map(i => i.id)).toEqual(['hear-1', 'build-1', 'build-2', 'order-1']);
  expect(wordTable(l, new Map(), new Map([['a', 'vi-pre-a']])).slice(0, 4)).toEqual([{ syllable: 'bà', from: 'vần a, vi-pre-a' }, { syllable: 'cá', from: 'vần a, vi-pre-a' }, { syllable: 'táo', from: 'vần ao, bài này' }, { syllable: 'sao', from: 'vần ao, bài này' }]);
});

/** A question whose gap is inside a word. */
const gap = (before: string, answer: string, after: string, pieces = [answer, 'ô']) => ({ id: 'gaps', type: 'drag-drop', instruction: { text: 'Con kéo vần vào chỗ trống nhé.' }, items: [{ id: 'gap', skill: 'vi-rhyme', before, after, pieces, answer, hints: ['Con đọc lại nhé.'] }] });
describe('a rhyme lesson is refused when', () => {
  test.each<[string, (l: Loose) => void, RegExp]>([
    ['a word does not hold the rhyme', l => { act(l, 1).rhymes[0].words[0].text = 'tháo'; act(l, 1).rhymes[0].words[1].text = 'sâu'; }, /Từ "sâu" không có vần "ao"/],
    ['the warm-up has nothing to do with the new rhymes', l => { delete act(l, 0).praise; }, /^stops\.0: Phần khởi động chưa có từ nào chứa vần sẽ học: ao, âu\./],
    ['the warm-up only names a rhyme, or shows a picture whose English name looks like it', l => { act(l, 0).praise = 'Hôm nay học vần âu, có quả táo.'; act(l, 0).instruction.text = 'Con trâu ở đâu?'; }, /vần sẽ học: âu\./],
    ['a word needs a rhyme that comes later', l => { act(l, 1).rhymes[0].words[0].text = 'con sáo'; }, /rhymes\.0\.words\.0: "con sáo" có vần bé chưa học: on \(con\)/],
    ['a sentence needs a rhyme that comes later', l => { act(l, 3).sentences[1].text = 'Trâu và gấu ăn táo.'; }, /sentences\.1: .*ăn/],
    ['an answer needs a rhyme that comes later', l => { act(l, 2).items[0].options[0].text = 'eo'; }, /items\.0: "eo" có vần bé chưa học: eo/],
    ['a tile needs a rhyme that comes later', l => { act(l, 2, 1).items[0].rhymes[1] = 'au'; }, /có vần bé chưa học: au/],
    ['a word in the picture needs a rhyme that comes later', l => { act(l, 0).spots[1].word = 'cam'; }, /^stops\.0\.activities\.0\.spots\.1: "cam" có vần bé chưa học: am/],
    ['the warm-up lets the child read a new rhyme without help', l => { l.stops[0].activities.push({ id: 'cards', type: 'word-cards', instruction: { text: 'Con đọc nhé.' }, words: [{ text: 'táo', image: 'apple' }] }); }, /^stops\.0\.activities\.1\.words\.0: "táo" có vần bé chưa học: ao/],
    ['a piece of a sentence needs a rhyme that comes later', l => { act(l, 4).items[0].pieces[2] = 'cam'; }, /am \(cam\)/],
    ['a word with a new rhyme is put together from pieces', l => { act(l, 4).items[0].pieces = ['c', 'a', 'n']; }, /"can" có vần bé chưa học: an \(can\)/],
    ['a gap inside a word makes a new rhyme', l => { l.stops[4].activities.push(gap('c', 'a', 'n')); }, /items\.0: "can" có vần bé chưa học: an \(can\)/],
    ['a wrong piece makes a new rhyme in the gap', l => { l.stops[4].activities.push(gap('c', 'a', 'o', ['a', 'e'])); }, /items\.0: "ceo" có vần bé chưa học: eo/],
    ['a word is not Vietnamese', l => { act(l, 3).sentences[0].text = 'dâu pizza'; }, /chưa học: pizza/],
    ['the rhyme does not exist', l => { act(l, 1).rhymes[0].text = 'aoo'; }, /"aoo" không phải một vần tiếng Việt/],
    ['the rhyme is written with a tone', l => { act(l, 1).rhymes[0].text = 'áo'; }, /"áo" không phải một vần/],
    ['a rhyme comes twice', l => { act(l, 1).rhymes[1].text = 'ao'; }, /Vần "ao" có hai lần/],
    ['a word comes twice', l => { act(l, 1).rhymes[1].words[0].text = 'Gấu'; }, /Từ "gấu" có hai lần/],
    ['there is only one word for a rhyme', l => { act(l, 1).rhymes[0].words.pop(); }, /ít nhất 2 từ/],
    ['the word to build has two syllables', l => { act(l, 2, 1).items[0].word = 'trâu bò'; }, /phải là đúng một tiếng/],
    ['the right rhyme is not among the tiles', l => { act(l, 2, 1).items[0].rhymes = ['ao', 'a']; }, /Phần vần thiếu "âu" nên bé không ghép được "trâu"/],
    ['the right onset is not among the tiles', l => { act(l, 2, 1).items[0].onsets = ['t', 'd']; }, /Phần âm đầu thiếu "tr"/],
    ['the right tone is not among the tiles', l => { act(l, 2, 1).items[1].tones = ['ngang', 'huyền']; }, /Phần dấu thanh thiếu "sắc"/],
    ['an onset does not exist', l => { act(l, 2, 1).items[0].onsets = ['tr', 'z']; }, /"z" không phải âm đầu/],
    ['a tile comes twice', l => { act(l, 2, 1).items[0].onsets = ['tr', 'tr']; }, /Phần âm đầu có "tr" hai lần/],
    ['a word without an onset asks for one', l => { act(l, 2, 1).items[1] = { ...act(l, 2, 1).items[1], word: 'áo', onsets: ['t', 'd'] }; }, /"áo" không có âm đầu, hãy bỏ onsets/],
    ['a picture does not exist', l => { act(l, 2, 1).items[0].image = 'dragon'; }, /Chưa có hình "dragon"/],
    ['sentences come before the rhymes', l => { const [a, b] = [l.stops[1].activities, l.stops[3].activities]; l.stops[1].activities = b; l.stops[3].activities = a; }, /^stops\.1\.activities\.0\.sentences\.0: .*âu \(dâu\)/],
  ])('%s', (_, damage, message) => { expect(messages(damage).join('\n')).toMatch(message); });

  test('in the picture of the warm-up the voice names things with the rhymes of the lesson', () => { expect(messages(l => { act(l, 0).spots.push({ word: 'táo', x: 10, y: 10 }, { word: 'trâu', x: 80, y: 10 }); delete act(l, 0).praise; })).toEqual([]); });
  test('"quyển" can be built once "uyên" is learnt, with q in front', () => {
    const uyen = (onsets: string[]) => (l: Loose) => { act(l, 0).praise += ' Bà chèo thuyền.'; act(l, 1).rhymes.push({ text: 'uyên', words: [{ text: 'thuyền', image: 'boat' }, { text: 'quyển', image: 'book' }] }); act(l, 2, 1).items.push({ ...act(l, 2, 1).items[0], id: 'build-3', word: 'quyển', image: 'book', onsets, rhymes: ['uyên', 'ao'] }); };
    expect(messages(uyen(['q', 'c']))).toEqual([]); expect(messages(uyen(['qu', 'c'])).join()).toMatch(/Phần âm đầu thiếu "q" nên bé không ghép được "quyển"/);
  });
  test('a gap inside a word is fine when every word it can make has a rhyme the child knows', () => { expect(messages(l => { l.stops[4].activities.push(gap('tr', 'âu', 'to', ['âu', 'ao'])); })).toEqual([]); });
  test('a word is built in a program without rhymes', () => {
    const none = Program.parse(program(p => { delete p.reading.rhymes; })); expect(messages(l => { l.stops.splice(1, 1); l.stops[1].activities.shift(); }, { program: none }).join()).toMatch(/chưa khai báo phần học vần/);
  });
  test('the program has no rhymes', () => { expect(messages(() => {}, { program: Program.parse(program(p => { delete p.reading.rhymes; })) }).join()).toMatch(/chưa khai báo phần học vần/); });
});

describe('the order of the rhymes', () => {
  const ordered = (order: string[]) => ({ program: Program.parse(program(p => { p.reading.rhymes = { known: ['a', 'e', 'o'], order }; })) });
  test('nothing is said while nobody has decided it', () => { expect(messages()).toEqual([]); });
  test('the next rhymes may be taught', () => { expect(messages(() => {}, ordered(['ao', 'âu', 'ai']))).toEqual([]); expect(messages(() => {}, { ...ordered(['oa', 'ao', 'âu']), rhymes: new Map([['oa', 'vi-pre-oa']]) })).toEqual([]); });
  test('no rhyme may be skipped', () => { expect(messages(() => {}, ordered(['ao', 'ai', 'âu'])).join()).toMatch(/Vần "âu" học sớm quá, trước đó còn vần chưa học: ai/); });
  test('a rhyme has to be in the order', () => { expect(messages(() => {}, ordered(['ao'])).join()).toMatch(/Vần "âu" không có trong trình tự/); });
  test('rhymes of earlier lessons may be repeated and used', () => {
    const rhymes = new Map([['an', 'vi-pre-an']]);
    expect(messages(l => { act(l, 3).sentences[1].text = 'Lan và gấu có táo.'; act(l, 1).rhymes.push({ text: 'an', words: [{ text: 'bàn', image: 'house' }, { text: 'lan', image: 'flower' }] }); }, { ...ordered(['an', 'ao', 'âu']), rhymes })).toEqual([]);
  });
  test.each([[['ao', 'ao'], /Có vần ghi hai lần/], [['áo'], /không phải một vần tiếng Việt/]])('the list %j is refused', (order, message) => { expect(() => ordered(order)).toThrow(message); });
});

test('once rhymes are taught, a later lesson is checked by its rhymes and not by its words', () => {
  const rhymes = new Map([['ao', 'vi-pre-ao']]), ferry = (change: (l: Loose) => void = () => {}) => { const l = structuredClone(base); change(l); return checkLesson(l, place({ rhymes })).issues.map(i => i.message); };
  expect(ferry(l => { delete act(l, 1).words[2].note; delete act(l, 1).words[5].note; delete act(l, 1).words[6].note; })).toEqual([]);
  expect(ferry(l => { act(l, 1).words[2].note = 'thuyền nhỏ'; }).join()).toMatch(/chưa học: uyên \(thuyền\)/); // a note is read by the child as well
  expect(checkLesson(structuredClone(base), place()).issues).toEqual([]); // before the first rhyme lesson nothing changes
});

test('a lesson that repeats rhymes needs no cards, only words that can be spelt', () => {
  const again = (rhymes: [string, string][]) => { const l = lesson() as Loose; l.stops.splice(1, 2); l.skillTags = ['vi-sentence']; return checkLesson(l, place({ rhymes: new Map(rhymes) })).issues.map(i => i.message); };
  expect(again([['ao', 'vi-pre-ao'], ['âu', 'vi-pre-ao']])).toEqual([]); expect(again([['ao', 'vi-pre-ao']]).join()).toMatch(/âu \(dâu\)/);
});

test('parents change the words around a rhyme lesson, not its rhymes', () => {
  const l = lesson(), keys = fieldsOf(l).map(f => f.key);
  expect(keys.filter(k => k.startsWith('s2/rhymes') || k.startsWith('s3/build'))).toEqual(['s2/rhymes#instruction', 's2/rhymes#praise', 's3/build#instruction', 's3/build/build-1#hints.0', 's3/build/build-2#hints.0', 's3/build/build-2#praise']);
  const mine = applyPatch(l, makePatch(l, { 's3/build/build-1#hints.0': 'Con nghe mẹ đọc nhé.' }, []));
  expect(act(mine, 2, 1).items[0].hints).toEqual(['Con nghe mẹ đọc nhé.']); expect(checkEdited(mine, false)).toEqual([]);
});
