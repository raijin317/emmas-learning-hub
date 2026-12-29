/* The seven newer games: good ones pass, and each rule is proven by breaking one thing in a good one. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Art } from '#art';
import { applyPatch, checkLesson, exercisesOf, fieldsOf, GAMES, Program, scoredItems, Subject, type Context, type GameName, type Lesson } from './index.ts';
import { EN_GAMES, gameOf, VI_GAMES } from '../../../tests/helpers/games.ts';
import { SAMPLES } from '../../../tests/helpers/samples.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests break games in ways the types forbid
type Loose = any;
const json = (path: string): Loose => JSON.parse(readFileSync(`${SAMPLES}/${path}`, 'utf8'));
const place = (subject: string): Context => ({ subject: Subject.parse(json(`${subject}/subject.json`)), program: Program.parse(json(`${subject}/grade-1/program.json`)), pictures: new Set(Object.keys(Art.book)), covers: new Set(Art.covers), scenes: new Set(Object.keys(Art.stage)), learnt: new Map(), rhymes: new Map(), audio: new Set() });
const PLACES = { vi: place('math'), en: place('english') }, FILES = { vi: 'math/grade-1/math-g1-market', en: 'english/grade-1/en-g1-farm' };
type Which = keyof typeof FILES;
/** A sample lesson with this game in the place of its first one. */
const withGame = (which: Which, game: Loose): Loose => { const l = json(`${FILES[which]}/lesson.json`), spare = l.stops.findIndex((s: Loose) => s.kind === 'game'); l.stops[spare].activities = [game]; l.skillTags = [...new Set(scoredItems(l).map(i => i.skill))]; return l; };
const messages = (which: Which, name: GameName, damage: (g: Loose) => void = () => {}, ctx: Partial<Context> = {}) => { const game: Loose = gameOf(which === 'vi' ? VI_GAMES : EN_GAMES, name); damage(game); return checkLesson(withGame(which, game), { ...PLACES[which], ...ctx }).issues.map(i => `${i.where.replace(/^stops\.\d\.activities\.0\.?/, '')}: ${i.message}`); };

test('there is an example of every newer game', () => { expect(VI_GAMES.map(g => g.template)).toEqual(GAMES.slice(3)); expect(EN_GAMES.map(g => g.template)).toEqual(GAMES.slice(3).filter(g => g !== 'balance-scale')); });
test.each(VI_GAMES.map(g => g.template))('a good %s passes in Maths', name => { expect(messages('vi', name)).toEqual([]); });
test.each(EN_GAMES.map(g => g.template))('a good %s passes in English', name => { expect(messages('en', name)).toEqual([]); });

