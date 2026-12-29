import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { checkSums, holds, worth } from './sums.ts';
import type { Lesson } from './schema.ts';

test('what a sum is worth', () => {
  for (const [text, value] of [['5', 5], ['3 + 2', 5], ['10 - 4', 6], ['10 − 4 – 1', 5], ['2 + 3 × 4', 14], ['(2 + 3) x 4', 20], ['12 : 4', 3], ['12 ÷ 5', 2.4], ['1/4 + 2/4', .75]] as const) expect(worth(text), text).toBeCloseTo(value, 9);
  for (const text of ['', 'năm', '5 quả', '3 +', '+ 3', '7:30', '1.000', '0,5 + 1', '3 2', '(3', '3)', '5 : 0', '5 = 5', '-3']) expect(worth(text), text).toBeNull();
});
test('whether a line of maths is true', () => {
  for (const text of ['5 + 2 = 7', '7 = 5 + 2', '3 < 8', '9 > 4', '3 + 4 > 5', '1/2 = 2/4', '1 < 2 < 3']) expect(holds(text), text).toBe(true);
  for (const text of ['5 + 2 = 6', '8 < 3', '4 > 4', '1 < 3 < 2']) expect(holds(text), text).toBe(false);
  for (const text of ['5 + 2', 'Bà = cháu', '5 + ? = 7', '= 7', '5 quả + 2 quả = 7 quả']) expect(holds(text), text).toBeNull();
});

const lesson = (id: string) => JSON.parse(readFileSync(`tests/library/math/grade-1/${id}/lesson.json`, 'utf8')) as Lesson;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests change lessons in ways the types forbid
type Loose = any;
const wrong = (id: string, damage: (stops: Loose[]) => void) => { const l = lesson(id); damage(l.stops.map(s => s.activities)); return checkSums(l).map(i => `${i.where}: ${i.message}`); };
const quiz = (text: string, options: string[], answer: number) => (s: Loose) => { const q = s[2][0].items[0]; q.prompt.text = text; delete q.groups; q.options = options.map((t, i) => ({ id: `o${i}`, text: t })); q.answer = `o${answer}`; };

describe('sums in a lesson', () => {
  test('the sample lessons are right', () => { for (const id of ['math-g1-market', 'math-g1-ten']) expect(checkSums(lesson(id))).toEqual([]); });
  test.each<[string, string, (s: Loose) => void, RegExp]>([
    ['a wrong answer', 'math-g1-market', s => { s[2][0].items[0].answer = 'a'; }, /^stops\.2\.activities\.0\.items\.0: Đáp án "6" không đúng: 5 \+ 2 = 6$/],
    ['a wrong answer in the middle', 'math-g1-ten', s => { s[2][0].items[0].answer = 'a'; }, /không đúng: 6 \+ 2 = 10/],
    ['a wrong sign', 'math-g1-market', quiz('7 … 9', ['>', '<', '='], 0), /không đúng: 7 > 9/],
    ['two answers that are right', 'math-g1-market', quiz('5 + ? > 7', ['3', '4', '1'], 0), /"4" cũng đúng/],
    ['a wrong piece', 'math-g1-market', s => { s[4][0].items[0].answer = '4'; }, /^stops\.4.*Đáp án "4" không đúng: 6 \+ 4 = 9/],
    ['another piece that is right too', 'math-g1-ten', s => { const q = s[4][0].items[0]; q.before = '5 <'; q.after = ''; q.pieces = ['6', '7', '1']; q.answer = '6'; }, /"7" cũng đúng/],
    ['baskets that show another sum', 'math-g1-market', s => { s[2][0].items[0].groups.counts = [5, 3]; }, /Hình vẽ 5, 3 nhưng đề ghi 5 \+ 2 = \?/],
    ['a tray that shows another sum', 'math-g1-market', s => { s[4][0].items[0].have = 5; }, /Khay vẽ 5 trên 9 nhưng phép tính là 6 \+ … = 9/],
    ['lanterns that do not match', 'math-g1-market', s => { s[6][0].items[0].b.text = '4'; }, /"3 \+ 2" không bằng "4"/],
    ['a lantern with two partners', 'math-g1-market', s => { s[6][0].items[1].a.text = '4 + 1'; s[6][0].items[1].b.text = '10 - 5'; }, /"3 \+ 2" nối với "10 - 5" cũng đúng/],
    ['planks in the wrong order', 'math-g1-ten', s => { s[5][0].items[0].pieces = ['2', '7', '4']; }, /từ bé đến lớn nhưng các số là 2, 7, 4/],
    ['planks that should go down', 'math-g1-ten', s => { s[5][0].items[2].pieces = ['1', '4', '8']; }, /từ lớn đến bé nhưng các số là 1, 4, 8/],
    ['two baskets with other numbers than the story', 'math-g1-market', s => { s[1][0].b = 4; }, /Lời hướng dẫn nói 4, 3 nhưng hình là 4 và 4/],
    ['a frog that jumps further than the story', 'math-g1-market', s => { s[3][0].by = 2; }, /Lời hướng dẫn nói 6, 3 nhưng ếch đi từ 6, nhảy 2 bước tới 8/],
    ['a wrong sum in the praise', 'math-g1-market', s => { s[6][0].items[0].praise = '3 + 2 = 6. Hai đèn sáng rồi!'; }, /praise: Phép tính sai: 3 \+ 2 = 6/],
    ['a wrong comparison in a hint', 'math-g1-market', s => { s[2][0].items[0].hints[0] = 'Con nhớ lại: 5 > 6 nhé.'; }, /hints\.0: Phép tính sai: 5 > 6/],
  ])('%s is refused', (_name, id, damage, message) => { const list = wrong(id, damage); expect(list.join('\n')).toMatch(message); expect(list).toHaveLength(1); });
  test.each<[string, string, (s: Loose) => void]>([
    ['signs as answers', 'math-g1-market', quiz('7 … 9', ['>', '<', '='], 1)], ['a sum as the answer', 'math-g1-market', quiz('? = 7', ['5 + 2', '5 + 1', '9 - 3'], 0)],
    ['a question in words', 'math-g1-market', quiz('Số nào lớn hơn 7?', ['8', '6', '5'], 0)], ['a question without numbers as answers', 'math-g1-market', quiz('5 + 2 = ?', ['bảy', 'tám'], 0)],
    ['numbers that belong together without a sign', 'math-g1-ten', s => { s[6][0].items[0].b.text = '1'; }], ['a frog told where to land', 'math-g1-ten', s => { s[3][0].instruction.text = 'Ếch ở số 8, con cho nhảy tới số 10.'; }],
    ['a story without numbers', 'math-g1-market', s => { s[1][0].instruction.text = 'Gộp hai rổ lại nhé!'; }], ['a time of day', 'math-g1-market', s => { s[6][0].items[0].a.text = '7:30'; s[6][0].items[0].b.text = '19:30'; s[6][0].items[0].praise = null; }],
  ])('%s is fine', (_name, id, change) => { expect(wrong(id, change)).toEqual([]); });
});
