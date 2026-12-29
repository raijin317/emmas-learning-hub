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
    ['a wrong answer after some words', 'math-g1-market', quiz('Tính 5 + 2 = ?', ['7', '6'], 1), /Đáp án "6" không đúng: 5 \+ 2 = 6/],
    ['a wrong answer to a sum told in words', 'math-g1-market', quiz('5 cộng 2 bằng mấy?', ['7', '6'], 1), /không đúng: 5 \+ 2 = 6/],
    ['a wrong answer with dots and a question mark', 'math-g1-market', quiz('Con tính nhẩm: 9 - 4 = ...?', ['5', '6'], 1), /không đúng: 9 - 4 = 6/],
    ['a wrong answer to an open sum', 'math-g1-market', quiz('5 + 2 =', ['7', '6'], 1), /không đúng: 5 \+ 2 = 6/],
    ['a wrong answer to a bare sum', 'math-g1-market', quiz('What is 5 + 2?', ['7', '6'], 1), /không đúng: 5 \+ 2 = 6/],
    ['a wrong answer with the thing that is counted', 'math-g1-market', quiz('5 + 2 = ?', ['7 quả', '6 quả'], 1), /Đáp án "6 quả" không đúng/],
    ['a wrong answer at the beginning', 'math-g1-market', quiz('? + 3 = 8', ['5', '4'], 1), /không đúng: 4 \+ 3 = 8/],
    ['a wrong sum called right', 'math-g1-market', quiz('Phép tính nào đúng?', ['5 + 2 = 7', '5 + 2 = 8'], 1), /Đáp án "5 \+ 2 = 8" là phép tính sai/],
    ['two sums that are right', 'math-g1-market', s => { quiz('Phép tính nào đúng?', ['5 + 2 = 7', '5 + 1 = 6', '5 + 2 = 8'], 0)(s); s[2][0].instruction.text = 'Con chọn nhé.'; }, /"5 \+ 1 = 6" cũng đúng/],
    ['two sums that are wrong', 'math-g1-market', s => { quiz('Phép tính nào sai?', ['5 + 2 = 8', '5 + 1 = 7', '5 + 2 = 7'], 0)(s); s[2][0].instruction.text = 'Con chọn nhé.'; }, /"5 \+ 1 = 7" cũng sai/],
    ['a wrong sum for a picture', 'math-g1-market', s => { quiz('Phép tính nào đúng với hình?', ['5 + 2 = 7', '5 + 2 = 8'], 1)(s); s[2][0].items[0].groups = { image: 'orange', counts: [5, 2] }; }, /"5 \+ 2 = 8" là phép tính sai/],
    ['a wrong answer after another question', 'math-g1-market', quiz('Kết quả là mấy? 5 + 2 = ?', ['7', '6'], 1), /Đáp án "6" không đúng: 5 \+ 2 = 6/],
    ['a wrong sign after another question', 'math-g1-market', quiz('Điền dấu nào? 7 … 9', ['>', '<', '='], 0), /không đúng: 7 > 9/],
    ['a wrong answer after a number of its own', 'math-g1-market', quiz('1) 5 + 2 = ?', ['7', '6'], 1), /không đúng: 5 \+ 2 = 6/],
    ['a wrong answer to "được mấy"', 'math-g1-market', quiz('5 + 2 được mấy?', ['7', '6'], 1), /không đúng: 5 \+ 2 = 6/],
    ['a wrong answer to a product in words', 'math-g1-market', quiz('3 nhân 4 bằng mấy?', ['12', '7'], 1), /không đúng: 3 × 4 = 7/],
    ['signs that point the other way than the baskets', 'math-g1-market', s => { quiz('7 … 9', ['>', '<', '='], 1)(s); s[2][0].items[0].groups = { image: 'orange', counts: [9, 7] }; }, /Hình vẽ 9, 7 nhưng đề ghi/],
    ['right or wrong, answered wrongly', 'math-g1-market', quiz('5 + 2 = 8. Đúng hay sai?', ['Sai', 'Đúng'], 1), /Đáp án "Đúng" không đúng với phép tính/],
    ['a sum in the baskets of a comparison', 'math-g1-market', s => { quiz('5 + 2 … 6', ['>', '<', '='], 0)(s); s[2][0].items[0].groups = { image: 'orange', counts: [5, 2, 6] }; }, /Hình vẽ 5, 2, 6 nhưng đề ghi/],
    ['planks that should grow', 'math-g1-ten', s => { s[5][0].items[0].prompt.text = 'Xếp các số theo thứ tự tăng dần'; s[5][0].items[0].pieces = ['2', '9', '6']; }, /các số là 2, 9, 6/],
    ['planks with the thing that is counted', 'math-g1-ten', s => { s[5][0].items[0].prompt.text = 'Xếp từ ít quả đến nhiều quả'; s[5][0].items[0].pieces = ['2 quả', '8 quả', '5 quả']; }, /các số là 2 quả, 8 quả, 5 quả/],
    ['a boat that waits for another number', 'math-g1-market', s => { s[5][0].items[0].prompt.text = 'Thuyền chở vừa đúng 4 quả cam'; }, /Đề nói 4 nhưng thuyền chỉ chạy khi chở đúng/],
    ['planks from the smallest number', 'math-g1-ten', s => { s[5][0].items[0].prompt.text = 'Xếp từ số bé nhất đến số lớn nhất'; s[5][0].items[0].pieces = ['2', '9', '6']; }, /các số là 2, 9, 6/],
    ['a frog that starts somewhere else', 'math-g1-market', s => { s[3][0].instruction.text = 'Ếch ở số 5. Con cho ếch nhảy nhé!'; }, /Lời hướng dẫn nói 5 nhưng ếch đi từ 6/],
    ['a frog that lands somewhere else', 'math-g1-market', s => { s[3][0].instruction.text = 'Con cho ếch nhảy tới số 8 nhé!'; }, /Lời hướng dẫn nói 8 nhưng ếch/],
    ['a wrong comparison in a hint', 'math-g1-market', s => { s[2][0].items[0].hints[0] = 'Con nhớ lại: 5 > 6 nhé.'; }, /hints\.0: Phép tính sai: 5 > 6/],
  ])('%s is refused', (_name, id, damage, message) => { const list = wrong(id, damage); expect(list.join('\n')).toMatch(message); expect(list).toHaveLength(1); });
  test.each<[string, string, (s: Loose) => void]>([
    ['signs as answers', 'math-g1-market', quiz('7 … 9', ['>', '<', '='], 1)], ['a sum as the answer', 'math-g1-market', quiz('? = 7', ['5 + 2', '5 + 1', '9 - 3'], 0)],
    ['a question in words', 'math-g1-market', quiz('Số nào lớn hơn 7?', ['8', '6', '5'], 0)], ['a question without numbers as answers', 'math-g1-market', quiz('5 + 2 = ?', ['bảy', 'tám'], 0)],
    ['numbers that belong together without a sign', 'math-g1-ten', s => { s[6][0].items[0].b.text = '1'; }], ['a frog told where to land', 'math-g1-ten', s => { s[3][0].instruction.text = 'Ếch ở số 8, con cho nhảy tới số 10.'; }],
    ['an empty place at the beginning', 'math-g1-market', quiz('? + 3 = 8', ['5', '4'], 0)], ['a sign to find', 'math-g1-market', quiz('5 … 3 = 8', ['+', '-'], 0)],
    ['sums to choose from', 'math-g1-market', quiz('Phép tính nào đúng?', ['5 + 2 = 7', '5 + 2 = 8'], 0)], ['the wrong one to find', 'math-g1-market', quiz('Phép tính nào sai?', ['5 + 2 = 7', '5 + 2 = 8'], 1)], ['right or wrong', 'math-g1-market', quiz('5 + 2 = 8. Đúng hay sai?', ['Sai', 'Đúng'], 0)],
    ['tens', 'math-g1-market', quiz('5 + 5 = ?', ['1 chục', '2 chục'], 0)], ['a part of a sum', 'math-g1-market', quiz('Trong phép cộng 5 + 2, số đứng đầu là số nào?', ['5', '2'], 0)], ['two baskets for a sum with an empty place', 'math-g1-market', s => { quiz('4 + ? = 7', ['3', '2'], 0)(s); s[2][0].items[0].groups = { image: 'orange', counts: [4, 3] }; }],
    ['one basket for the known part', 'math-g1-market', s => { quiz('7 = 4 + ?', ['3', '2'], 0)(s); s[2][0].items[0].groups = { image: 'orange', counts: [4] }; }], ['a piece at the beginning', 'math-g1-market', s => { const q = s[4][0].items[0]; q.before = ''; q.after = '+ 3 = 8'; q.pieces = ['4', '5']; q.answer = '5'; delete q.have; delete q.total; }],
    ['how many baskets there are', 'math-g1-market', s => { s[1][0].instruction.text = 'Con gộp 2 rổ lại nhé.'; }], ['only how far the frog jumps', 'math-g1-market', s => { s[3][0].instruction.text = 'Con cho ếch nhảy thêm 3 bước nhé!'; }], ['only where the frog lands', 'math-g1-market', s => { s[3][0].instruction.text = 'Con cho ếch nhảy tới số 9 nhé!'; }],
    ['a boat that is partly full', 'math-g1-market', s => { const q = s[5][0].items[0]; q.prompt.text = `Thuyền có 2 quả, cần đủ ${q.goal + 2} quả. Con chở thêm nhé.`; }],
    /* From the second review of phase 5: right lessons that were refused. */
    ['sums that are all true, with a picture', 'math-g1-market', s => { quiz('Phép tính nào đúng?', ['5 + 2 = 7', '4 + 1 = 5'], 0)(s); s[2][0].instruction.text = 'Con chọn nhé.'; s[2][0].items[0].groups = { image: 'orange', counts: [5, 2] }; }],
    ['sums that are all true, with a story', 'math-g1-market', quiz('Có 5 quả, ăn 2 quả. Phép tính nào đúng?', ['5 - 2 = 3', '5 + 2 = 7'], 0)], ['sums that are all true, with a story in the task', 'math-g1-market', s => { quiz('Phép tính nào đúng?', ['5 + 2 = 7', '5 - 2 = 3'], 0)(s); s[2][0].instruction.text = 'Có 5 quả, thêm 2 quả.'; }],
    ['another question about true sums', 'math-g1-market', quiz('Đâu là phép trừ?', ['5 - 2 = 3', '5 + 2 = 7'], 0)], ['the biggest result', 'math-g1-market', quiz('Phép tính nào có kết quả lớn nhất?', ['3 + 2 = 5', '4 + 4 = 8', '1 + 1 = 2'], 1)],
    ['a mistake to put right', 'math-g1-market', quiz('Bin tính sai rồi. Con chọn phép tính đúng giúp Bin.', ['5 + 2 = 7', '5 + 2 = 8'], 0)], ['a mistake to find', 'math-g1-market', quiz('Phép tính nào nhầm?', ['5 + 2 = 7', '5 + 2 = 8'], 1)],
    ['a wrong sum in a question', 'math-g1-market', quiz('Bin viết 5 + 2 = 8. Kết quả phải là mấy?', ['7', '8'], 0)], ['right or not right', 'math-g1-market', quiz('5 + 2 = 8', ['Đúng', 'Không đúng'], 1)], ['somebody who calls it wrong', 'math-g1-market', quiz('Na nói 5 + 2 = 8 là sai. Na đúng hay sai?', ['Đúng', 'Sai'], 0)],
    ['three baskets for more than ten', 'math-g1-market', s => { quiz('12 + 3 = ?', ['15', '14'], 0)(s); s[2][0].items[0].groups = { image: 'orange', counts: [10, 2, 3] }; }], ['what is left and what is taken away', 'math-g1-market', s => { quiz('9 - 3 = ?', ['6', '5'], 0)(s); s[2][0].items[0].groups = { image: 'orange', counts: [6, 3] }; }],
    ['a half', 'math-g1-market', quiz('1/2 của 8 = ?', ['4', '2'], 0)], ['a division with something left over', 'math-g1-market', quiz('17 chia 5 được mấy?', ['3', '4'], 0)],
    ['baskets that are counted', 'math-g1-market', s => { s[1][0].instruction.text = 'Con gộp 2 rổ thành 1 rổ nhé.'; }], ['one step for every tap', 'math-g1-market', s => { s[3][0].instruction.text = 'Mỗi lần bấm, ếch nhảy 1 bước.'; }], ['the length of the number line', 'math-g1-market', s => { s[3][0].instruction.text = 'Tia số có từ 0 đến 10. Con cho ếch nhảy 3 bước.'; }], ['the home of the frog', 'math-g1-market', s => { s[3][0].instruction.text = 'Tổ của ếch ở số 9. Con cho ếch nhảy về tổ nhé.'; }],
    ...['Con chọn 2 rổ để thuyền chở vừa đủ nhé', 'Chở 2 rổ, mỗi rổ 4 quả', 'Chở gấp đôi 4 quả', 'Thuyền chở vừa đủ 1 chục quả', 'Chở nhiều hơn 6 quả, ít hơn 8 quả'].map((text): [string, string, (s: Loose) => void] => [`a boat: ${text}`, 'math-g1-market', s => { s[5][0].items[0].prompt.text = text; }]),
    ['lanterns that belong together in another way', 'math-g1-market', s => { s[6][0].items[0].a.text = '5 + 4'; s[6][0].items[0].b.text = '9 - 4'; }],
    ['a story without numbers', 'math-g1-market', s => { s[1][0].instruction.text = 'Gộp hai rổ lại nhé!'; }], ['a time of day', 'math-g1-market', s => { s[6][0].items[0].a.text = '7:30'; s[6][0].items[0].b.text = '19:30'; s[6][0].items[0].praise = null; }],
  ])('%s is fine', (_name, id, change) => { expect(wrong(id, change)).toEqual([]); });
  const praise = (text: string) => wrong('math-g1-market', s => { s[2][0].items[0].praise = text; });
  test('right sums, half sums and other uses of numbers are never called wrong', () => {
    for (const text of ['5 + 3 = 8', '3 x 4 = 12', '(2 + 3) × 4 = 20', '4 × (2 + 3) = 20', '17 : 5 = 3 (dư 2)', '17 : 5 = 3 dư 2', '999 + 1 = 1 000', '999 + 1 = 1.000', '? + 3 = 8', '… - 3 = 5', 'x + 3 = 8', '□ + 3 = 8', '1 1/2 > 1', '0,5 + 0,5 = 1', '5 quả thêm 3 = 8', 'Năm thêm 3 = 8',
      '5 cm + 3 cm = 8 cm', '1 m = 100 cm', '10 = 1 chục', '12 = 1 chục và 2 đơn vị', '8 = 5 và 3', '6 = 2 nhóm 3', '5 + 3 = 8, 8 - 3 = 5', 'Câu 3: 5 + 2 = 7', 'Câu 3: 5 > 4', '7:30 = 7 giờ 30 phút', '5+3=8', '5 + 2 = 8 là sai.', '"5 + 2 = 8" chưa đúng', 'Có phải 5 > 6?', '5 + 2 = 7\n8 - 1 = 7', '(5 + 2 = 7)', '3 < 5 < 8', '8 = 5 + 3 = 4 + 4',
      '8 bớt đi 3 = 5', '5 thêm vào 3 = 8', '5 gộp 3 = 8', 'Gấp đôi 4 = 8', '1/2 của 8 = 4', '1/2 của 6 + 2 = 4', '10 = 7 quả đỏ và 3 quả xanh', '10 + 5 = 10 và 5 đơn vị', 'Rổ 1 = 5 quả, rổ 2 = 3 quả', '7h30 = 7 giờ 30 phút', '3x4 = 12', '3 · 4 = 12', 'Bin cao 1m20 = 120 cm', '2 giờ 5 > 1 giờ 50', '1m2 = 100dm2', 'Half of 8 = 4', 'Double 4 = 8',
      '17 : 5 = 3, dư 2', '17 : 5 = 3 còn dư 2', '17 : 5 = 3; dư 2', '17 : 5 = 3 R 2', '20 : 3 = 6. Còn dư 2 cái kẹo.', 'Nếu 5 + 2 = 8 thì sẽ thừa một quả.', 'Không phải 5 + 2 = 8 đâu con nhé.', 'Bin tính nhầm rồi. 5 + 2 = 8', 'Con thấy 4 + 3 = 8 ở bảng?', 'Bài 2 – 5 + 3 = 8', 'Trang 5 - 3 + 2 = 5', '1/ 5 + 3 = 8', '1) 5 + 3 = 8', 'Lấy 10 bớt 4 + 1 = 5']) expect(praise(text), text).toEqual([]);
  });
  test('wrong sums are found in the middle of words', () => {
    for (const text of ['5 + 3 = 9', 'Đúng rồi, 5 + 3 = 9 quả.', 'Phép cộng 5 + 3 = 9', 'Con nhớ: 5 > 6 nhé', '5 + 3 = 8 và 2 + 2 = 5', '5 + 3 = 9 và 2 + 2 = 4', '(5 + 3 = 9)', '5 + 3 = 9 (con đếm lại nhé)', '(2 + 3) × 4 = 14', 'Câu 2: 5+3=9', '3 x 4 = 13', 'Con thấy chưa? 5 + 3 = 9', '1) 5 + 3 = 9', '5 + 3 = 8 và 8 - 3 = 4', '5 > 8 và 3 < 5', 'Có 5 quả, thêm 3 quả. 5 + 3 = 9 quả.', '12 : 4 = 4', '1/2 < 1/4']) expect(praise(text), text).toHaveLength(1);
  });
  test('a boat that is asked for something else', () => {
    const boat = (text: string, goal: string[]) => { const l = JSON.parse(readFileSync('tests/library/english/grade-1/en-g1-farm/lesson.json', 'utf8')) as Lesson, q = (l.stops[5]!.activities[0] as Loose).items[0]; q.prompt.text = text; q.choices = ['cow', 'red hen', 'hen', 'pig'].map(t => ({ text: t, image: 'cow' })); q.goal = goal; return checkSums(l).map(i => i.message); };
    expect(boat('Take the cow and the pig.', ['cow', 'hen'])).toEqual(['Đề nhắc tới "pig" nhưng "pig" không nằm trong các món phải chở', 'Thuyền phải chở cả "hen" nhưng đề không nhắc tới']);
    expect(boat('Take the cow and the pig.', ['cow', 'pig', 'hen'])).toEqual(['Thuyền phải chở cả "hen" nhưng đề không nhắc tới']);
    for (const [text, goal] of [['Take the cow and the pig.', ['cow', 'pig']], ['Take the red hen and the cow.', ['red hen', 'cow']], ['Take everybody but not the pig.', ['cow', 'red hen', 'hen']], ['Take two animals with four legs.', ['cow', 'pig']], ['Put the cow on the boat of the pig.', ['cow']], ['No pig, please. Take the cow and the hen.', ['cow', 'hen']], ['Don’t take the pig.', ['cow', 'hen', 'red hen']], ['Leave the pig at home. Take the cow.', ['cow']], ['Take the cow and the hen on the boat.', ['cow', 'hen']]] as const) expect(boat(text, [...goal]), text).toEqual([]);
  });
});