describe('a game is refused when', () => {
  const cases: [name: string, which: Which, game: GameName, damage: (g: Loose) => void, message: RegExp][] = [
    ['there are two rounds', 'vi', 'market-stall', g => { g.items.pop(); }, /cần đúng 3 lượt/],
    ['the customer wants nothing', 'vi', 'market-stall', g => { g.items[2].goods[1].want = 0; }, /^items\.2: Khách chưa cần món nào/],
    ['the customer wants more than the basket holds', 'vi', 'market-stall', g => { g.items[2].goods[1].want = 9; g.items[2].goods[0].want = 2; }, /Khách cần 11 món, giỏ chỉ vừa 10/],
    ['the customer says another number', 'vi', 'market-stall', g => { g.items[0].goods[0].want = 3; }, /^items\.0: Khách nói 4 "quả cam" nhưng want ghi 3/],
    ['the customer says another number in words', 'en', 'market-stall', g => { g.items[1].goods[1].want = 2; }, /Khách nói 3 "book" nhưng want ghi 2/],
    ['a thing is wanted that the customer does not name', 'vi', 'market-stall', g => { g.items[0].goods[1].want = 1; }, /Khách nói 0 "quả dâu" nhưng want ghi 1/],
    ['two goods look the same', 'vi', 'market-stall', g => { g.items[0].goods[1].image = 'orange'; }, /Hai món cùng hình "orange"/],
    ['the customer cannot be drawn', 'vi', 'market-stall', g => { g.items[0].customer = 'dragon'; }, /^items\.0\.customer: Chưa có hình "dragon"/],
    ['a thing belongs to a basket that is not there', 'vi', 'sort-baskets', g => { g.items[0].basket = 'none'; }, /^items\.0: Không có giỏ "none"/],
    ['a basket stays empty', 'vi', 'sort-baskets', g => { g.baskets.push({ id: 'same', text: 'Bằng 5' }); }, /Giỏ "Bằng 5" không có món nào/],
    ['two baskets have the same name', 'vi', 'sort-baskets', g => { g.baskets[1].text = 'bé hơn 5'; }, /Hai giỏ cùng tên "bé hơn 5"/],
    ['two baskets share an id', 'vi', 'sort-baskets', g => { g.baskets[1].id = 'less'; }, /Hai giỏ cùng mã "less"/],
    ['the name of a basket is too long', 'vi', 'sort-baskets', g => { g.baskets[1].text = 'Các số lớn hơn số năm'; }, /quá 20 chữ/],
    ['a number lies in the wrong basket', 'vi', 'sort-baskets', g => { g.items[0].basket = 'more'; }, /^items\.0: "3" không thuộc giỏ "Lớn hơn 5"/],
    ['a number fits two baskets', 'vi', 'sort-baskets', g => { g.baskets[1].text = 'Bé hơn 20'; }, /"3" cũng hợp với giỏ "Bé hơn 20"/],
    ['the same thing comes twice', 'vi', 'sort-baskets', g => { g.items[1].thing.text = '3'; g.items[1].basket = 'less'; }, /"3" bị lặp/],
    ['a wrong tile looks like the right one', 'vi', 'treasure-path', g => { g.items[0].steps[1].wrong[0].text = '6'; }, /^items\.0\.steps\.1: "6" bị lặp/],
    ['a tile holds too much', 'vi', 'treasure-path', g => { g.items[0].steps[1].wrong[0].text = 'mười chín'; }, /"mười chín" quá dài để viết trên ô \(tối đa 8 ký tự\)/],
    ['a tile has another result', 'vi', 'treasure-path', g => { g.items[2].steps[0].right.text = '5 + 1'; }, /^items\.2\.steps\.0: Ô đúng "5 \+ 1" không hợp với đề/],
    ['a wrong tile has the same result', 'vi', 'treasure-path', g => { g.items[2].steps[0].wrong[0].text = '7 + 0'; }, /Ô "7 \+ 0" cũng hợp với đề/],
    ['the path goes down when it should go up', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đi từ số bé đến số lớn'; g.items[0].steps[1].right.text = '1'; }, /từ bé đến lớn nhưng các số là 2, 4, 1, 8, 10/],
    ['a wrong tile also goes up', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đi từ số bé đến số lớn'; }, /^items\.0\.steps\.0: Ô "3" cũng đúng thứ tự/],
    ['the odd one is not there', 'vi', 'odd-one-out', g => { g.items[0].odd = 'con cá'; }, /"con cá" không nằm trong các món/],
    ['the reason is not offered', 'vi', 'odd-one-out', g => { g.items[0].reason = 'Vì thế'; }, /Lý do đúng "Vì thế" không nằm/],
    ['two reasons are the same', 'vi', 'odd-one-out', g => { g.items[2].reasons[1] = g.items[2].reasons[0]; }, /Hai lý do giống nhau/],
    ['the scale is level from the start', 'vi', 'balance-scale', g => { g.items[0].right = 5; }, /^items\.0: Hai bên đã bằng nhau từ đầu/],
    ['one side of the scale is too full', 'vi', 'balance-scale', g => { g.items[1].left = [6, 5]; }, /Bên trái có 11, mỗi bên cân chỉ vừa 10/],
    ['the missing wagon is not on the train', 'vi', 'missing-piece', g => { g.items[0].gap = 4; }, /gap: 4\) phải từ 0 đến 3/],
    ['another wagon fits too', 'vi', 'missing-piece', g => { g.items[1].cells[1].text = '<'; g.items[1].cells = g.items[1].cells.slice(0, 3); g.items[1].cells[2].text = '7'; g.items[1].others[0].text = '8'; }, /"8" cũng đúng/],
    ['the missing number is wrong', 'vi', 'missing-piece', g => { g.items[1].cells[2].text = '5'; }, /Đáp án "5" không đúng: 6 \+ 5 = 9/],
    ['the row of numbers is broken', 'vi', 'missing-piece', g => { g.items[0].cells[2].text = '9'; }, /Toa đúng "9" không hợp với dãy số, phải là 6/],
    ['the right number of a row is offered as a wrong one', 'vi', 'missing-piece', g => { g.items[0].cells[2].text = '5'; g.items[0].others[0].text = '6'; }, /toa còn thiếu là 6, không phải "5"/],
    ['a wagon to choose is the right one', 'vi', 'missing-piece', g => { g.items[0].others[0].text = '6'; }, /"6" bị lặp/],
    ['the answer does not float by', 'vi', 'catch-by-ear', g => { g.items[0].answer = '8'; }, /"8" không nằm trong các món đang bay/],
    ['the same thing is asked twice in a row', 'vi', 'catch-by-ear', g => { g.items[1].answer = '7'; }, /"7" được hỏi hai lần liền nhau/],
    ['the path does not count on', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm thêm 2 tới kho báu'; g.items[0].steps[2].right.text = '9'; }, /Đề "Đếm thêm 2 tới kho báu" nhưng đường đi có 6 rồi tới 9/],
    ['the path counts back the wrong way', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm lùi 2 nhé'; }, /nhưng đường đi có 2 rồi tới 4/],
    ['the customer asks politely for another number', 'en', 'market-stall', g => { g.items[1].prompt.text = 'Can I have two books, please?'; }, /Khách nói 2 "book" nhưng want ghi 3/],
    ['the voice says another sum', 'vi', 'catch-by-ear', g => { g.items[1].answer = '9'; }, /Đáp án "9" không đúng: 2 \+ 3 = 9/],
    ['the voice says another word', 'en', 'catch-by-ear', g => { g.items[0].answer = 'cow'; }, /Máy đọc "pig" nhưng đáp án là "cow"/],
    ['a number is hidden behind a picture', 'en', 'catch-by-ear', g => { g.things[0].text = '2 cows'; g.items[2].answer = '2 cows'; }, /không thấy số trong "2 cows"/],
    ['an English game speaks Vietnamese', 'en', 'odd-one-out', g => { g.items[0].reasons[2] = 'Vì đó là quả.'; }, /còn chữ tiếng Việt: "Vì đó là quả\."/],
  ];
  test.each(cases)('%s', (_name, which, game, damage, message) => { expect(messages(which, game, damage).join('\n')).toMatch(new RegExp(message.source, 'm')); });
  test('the subject does not use it', () => {
    const { subject } = PLACES.vi, few = { ...subject, games: ['lantern-pairs' as const, 'sort-baskets' as const] };
    expect(messages('vi', 'balance-scale', () => {}, { subject: few }).join()).toMatch(/Môn Toán không dùng trò chơi "balance-scale"\. Được dùng: lantern-pairs, sort-baskets/);
    expect(messages('vi', 'sort-baskets', () => {}, { subject: few })).toEqual([]);
  });
});

describe('a good game is not refused because of', () => {
  const cases: [name: string, which: Which, game: GameName, change: (g: Loose) => void][] = [
    ['a customer who tells a story', 'vi', 'market-stall', g => { g.items[0].prompt.text = 'Bà đã có 1 quả cam. Bà cần 5 quả cam để làm nước.'; }],
    ['a customer who has some already', 'en', 'market-stall', g => { g.items[1].prompt.text = 'I have one teddy. I want one kite and three books, please.'; }],
    ['a customer who asks for half', 'en', 'market-stall', g => { g.items[0].prompt.text = 'I need half of 4 oranges.'; }],
    ['wrong sums that have to be sorted', 'vi', 'sort-baskets', g => { g.baskets[0].text = 'Đúng'; g.baskets[1].text = 'Sai'; g.items.forEach((q: Loose, n: number) => { q.thing.text = q.basket === 'less' ? `${n} + 1 = ${n + 1}` : `${n} + 1 = 0`; }); }],
    ['baskets for even and odd', 'vi', 'sort-baskets', g => { g.baskets[0].text = 'Số lẻ'; g.baskets[1].text = 'Số chẵn'; g.items[2].thing.text = '4 + 1'; }],
    ['a path that counts', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm từ bé đến lớn, mỗi lần thêm 2'; }],
    ['a path that counts by two', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm thêm 2 tới kho báu'; }],
    ['a path that names how many numbers', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm thêm 3 số'; g.items[0].start.text = '4'; g.items[0].steps = ['5', '6', '7'].map(n => ({ right: { text: n }, wrong: [{ text: '20' }] })); }],
    ['a path that goes on with some numbers', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm tiếp 3 số nhé'; g.items[0].start.text = '5'; g.items[0].steps = ['6', '7', '8'].map(n => ({ right: { text: n }, wrong: [{ text: '20' }] })); }],
    ['a path that counts tiles', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Con đếm thêm 4 ô nữa'; g.items[0].start.text = '3'; g.items[0].steps = ['4', '5', '6', '7'].map(n => ({ right: { text: n }, wrong: [{ text: '20' }] })); }],
    ['a path that names steps back', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm lùi 4 bước về nhà'; g.items[0].start.text = '6'; g.items[0].steps = ['5', '4', '3', '2'].map(n => ({ right: { text: n }, wrong: [{ text: '20' }] })); }],
    ['a path that begins to count back', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đếm lùi 10, 9, 8'; g.items[0].start.text = '10'; g.items[0].steps = ['9', '8', '7'].map(n => ({ right: { text: n }, wrong: [{ text: '20' }] })); }],
    ['a path of even numbers', 'vi', 'treasure-path', g => { g.items[0].prompt.text = 'Đi qua các số chẵn'; }],
    ['a row of numbers with a rule of its own', 'vi', 'missing-piece', g => { const q = g.items[0]; q.cells = ['1', '2', '4', '8'].map(text => ({ text })); q.gap = 3; q.others = [{ text: '6' }]; }],
    ['a train that says the same twice', 'vi', 'missing-piece', g => { const q = g.items[0]; q.cells = ['1', '2', '1', '2'].map(text => ({ text })); q.gap = 3; q.others = [{ text: '1' }, { text: '3' }]; }],
    ['a word called by its meaning', 'en', 'catch-by-ear', g => { g.items[0].prompt.text = 'It says oink.'; }],
    ['a sum that is wrong on purpose', 'vi', 'odd-one-out', g => { const q = g.items[1]; q.prompt.text = 'Phép tính nào sai?'; q.things = ['1+1=2', '1+2=3', '1+3=5'].map(text => ({ text })); q.odd = '1+3=5'; q.reasons = ['Vì 1 + 3 = 4', 'Vì 1 + 3 = 2']; q.reason = 'Vì 1 + 3 = 4'; }],
  ];
  test.each(cases)('%s', (_name, which, game, change) => { expect(messages(which, game, change)).toEqual([]); });
});

test('a parent can change the words around these games, not the puzzle itself', () => {
  for (const [which, list] of [['vi', VI_GAMES], ['en', EN_GAMES]] as const) for (const game of list) {
    const l = withGame(which, structuredClone(game)) as Lesson, stop = l.stops.find(s => s.kind === 'game')!, fields = fieldsOf(l).filter(f => f.key.startsWith(`${stop.id}/`));
    expect(new Set(fields.map(f => f.label.replace(/ \d+$/, '')))).toEqual(new Set(['Lời hướng dẫn', 'Gợi ý khi sai', ...(game.praise ? ['Lời khen'] : [])]));
    const field = fields.find(f => /hint/.test(f.key))!, at = applyPatch(l, { changes: { [field.key]: 'New words' }, base: {}, hidden: [] }, new Set());
    expect(JSON.stringify(at)).toContain('New words');
  }
});
test('the kinds of exercise in a lesson are counted once', () => {
  expect(exercisesOf(withGame('vi', gameOf(VI_GAMES, 'sort-baskets')) as Lesson).sort()).toEqual(['choose', 'drag-drop', 'lantern-pairs', 'sort-baskets']);
});
