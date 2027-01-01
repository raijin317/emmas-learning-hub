/* Reviews and tests: they go over everything they promise, never show a word with a slip, and a test helps nobody. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Art } from '#art';
import { reviewLesson, TAUGHT, testLesson } from '../../../tests/helpers/sheets.ts';
import { SAMPLES } from '../../../tests/helpers/samples.ts';
import { checkEdited, checkLesson, exercisesOf, Program, questionsOf, scoredItems, Subject, type Context, type Lesson } from './index.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests break lessons in ways the types forbid
type Loose = any;
const json = (path: string): Loose => JSON.parse(readFileSync(`${SAMPLES}/vietnamese/${path}`, 'utf8'));
const base = json('pre-primary/vi-pre-ferry/lesson.json') as Lesson, review = (): Loose => reviewLesson(base), exam = (): Loose => testLesson(base);
const place: Context = { subject: Subject.parse(json('subject.json')), program: Program.parse(json('pre-primary/program.json')), pictures: new Set(Object.keys(Art.book)), covers: new Set(Art.covers), scenes: new Set(Object.keys(Art.stage)), learnt: new Map(), rhymes: TAUGHT, audio: new Set() };
const issues = (l: Loose, more: Partial<Context> = {}) => checkLesson(l, { ...place, ...more }).issues.map(i => `${i.where}: ${i.message}`);
const act = (l: Loose, sheet: number, activity = 0) => l.stops[sheet - 1].activities[activity];

test('the sample review and the sample test pass', () => { expect(issues(review())).toEqual([]); expect(issues(exam())).toEqual([]); });
test('every question is scored once, and the questions after a passage count as understanding it', () => {
  const items = scoredItems(review()); expect(items).toHaveLength(18); expect(items.filter(i => i.source === 'comprehension').map(i => i.id)).toEqual(['ask-1', 'ask-2']);
  expect(exercisesOf(review())).toEqual(['listen-choose', 'choose', 'columns', 'fill-letters', 'swap-part', 'order']);
});
test('a question belongs to the lessons whose rhymes its right answer holds', () => {
  const by = questionsOf(review(), TAUGHT); expect([...by.keys()]).toEqual(['vi-pre-one', 'vi-pre-two']);
  expect(by.get('vi-pre-two')).toContain('find-1'); expect(by.get('vi-pre-one')).not.toContain('find-1'); // "gấu" is only a wrong option there
  expect(by.get('vi-pre-one')).toContain('swap-2'); expect(by.get('vi-pre-two')).toContain('swap-2'); // gấu becomes gói
});

describe('a review is refused when', () => {
  test.each<[string, (l: Loose) => void, RegExp]>([
    ['it has another kind of stop', l => { l.stops[0].kind = 'practice'; }, /^stops: Bài ôn tập gồm các phiếu/],
    ['the finish line is missing', l => { l.stops.pop(); }, /^stops: Bài ôn tập gồm các phiếu/],
    ['a sheet belongs to no part', l => { l.parts[1].stops.pop(); }, /^parts: Các buổi phải gồm đủ/],
    ['the parts are in another order', l => { l.parts.reverse(); }, /^parts: Các buổi phải gồm đủ/],
    ['one part is too long', l => { l.parts[0].minutes = 11; l.durationMinutes = 21; }, /^parts\.0: Buổi "Từ" dài 11 phút/],
    ['the minutes do not add up', l => { l.durationMinutes = 10; }, /^durationMinutes: Các buổi cộng lại là 15 phút/],
    ['it does not say what it reviews', l => { delete l.reviews; }, /^form: Bài ôn tập cần có reviews/],
    ['it reviews a lesson that comes later', l => { l.reviews.push('vi-pre-three'); }, /^reviews: Bài "vi-pre-three" không đứng trước/],
    ['a lesson has only one question', l => { l.reviews = ['vi-pre-one', 'vi-pre-four']; }, /^reviews: Bài "vi-pre-four" mới có 1 câu, cần ít nhất 2/],
    ['a rhyme is asked nowhere', l => { l.reviews.push('vi-pre-four'); }, /^reviews: Chưa có câu nào ôn vần: au$/],
    ['it teaches new words', l => { l.newWords = [{ text: 'ao', note: 'hồ nhỏ' }]; }, /^newWords: Bài ôn tập không dạy/],
    ['a question has no hint', l => { act(l, 1).items[0].hints = []; }, /^stops\.0\.activities\.0\.items\.0\.hints: Câu hỏi chưa có gợi ý/],
    ['the columns have no hint', l => { act(l, 2).hints = []; }, /^stops\.1\.activities\.0\.hints: Câu hỏi chưa có gợi ý/],
    ['a rhyme was not taught yet', l => { act(l, 2).items[0].b = 'con'; }, /items\.0: "gà con" có vần bé chưa học: on \(con\)/],
    ['a tile holds a rhyme that was not taught yet', l => { act(l, 4, 1).items[0].choices.push('gắn'); }, /có vần bé chưa học: ăn \(gắn\)/],

    ['a word can be joined with two others', l => { act(l, 2).items[1].b = 'mái'; }, /"mái" có ở hai cặp/],
    ['a card of the first kind holds two syllables', l => { act(l, 2).items[0].b = 'bé gái'; }, /"bé gái" phải là đúng một tiếng/],
    ['half a sentence is too long', l => { act(l, 5).items[0].b = 'hái quả táo to ở nhà bà.'; act(l, 5).items[0].a = 'Gấu'; act(l, 5).items[1].b = 'ở cái hồ to ở nhà bà và bé.'; }, /quá dài để viết trên thẻ/],
    ['two halves make no whole sentence', l => { act(l, 5).items[0].b = 'hái táo'; }, /"Gấu to hái táo" phải là một câu/],
    ['a sentence in pieces has no full stop', l => { act(l, 5, 1).items[0].pieces[3] = 'to'; }, /"Voi có còi to" phải là một câu/],

    ['a word does not begin with one of the letters', l => { act(l, 3).items[0].word = 'cáo'; }, /Từ "cáo" không bắt đầu bằng g hay gh/],
    ['one of the letters is never needed', l => { act(l, 3).items[1].word = 'gỗ'; }, /Chưa có từ nào bắt đầu bằng "gh"/],
    ['two words have the same picture', l => { act(l, 3).items[1].image = 'bear'; }, /"hình bear" có hai lần/],
    ['a letter is no onset', l => { act(l, 3).letters[1] = 'w'; }, /"w" không phải âm đầu/],

    ['two parts of the word change', l => { act(l, 4).items[0].choices[1] = 'bài'; }, /"bài" phải khác "táo" đúng một chỗ là chữ đầu/],
    ['a tile changes nothing', l => { act(l, 4).items[0].choices[1] = 'táo'; }, /"táo" phải khác "táo" đúng một chỗ/],
    ['a tile changes another part', l => { act(l, 4, 2).items[0].choices[0] = 'nâu'; }, /"nâu" phải khác "dâu" đúng một chỗ là dấu/],
    ['the right tile is missing', l => { act(l, 4).items[0].choices = ['báo', 'sáo']; }, /Các thẻ chưa có "cáo"/],
    ['there is no first letter to change', l => { act(l, 4).items[0].from.word = 'áo'; }, /"áo" không có chữ đầu để đổi/],

    ['the passage has too few questions', l => { act(l, 6, 1).items.pop(); }, /Phần Hiểu bài có 1 câu/],
    ['an answer about the passage has no picture', l => { act(l, 6, 1).items[0].options[1] = { id: 'b', text: 'cá' }; }, /có lựa chọn chưa có hình/],
    ['a line of the passage holds two sentences', l => { act(l, 6).sentences[1] = 'Cá sấu ở hồ. Hồ to.'; }, /có 2 câu, mỗi dòng phải là đúng một câu/],
  ])('%s', (_name, damage, message) => { const l = review(); damage(l); expect(issues(l, { rhymes: new Map([...TAUGHT, ['au', 'vi-pre-four'], ['ô', 'vi-pre-four']]) }).join('\n')).toMatch(new RegExp(message.source, `${message.flags}m`)); });
  test('two cards make a word the child has learnt, but it is not the pair', () => { const l = review(); expect(issues(l, { learnt: new Map([['gà mái', 'x'], ['cá mái', 'x']]) })).toEqual(['stops.1.activities.0.items.1: "cá mái" cũng là một từ, nên bé nối được hai cách']); });
  test('the program teaches no rhymes', () => { const program = structuredClone(place.program); delete program.reading!.rhymes; expect(issues(review(), { program }).join('\n')).toMatch(/^form: .*chưa có bài ôn tập/); });
});
describe('a test is refused when', () => {
  test.each<[string, (l: Loose) => void, RegExp]>([
    ['a question has a hint', l => { act(l, 1).items[0].hints = ['Con nghe lại nhé.']; }, /^stops\.0\.activities\.0\.items\.0\.hints: Bài kiểm tra không có gợi ý/],
    ['the columns have a hint', l => { act(l, 2).hints = ['Con đọc lại nhé.']; }, /^stops\.1\.activities\.0\.hints: Bài kiểm tra không có gợi ý/],
    ['a wrong answer shows the sentence again', l => { act(l, 6, 1).items[0].quote = 'Gấu to đi hái táo.'; }, /hãy bỏ quote/],
    ['the letters come with their rule', l => { act(l, 3).rule = 'gh đứng trước i, e, ê.'; }, /hãy bỏ rule/],
    ['a lesson has no question at all', l => { l.reviews.push('vi-pre-four'); }, /^reviews: Bài "vi-pre-four" mới có 0 câu, cần ít nhất 1/],
  ])('%s', (_name, damage, message) => { const l = exam(); damage(l); expect(issues(l, { rhymes: new Map([...TAUGHT, ['au', 'vi-pre-four']]) }).join('\n')).toMatch(new RegExp(message.source, `${message.flags}m`)); });
  test('one question for a lesson is enough', () => { const l = exam(); l.reviews.push('vi-pre-four'); expect(issues(l, { rhymes: new Map([...TAUGHT, ['ô', 'vi-pre-four']]) })).toEqual([]); });
});
test('an ordinary lesson has neither worksheets nor parts', () => {
  const sheet = { ...structuredClone(base), stops: [review().stops[0], ...base.stops.slice(1)] }, parts = { ...structuredClone(base), parts: [{ title: 'Từ', minutes: 5, stops: ['s1'] }] };
  expect(issues(sheet, { rhymes: new Map() }).join('\n')).toMatch(/Đường đi chưa đúng/); expect(issues(parts, { rhymes: new Map() })).toEqual([expect.stringMatching(/^form: reviews và parts chỉ dùng cho/)]);
});
test('a parent may change the words around a question, and the lesson still opens', () => { for (const l of [review(), exam()] as Lesson[]) { act(l, 2).instruction.text = 'Con nối nhé.'; expect(checkEdited(l, false)).toEqual([]); } });
