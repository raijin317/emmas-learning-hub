import { describe, expect, test } from 'vitest';
import { everyKind as lessons, samples } from '../../../../tests/helpers/lessons.ts';
import { withRound, type HomeData } from './data.ts';
import { aloud, inWords } from './numbers.ts';
import { newWordsIn, split } from './reading.ts';
import { finish, newRound, pass } from './round.ts';
import { crossed, hintFor, mix, sheetsByPart, shuffle, stepsOf, strong } from './steps.ts';
import { gameOf, VI_GAMES } from '../../../../tests/helpers/games.ts';

const lesson = (id: string) => samples.find(l => l.id === id)!, steps = (id: string, stop: string) => stepsOf(lesson(id).stops.find(s => s.id === stop)!);
const said = (list: ReturnType<typeof steps>) => list.map(s => s.say.map(x => (typeof x === 'string' ? x : x.speech ?? x.text)));

describe('screens of a stop', () => {
  test('every question has its own screen and reads its own words', () => {
    const quiz = steps('vi-pre-ferry', 's7');
    expect(quiz.map(s => s.ask)).toEqual(['Ai đi đò?', 'Cò có gì?', 'Cá của bé to hay nhỏ?']);
    expect(said(quiz)).toEqual([['Con nhớ lại đoạn vừa đọc rồi chọn nhé.', 'Ai đi đò?'], ['Cò có gì?'], ['Cá của bé to hay nhỏ?']]);
  });
  test('a sum stands under the instruction', () => { expect(steps('math-g1-market', 's3')[0]).toMatchObject({ ask: 'Bà có 5 quả, bà lấy thêm 2 quả. Bà có tất cả mấy quả?', lead: null }); });
  test('a listening question reads the word to find, but never shows it', () => {
    const s = steps('en-g1-farm', 's3');
    expect(said(s)).toEqual([['Listen. Which animal is it?', 'duck'], ['sheep']]);
    expect(JSON.stringify(s.map(x => [x.ask, x.lead]))).not.toMatch(/duck|sheep/);
    const stop = lesson('en-g1-farm').stops.find(x => x.id === 's3')!, a = stop.activities[0]!; if (a.type !== 'listen-choose') throw new Error('the lesson changed');
    expect(stepsOf({ ...stop, activities: [{ ...a, items: a.items.map(q => ({ ...q, prompt: { text: 'goose' } })) }] }).map(x => [x.ask, x.lead, x.say.at(-1)])).toEqual(a.items.map(() => ['Listen. Which animal is it?', null, { text: 'goose' }]));
  });
  test('different activities in one stop follow each other', () => { expect(steps('vi-pre-ferry', 's3').map(s => s.key)).toEqual(['hear.0', 'join.0']); });
  test('the boat reads its first task together with the instruction', () => { expect(said(steps('en-g1-farm', 's6'))).toEqual([['Listen and put the right animals on the boat.', 'Take the duck and the pig.']]); });
  test('a game in rounds reads its first task, and one without a question reads only the instruction', () => {
    const lines = (name: Parameters<typeof gameOf>[1]) => said(stepsOf({ id: 's', kind: 'game', title: 'x', icon: 'star', activities: [gameOf(VI_GAMES, name)] }));
    expect(lines('treasure-path')).toEqual([['Con tìm đường tới kho báu nhé.', 'Đếm thêm 2']]); expect(lines('catch-by-ear')).toEqual([['Con nghe rồi chạm đúng bong bóng nhé.', 'Số bảy']]); expect(lines('sort-baskets')).toEqual([['Con xếp mỗi thẻ vào đúng giỏ nhé.']]);
  });
  test('the lanterns read the instruction only', () => { for (const [id, stop] of [['en-g1-farm', 's7'], ['math-g1-market', 's7']] as const) expect(steps(id, stop).map(s => s.say.length)).toEqual([1]); });
  test('a question of a drag or an order screen may have its own words', () => {
    const own = steps('math-g1-ten', 's5').filter(s => s.activity.type === 'drag-drop'), items = own.flatMap(s => ('items' in s.activity ? [s.activity.items[s.item] as { prompt?: { text: string } }] : []));
    expect(own.length).toBeGreaterThan(1); expect(own.map(s => s.ask)).toEqual(items.map(i => i.prompt!.text)); expect(new Set(own.map(s => s.ask)).size).toBe(own.length);
  });
  test('no two screens of a stop share a key', () => { for (const l of lessons) for (const s of l.stops) { const keys = stepsOf(s).map(x => x.key); expect(new Set(keys).size).toBe(keys.length); } });
});
describe('worksheets', () => {
  const review = lessons.find(l => l.id === 'vi-pre-review')!;
  test('every word to change has its own screen and is read', () => {
    expect(said(stepsOf(review.stops[3]!))).toEqual([['Con đổi chữ đầu để thành từ mới nhé.', 'táo'], ['Con đổi vần để thành từ mới nhé.', 'gấu'], ['Con đổi dấu để thành từ mới nhé.', 'dâu']]); expect(stepsOf(review.stops[1]!)).toHaveLength(1);
  });
  test('the parts know their sheets, also after a parent has hidden some', () => {
    expect(sheetsByPart(review)).toEqual([{ no: 1, title: 'Từ', sheets: [0, 1] }, { no: 2, title: 'Chữ', sheets: [2, 3] }, { no: 3, title: 'Câu và bài đọc', sheets: [4, 5] }]);
    expect(sheetsByPart({ ...review, stops: review.stops.slice(2) })).toEqual([{ no: 1, title: 'Chữ', sheets: [0, 1] }, { no: 2, title: 'Câu và bài đọc', sheets: [2, 3] }]); expect(sheetsByPart(samples[0]!)).toEqual([]);
  });
  test('no card of the second column stands next to its partner', () => { for (const n of [2, 3, 4]) for (let i = 0; i < 200; i++) { const row = crossed(n); expect([...row].sort()).toEqual([...Array(n).keys()]); expect(row.filter((x, k) => x === k)).toEqual([]); } });
  test('a test has no hints to give', () => { expect(hintFor([], 0)).toBe(''); });
});
describe('helpers', () => {
  test('hints grow and the last one stays', () => { expect([0, 1, 2, 9].map(n => hintFor(['a', 'b'], n))).toEqual(['a', 'b', 'b', 'b']); });
  test('a mixed row is never solved already, and keeps every piece', () => {
    for (const random of [() => 0, () => .999, () => .5, Math.random]) for (const list of [['a', 'b'], ['a', 'b', 'a'], ['It', 'is', 'a', 'duck'], ['x', 'x', 'y']]) {
      const mixed = shuffle(list, String, random);
      expect(mixed, `${list}`).not.toEqual(list); expect([...mixed].sort()).toEqual([...list].sort());
    }
    expect(shuffle(['x', 'x'])).toEqual(['x', 'x']);
  });
  test('two tiles come in any order, so the right one is not always the second', () => {
    expect(new Set(Array.from({ length: 200 }, () => mix(['a', 'b']).join('')))).toEqual(new Set(['ab', 'ba'])); expect(mix([4, 2, 3, 1]).sort()).toEqual([1, 2, 3, 4]);
  });
  test('the important words of a task stand out', () => {
    expect(strong('Thuyền chở vừa đúng 7 quả cam, không phải 17', ['7'])).toEqual([['Thuyền chở vừa đúng ', false], ['7', true], [' quả cam, không phải 17', false]]);
    expect(strong('Take the duck and the pig.', ['pig', 'duck']).filter(p => p[1]).map(p => p[0])).toEqual(['duck', 'pig']);
    expect(strong('Lấy cá to nhé', ['cá', 'cá to'])[1]).toEqual(['cá to', true]);
    expect(strong('5 + 2', [])).toEqual([['5 + 2', false]]);
  });
  test('signs are read as words', () => {
    expect(aloud('9 - 4 = 5', 'vi-VN')).toBe('9 trừ 4 bằng 5');
    expect(aloud('3 × 2 = 6 : 1', 'vi-VN')).toBe('3 nhân 2 bằng 6 chia 1');
    expect(aloud('7 < 9', 'en-US')).toBe('7 is less than 9');
    expect(aloud('It is ten-o-clock: go - now', 'en-US')).toBe('It is ten-o-clock: go - now');
    expect([inWords(15, 'vi-VN'), inWords(4, 'en-US'), inWords(21, 'vi-VN')]).toEqual(['mười lăm', 'four', '21']);
  });
});
describe('reading', () => {
  test('a text becomes words to tap; punctuation stays with its word', () => {
    expect(split('Bà và bé, đi "đò".')).toEqual({ words: ['Bà', 'và', 'bé', 'đi', 'đò'], chunks: [[{ n: 0, text: 'Bà' }], [{ n: 1, text: 'và' }], [{ n: 2, text: 'bé' }, ','], [{ n: 3, text: 'đi' }], ['"', { n: 4, text: 'đò' }, '".']] });
    expect(split("I don't have 3 cats!").words).toEqual(['I', "don't", 'have', '3', 'cats']);
  });
  test('new words are found, also when they have two syllables or another spelling', () => {
    const note = (text: string) => ({ text, note: `${text}: …` });
    expect(newWordsIn(['Bé', 'Hòa', 'thả', 'con', 'diều', 'con'], [note('con diều'), note('hoà')]).map(w => w?.text ?? null)).toEqual([null, 'hoà', null, 'con diều', 'con diều', null]);
    expect(newWordsIn(split('Bà và bé đi đò.').words, lesson('vi-pre-ferry').newWords!).map(w => w?.text ?? null)).toEqual([null, 'và', null, 'đi', null]);
  });
});
test('the home follows a round: leaves while it is open, one badge when it is done, no second badge', () => {
  const start: HomeData = { voice: { rate: 0.9 }, child: 'k', subjects: [], programs: [], badges: [], open: {}, lessons: [{ id: 'm', subject: 'math', program: 'g', title: 'M', cover: 'c', badge: 'B', stops: 2 }] };
  const half = withRound(start, pass(newRound('m'), 's1')), done = withRound(half, finish(pass(newRound('m'), 's1'), 's2'));
  expect([half.open, half.badges]).toEqual([{ m: 1 }, []]);
  expect([done.open, done.badges]).toEqual([{}, [{ id: 'm', name: 'B', cover: 'c', subject: 'math' }]]);
  expect(withRound(done, finish(pass(newRound('m'), 's1'), 's2')).badges).toHaveLength(1);
});
