/* Each rule is proven by breaking one thing in a real lesson that passes. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { Art } from '#art';
import { checkLesson, parse, Program, roads, scoredItems, structureOf, Subject, syllables, taught, wordTable, type Context, type Lesson } from './index.ts';
import { SAMPLES } from '../../../tests/helpers/samples.ts';
import { countSentences, looksVietnamese, texts } from './text.ts';

const json = (path: string): unknown => JSON.parse(readFileSync(`${SAMPLES}/${path}`, 'utf8'));
const drawn = { pictures: new Set(Object.keys(Art.book)), covers: new Set(Art.covers), scenes: new Set(Object.keys(Art.stage)), learnt: new Map<string, string>(), rhymes: new Map<string, string>(), audio: new Set<string>() };
const place = (subject: string, program: string): Context => ({ ...drawn, subject: Subject.parse(json(`${subject}/subject.json`)), program: Program.parse(json(`${subject}/${program}/program.json`)) });
const PLACES = { math: place('math', 'grade-1'), viet: place('vietnamese', 'pre-primary'), eng: place('english', 'grade-1') };
const FILES = { math: 'math/grade-1/math-g1-market', viet: 'vietnamese/pre-primary/vi-pre-ferry', eng: 'english/grade-1/en-g1-farm' };
type Which = keyof typeof FILES;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the tests break lessons in ways the types forbid
type Loose = any;
const lesson = (which: Which): Loose => json(`${FILES[which]}/lesson.json`);
const messages = (which: Which, damage: (l: Loose) => void = () => {}, ctx: Partial<Context> = {}) => { const l = lesson(which); damage(l); return checkLesson(l, { ...PLACES[which], ...ctx }).issues.map(i => `${i.where}: ${i.message}`); };
const act = (l: Loose, stop: number, activity = 0) => l.stops[stop].activities[activity];
const word = (text: string) => ({ text, image: 'fish' });
const bridge = (pieces: string[]) => ({ id: 'bridge', type: 'game', template: 'bridge-builder', instruction: { text: 'Build the bridge.' }, hints: ['Listen again.'], items: [1, 2, 3].map(n => ({ id: `bridge-${n}`, skill: 'en-vocab', prompt: { text: 'Listen.' }, pieces: [...pieces] })) });

test.each(['math', 'viet', 'eng'] as const)('the %s sample lesson passes', which => { expect(messages(which)).toEqual([]); });
test('an introduction may be written when the voice reads only the instruction', () => { expect(messages('viet', l => { const { text } = act(l, 0).instruction; act(l, 0).instruction = { text: `Hôm nay mình học vần ia. ${text}`, speech: text }; })).toEqual([]); });

describe('a lesson is refused when', () => {
  const cases: [name: string, which: Which, damage: (l: Loose) => void, message: RegExp][] = [
    ['the voice would read an introduction', 'viet', l => { act(l, 0).instruction.text = `Hôm nay mình học vần ia. ${act(l, 0).instruction.text}`; }, /mở đầu bằng lời giới thiệu/],
    ['a field is missing', 'math', l => { delete l.objective; }, /^objective: /],
    ['a field is unknown', 'math', l => { l.colour = 'red'; }, /colour/],
    ['a value has the wrong type', 'math', l => { l.order = 'hai'; }, /^order: /],
    ['the type of an activity is unknown', 'math', l => { act(l, 2).type = 'quiz'; }, /^stops\.2\.activities\.0/],
    ['the right answer is not an option', 'math', l => { act(l, 2).items[0].answer = 'z'; }, /Đáp án "z" không nằm trong/],
    ['the right piece is not among the pieces', 'math', l => { act(l, 4).items[0].answer = '7'; }, /Đáp án "7" không nằm trong/],
    ['two options look the same', 'math', l => { act(l, 2).items[0].options[0].text = '7'; }, /giống hệt nhau/],
    ['two options share an id', 'math', l => { act(l, 2).items[0].options[0].id = 'b'; }, /cùng mã "b"/],
    ['an item id is used twice', 'math', l => { act(l, 4).items[0].id = 'add-1'; }, /"add-1" bị dùng hai lần/],
    ['a skill is not declared by the subject', 'math', l => { act(l, 2).items[0].skill = 'math-fly'; }, /"math-fly" chưa khai báo/],
    ['skillTags forget a skill', 'viet', l => { l.skillTags = ['vi-word', 'vi-detail']; }, /"vi-sentence" nhưng skillTags chưa ghi/],
    ['skillTags promise a skill nobody practises', 'viet', l => { l.skillTags.push('vi-infer'); }, /"vi-infer" nhưng không có câu hỏi/],
    ['a sum is wrong', 'math', l => { act(l, 2).items[0].answer = 'a'; }, /Đáp án "6" không đúng: 5 \+ 2 = 6/],
    ['a question has no hint', 'math', l => { act(l, 2).items[0].hints = []; }, /chưa có gợi ý/],
    ['a game has no hint', 'math', l => { delete act(l, 5).hints; }, /^stops\.5\.activities\.0/],

    ['a stop is missing from the road', 'math', l => { l.stops.splice(0, 1); }, /Đường đi chưa đúng/],
    ['learning is not followed by practice', 'math', l => { l.stops.splice(4, 1); }, /Sau chặng Học "Ếch nhảy tiếp" phải là/],
    ['there is only one game', 'math', l => { l.stops.splice(5, 1); }, /Đường đi chưa đúng/],
    ['both games are the same kind', 'math', l => { const twin = structuredClone(l.stops[6]); twin.id = 's6'; twin.activities[0].id = 'x'; twin.activities[0].items.forEach((i: Loose) => { i.id = `x-${i.id}`; }); l.stops[5] = twin; }, /phải khác loại/],
    ['a Vietnamese lesson has a game', 'viet', l => { l.stops.splice(7, 0, lesson('math').stops[6]); }, /không có trò chơi/],
    ['an activity stands at the wrong stop', 'math', l => { l.stops[1].activities = l.stops[2].activities.splice(0, 1, ...l.stops[1].activities); }, /không dùng được dạng/],

    ['a game stop holds two games', 'math', l => { l.stops[5].activities.push({ ...l.stops[6].activities[0], id: 'more', template: 'bridge-builder', items: [1, 2, 3].map(n => ({ id: `m-${n}`, skill: 'math-add', prompt: { text: 'Xếp' }, pieces: ['1', '2', '3'] })) }); }, /chỉ có một trò chơi/],

    ['a longer note to check is left', 'math', l => { l.objective = 'Cộng trong 10 [Cần kiểm tra: số trang]'; }, /^objective: Còn chữ/],
    ['a note to check has extra spaces', 'math', l => { l.objective = 'Cộng [ cần  kiểm tra ]'; }, /^objective: Còn chữ/],
    ['a note to check is left in the text', 'math', l => { l.curriculumRef.text = 'Cộng trong 10 [cần kiểm tra]'; }, /Còn chữ \[cần kiểm tra\]/],
    ['an English lesson speaks Vietnamese', 'eng', l => { act(l, 2).items[0].hints[0] = 'Con nghe lại nhé.'; }, /còn chữ tiếng Việt: "Con nghe lại nhé\."/],
    ['an English title is Vietnamese', 'eng', l => { l.title = 'Nông trại'; }, /^title: .*tiếng Việt/],
    ['an English word is explained in Vietnamese', 'eng', l => { l.newWords = [{ text: 'hay', note: 'cỏ khô' }]; }, /^newWords\.0\.note: .*tiếng Việt/],
    ['the lesson is too long for the age', 'viet', l => { l.durationMinutes = 11; }, /tối đa 10 phút/],
    ['the ages do not fit the program', 'math', l => { l.ages = [6, 9]; }, /Độ tuổi phải nằm trong 6–7/],

    ['a picture does not exist', 'math', l => { act(l, 0).image = 'banana'; }, /Chưa có hình "banana"/],
    ['a picture on a boat does not exist', 'eng', l => { act(l, 5).items[0].choices[0].image = 'whale'; }, /Chưa có hình "whale"/],
    ['a scene does not exist', 'viet', l => { act(l, 5).scene = 'moon'; }, /Chưa có cảnh "moon"/],
    ['the cover does not exist', 'math', l => { l.cover = 'nothing'; }, /Chưa có ảnh bìa/],
    ['a recording is missing', 'viet', l => { act(l, 1).words[3].audio = 'co.mp3'; }, /Không thấy file âm thanh "co\.mp3"/],
    ['a recording points outside its folder', 'viet', l => { act(l, 1).words[3].audio = '../../co.mp3'; }, /Tên file âm thanh chưa đúng/],

    ['no baskets add up to the goal', 'math', l => { act(l, 5).items[0].choices = [2, 4, 6]; }, /Không có cách nào cộng các số 2, 4, 6 thành 7/],
    ['the boat needs something that is not offered', 'eng', l => { act(l, 5).items[0].goal = ['duck', 'goat']; }, /Đề cần "goat" nhưng không có/],
    ['the boat needs everything', 'eng', l => { act(l, 5).items[0].goal = ['cow', 'duck', 'hen', 'pig']; }, /không phải chọn/],
    ['two things for the boat look the same', 'eng', l => { act(l, 5).items[0].choices[0].image = act(l, 5).items[0].choices[1].image; }, /Hai món cùng hình/],
    ['a number is hidden behind a picture on the boat', 'eng', l => { act(l, 5).items[0].choices[0].text = '3 cows'; act(l, 5).items[0].goal = [act(l, 5).items[0].choices[1].text]; }, /không thấy số trong "3 cows"/],
    ['a number is hidden behind the picture of an answer', 'eng', l => { act(l, 2).items[0].options[0] = { id: act(l, 2).items[0].options[0].id, images: ['cow'], label: '3 brown cows' }; }, /không thấy số trong "3 brown cows"/],
    ['a picture of two is called three', 'eng', l => { act(l, 2).items[0].options[0] = { id: act(l, 2).items[0].options[0].id, images: ['cow', 'cow'], label: '3 cows' }; }, /không thấy số trong "3 cows"/],
    ['a number is hidden behind the picture of a pair', 'eng', l => { act(l, 6).items[0].b.text = '3 cows'; }, /không thấy số trong "3 cows"/],
    ['the boat offers the same thing twice', 'eng', l => { act(l, 5).items[0].choices[0] = { text: 'hen', image: 'cow' }; }, /"hen" bị lặp/],
    ['two pairs show the same picture', 'eng', l => { act(l, 6).items[1].b.image = 'cow'; }, /"hình cow" có ở hai cặp/],
    ['two pairs have the same name for screen readers', 'eng', l => { act(l, 6).items[1].b.text = 'picture of a cow'; }, /"picture of a cow" có ở hai cặp/],
    ['two pairs differ only in capital letters', 'eng', l => { act(l, 6).items[1].a.text = 'Cow'; }, /"cow" có ở hai cặp/],
    ['two pairs of a practice show the same picture', 'viet', l => { act(l, 2, 1).items[1].b.image = 'boat'; }, /"hình boat" có ở hai cặp/],
    ['there is nothing to put in order', 'eng', l => { act(l, 4).items[0].pieces = ['moo', 'moo']; }, /không có gì để xếp/],
    ['a bridge has only one kind of plank', 'eng', l => { l.stops[6].activities = [bridge(['moo', 'moo', 'moo'])]; }, /không có gì để xếp/],
    ['two pieces to drag are the same', 'math', l => { act(l, 4).items[0].pieces = ['3', '3', '4']; }, /Hai mảnh giống nhau: "3"/],
    ['a tray has no size', 'math', l => { delete act(l, 4).items[0].total; }, /phải đi cùng nhau/],
    ['a tray is already full', 'math', l => { act(l, 4).items[0].have = 9; }, /phải ít hơn số chỗ trong khay/],
    ['there is nothing to listen to', 'eng', l => { delete act(l, 2).items[0].prompt.speech; }, /cần có lời đọc hoặc file thu âm/],
    ['a word hides at two places in a scene', 'eng', l => { act(l, 0).spots[1].word = 'cow'; }, /"cow" có ở hai chỗ/],
    ['the frog jumps off the number line', 'math', l => { Object.assign(act(l, 3), { from: 2, by: 15, max: 20 }); }, /Ếch nhảy tối đa 10 bước/],
    ['a plank holds half a sentence', 'eng', l => { l.stops[6].activities = [bridge(['The big hen', 'is in the green yard', 'now'])]; }, /"is in the green yard" quá dài để viết trên tấm ván/],
    ['a word is too long for a lantern', 'eng', l => { act(l, 6).items[1].a.text = 'chameleon'; }, /"chameleon" quá dài để viết trên đèn lồng/],
    ['two pairs have the same answer', 'math', l => { act(l, 6).items[1].b.text = '5'; }, /"5" có ở hai cặp/],
    ['the frog jumps past the line', 'math', l => { act(l, 3).by = 5; }, /tia số chỉ có đến 10/],
    ['a quote is not in the passage', 'viet', l => { act(l, 6).items[0].quote = 'Bà đi chợ.'; }, /Câu trích "Bà đi chợ\." không có trong đoạn văn/],
  ];
  test.each(cases)('%s', (_name, which, damage, message) => { expect(messages(which, damage).join('\n')).toMatch(new RegExp(message.source, 'm')); });
  test('any picture, scene or recording that does not exist, wherever it stands', () => {
    /* A lesson with a name at every place the schema allows. */
    const full = { math: lesson('math'), viet: lesson('viet'), eng: lesson('eng') };
    for (const l of Object.values(full)) for (const stop of l.stops) for (const a of stop.activities) {
      Object.assign(a.instruction, { image: 'cow', audio: 'a.mp3' });
      for (const item of a.items ?? []) if (item.prompt) Object.assign(item.prompt, { image: 'cow', audio: 'a.mp3' });
    }
    full.viet.newWords[0].image = 'cow';
    full.eng.stops[6].activities = [{ ...bridge(['the', 'cow', 'moo']), items: bridge(['the', 'cow', 'moo']).items.map(i => ({ ...i, prompt: { text: 'Go', image: 'cow' } })) }];
    let places = 0;
    for (const which of ['math', 'viet', 'eng'] as const) {
      const audio = new Set(['a.mp3']);
      expect(checkLesson(full[which], { ...PLACES[which], audio }).issues).toEqual([]);
      for (const [path, name] of texts(full[which])) {
        if (path === 'cover' || !(drawn.pictures.has(name) || drawn.scenes.has(name) || name === 'a.mp3') || /\.(text|speech|word|kind|id|answer|pieces\.\d|goal\.\d)$/.test(path)) continue;
        const l = structuredClone(full[which]), keys = path.split('.'), last = keys.pop()!;
        keys.reduce((o: Loose, k) => o[k], l)[last] = name === 'a.mp3' ? 'gone.mp3' : 'gone';
        expect(checkLesson(l, { ...PLACES[which], audio }).issues.map(i => i.where), path).toContain(path);
        places++;
      }
    }
    expect(places).toBeGreaterThan(90);
  });
  test('it is not a lesson at all', () => { for (const x of [null, [], 'bài', 7, {}]) expect(checkLesson(x, PLACES.math).lesson).toBeNull(); });
});

describe('a good lesson is not refused because of', () => {
  test('an English word that keeps its accent', () => { expect(messages('eng', l => { act(l, 2).items[0].hints[0] = 'It is in front of the café.'; })).toEqual([]); });
  test('a label may count the pictures that are drawn, or give the picture a number', () => {
    for (const [images, label] of [[['cow', 'cow', 'cow'], '3 cows'], [['cow'], 'Picture 1'], [['cow'], 'Hình số 1'], [['cow'], 'Bức tranh 2']] as const) expect(messages('math', l => { const q = act(l, 2).items[0]; delete q.groups; q.prompt.text = 'Hình nào đây?'; q.options[0] = { id: q.options[0].id, images: [...images], label }; }).filter(m => /không thấy số/.test(m)), label).toEqual([]);
  });
  test('letters stored in the other way', () => {
    const l = JSON.parse(readFileSync(`${SAMPLES}/${FILES.viet}/lesson.json`, 'utf8').normalize('NFD'));
    expect(checkLesson(l, PLACES.viet).issues).toEqual([]);
    expect(messages('viet', x => { act(x, 6).items[0].quote = 'Bà và bé đi đò.'.normalize('NFD'); })).toEqual([]);
  });
  test('the two spellings of one syllable', () => {
    for (const [a, b] of [['hoà', 'hòa'], ['khoẻ', 'khỏe'], ['hoã', 'hõa'], ['thuỷ', 'thủy'], ['HOẠ', 'họa']] as const) expect(syllables(a)).toEqual(syllables(b));
    expect(syllables('quý hoàn ngoài thuyền')).toEqual(['quý', 'hoàn', 'ngoài', 'thuyền']);
    expect(messages('viet', l => { act(l, 1).words[6] = word('hòa'); act(l, 5).sentences[2] = 'Bé có cá hoà.'; act(l, 3).sentences[2].text = 'Bé có cá hoà.'; act(l, 6).items.pop(); })).toEqual([]);
  });
  test('a word that comes twice in a sentence', () => {
    expect(messages('eng', l => { l.stops[6].activities = [bridge(['The', 'cow', 'sees', 'the', 'cow'])]; act(l, 4).items[0].pieces = ['a', 'cow', 'and', 'a', 'pig']; })).toEqual([]);
  });
});

describe('early reading', () => {
  test('a text is split into syllables, whatever the case, marks and spelling of accents', () => {
    expect(syllables('Bà và bé đi đò.')).toEqual(['bà', 'và', 'bé', 'đi', 'đò']);
    expect(syllables('“CÒ” có… cá-to!')).toEqual(['cò', 'có', 'cá', 'to']);
    expect(syllables('Bà'.normalize('NFD'))).toEqual(['bà']);
    expect(syllables(' ?! ')).toEqual([]);
  });
  test('the same word with another tone mark is another word', () => {
    expect(messages('viet', l => { act(l, 5).sentences[1] = 'Cò có cà to.'; }).join()).toMatch(/từ bé chưa học: cà\./);
  });
  test('an unknown word is refused in a sentence, a passage and a practice sentence', () => {
    for (const damage of [
      (l: Loose) => { act(l, 3).sentences[1].text = 'Cò ăn cá to.'; },
      (l: Loose) => { act(l, 5).sentences[1] = 'Cò ăn cá to.'; },
      (l: Loose) => { act(l, 4).items[0].pieces[1] = 'ăn'; },
    ]) expect(messages('viet', damage).join()).toMatch(/từ bé chưa học: ăn\./);
  });
  test('a word learnt in an earlier lesson is known', () => {
    const damage = (l: Loose) => { act(l, 5).sentences[1] = 'Cò có cua to.'; act(l, 6).items[1].quote = 'Cò có cua to.'; };
    expect(messages('viet', damage).join()).toMatch(/chưa học: cua/);
    expect(messages('viet', damage, { learnt: new Map([['cua', 'vi-pre-animals']]) })).toEqual([]);
  });
  test('a word is not known before its card', () => {
    const l = lesson('viet'), cards = l.stops[1].activities[0], late = cards.words.pop();
    l.stops[1].activities[0] = cards;
    l.stops[3].activities.push({ ...cards, id: 'late', words: [late] });
    expect(checkLesson(l, PLACES.viet).issues.map(i => i.message).join()).toMatch(/"Bé có cá nhỏ\." có từ bé chưa học: nhỏ/);
  });
  test('new words: at most 3, each explained, used and really new', () => {
    expect(messages('viet', l => { l.newWords.push({ text: 'hồ', note: 'hồ nước' }); act(l, 5).sentences[2] = 'Bé có cá hồ.'; }).join()).toMatch(/Có 4 từ mới, tối đa 3/);
    expect(messages('viet', l => { delete l.newWords[0].note; }).join()).toMatch(/"và" chưa có hình hoặc lời giải thích/);
    expect(messages('viet', l => { l.newWords[0] = { text: 'và', image: 'kid' }; })).toEqual([]);
    expect(messages('viet', l => { l.newWords[2] = { text: 'mưa', note: 'nước rơi' }; }).join()).toMatch(/"mưa" không có trong câu/);
    expect(messages('viet', () => {}, { learnt: new Map([['và', 'vi-pre-animals']]) }).join()).toMatch(/"và" đã học rồi/);
  });
  test('lengths follow the program', () => {
    expect(messages('viet', l => { act(l, 5).sentences.push('Bé đi đò.'); }).join()).toMatch(/có 4 câu, cho phép 1–3 câu/);
    expect(messages('viet', l => { act(l, 5).sentences = ['Bà và bé đi đò.']; act(l, 6).items.splice(1); }).join()).toMatch(/có 5 tiếng, cho phép 10–30 tiếng/);
    expect(messages('viet', l => { act(l, 5).sentences[0] = Array(23).fill('bà').join(' '); act(l, 6).items.shift(); }).join()).toMatch(/có 31 tiếng/);
    expect(messages('viet', l => { act(l, 1).words.push(word('hồ')); }).join()).toMatch(/dạy 8 từ mới, cho phép 5–7 từ/);
  });
  test('only words that are new to the child count as new words', () => {
    expect(messages('viet', l => { act(l, 1).words = Array.from({ length: 7 }, () => word('bà')); }).join()).toMatch(/dạy 1 từ mới/);
    const before = new Map(taught(lesson('viet') as Lesson).map(w => [w, 'vi-pre-animals']));
    expect(messages('viet', () => {}, { learnt: before }).join()).toMatch(/dạy 0 từ mới/);
    expect(messages('viet', l => { act(l, 1).words.push(word('gà')); }, { learnt: new Map([['gà', 'vi-pre-animals']]) })).toEqual([]);
  });
  test('a word of two syllables is remembered as one word', () => {
    const l = lesson('viet'); act(l, 1).words[6] = word('con mèo');
    expect(taught(l as Lesson)).toEqual(expect.arrayContaining(['con mèo', 'con', 'mèo']));
    const learnt = new Map(taught(l as Lesson).map(w => [w, 'vi-pre-animals']));
    expect(messages('viet', x => { act(x, 1).words = ['con mèo', 'Con Mèo', 'gà'].map(word); }, { learnt }).join()).toMatch(/dạy 1 từ mới/);
  });
  test('a sentence with a gap to fill uses known words only', () => {
    const fill = (before: string) => (l: Loose) => { l.stops[4].activities.push({ id: 'fill', type: 'drag-drop', instruction: { text: 'Con điền từ nhé.' }, items: [{ id: 'fill-1', skill: 'vi-sentence', before, after: 'to.', pieces: ['cá', 'cò'], answer: 'cá', hints: ['Con đọc lại nhé.'] }] }); };
    expect(messages('viet', fill('Cò có'))).toEqual([]);
    expect(messages('viet', fill('Cò có'.normalize('NFD')))).toEqual([]);
    expect(messages('viet', fill('Cò ăn')).join()).toMatch(/từ bé chưa học: ăn\./);
  });
  test('one card or new word is one word, one line is one sentence', () => {
    expect(messages('viet', l => { act(l, 1).words[6].text = 'nhỏ xíu xiu'; }).join()).toMatch(/"nhỏ xíu xiu" có 3 tiếng, mỗi từ chỉ có 1–2 tiếng/);
    expect(messages('viet', l => { act(l, 1).words[6].text = '?!'; }).join()).toMatch(/"\?!" có 0 tiếng/);
    expect(messages('viet', l => { l.newWords[2] = { text: 'có mua bán chạy nhảy', note: 'x' }; }).join()).toMatch(/có 5 tiếng/);
    expect(messages('viet', l => { act(l, 5).sentences[2] = 'Bé có cá. Cá nhỏ.'; act(l, 6).items.pop(); }).join()).toMatch(/"Bé có cá\. Cá nhỏ\." có 2 câu/);
    expect(messages('viet', l => { act(l, 3).sentences[2].text = 'Bé có cá! Cá nhỏ.'; }).join()).toMatch(/^stops\.3\.activities\.0\.sentences\.2: .*có 2 câu/);
    for (const [text, n] of [['Bé có cá... nhỏ.', 1], ['“Cá to!” – bé có cá.', 1], ['Bé có cá.Cá nhỏ.', 2], ['Bé có cá\nCá nhỏ', 2], ['«Bà ơi!» Bé gọi.', 2], ['Mẹ ơi… Bé đây!', 2], ['Bà đi đò.', 1], ['Bà đi đò', 1], ['“Bà ơi!” Bé gọi.', 2], ['Mẹ ơi... Bé đây!', 2], ['', 0]] as const) expect(countSentences(text), text).toBe(n);
  });
  test('2 to 4 questions about the passage, with pictures for the youngest', () => {
    expect(messages('viet', l => { act(l, 6).items.splice(1); }).join()).toMatch(/Hiểu bài có 1 câu chọn đáp án, cho phép 2–4 câu/);
    expect(messages('viet', l => { const [q] = act(l, 6).items; act(l, 6).items.push({ ...q, id: 'q4' }, { ...q, id: 'q5' }); }).join()).toMatch(/có 5 câu/);
    expect(messages('viet', l => { l.stops[6].activities = [{ id: 'talk', type: 'open-question', instruction: { text: 'Con thích gì?' } }]; l.skillTags.pop(); }).join()).toMatch(/có 0 câu/);
    const noPicture = (l: Loose) => { delete act(l, 6).items[1].options[2].images; };
    expect(messages('viet', noPicture).join()).toMatch(/"Cò có gì\?" có lựa chọn chưa có hình/);
    expect(messages('viet', l => { act(l, 6).items[1].options[2].images = ['boat']; }).join()).toMatch(/hai lựa chọn cùng hình "boat"/);
    const older = PLACES.viet.program, reading = { ...older.reading!, pictureAnswers: false };
    expect(messages('viet', noPicture, { program: { ...older, reading } })).toEqual([]);
  });
  test('no step is skipped: words, then sentences, then a passage', () => {
    expect(messages('viet', l => { l.stops.splice(3, 2); l.skillTags = ['vi-word', 'vi-detail']; }).join()).toMatch(/Đọc đoạn phải đứng sau Đọc câu/);
    expect(messages('viet', l => { l.stops[1].activities = l.stops[3].activities; l.stops[3].activities = [lesson('viet').stops[1].activities[0]]; }).join()).toMatch(/Đọc câu phải đứng sau Đọc từ/);
  });
  test('a first lesson may stop after the words', () => {
    expect(messages('viet', l => { l.stops.splice(3, 4); l.skillTags = ['vi-word']; delete l.newWords; })).toEqual([]);
  });
  test('the table shows where each word was learnt', () => {
    const l = lesson('viet') as Lesson;
    expect(taught(l)).toEqual(['bà', 'bé', 'đò', 'cò', 'cá', 'to', 'nhỏ']);
    const table = Object.fromEntries(wordTable(l, new Map([['đi', 'vi-pre-animals'], ['bà', 'vi-pre-animals']])).map(w => [w.syllable, w.from]));
    expect(table).toMatchObject({ bà: 'bài này', đi: 'vi-pre-animals', và: 'từ mới', có: 'từ mới' });
  });
});

describe('roads', () => {
  const { subject, program } = PLACES.viet;
  test('a subject without its own road gets two games', () => { expect(roads(structureOf(PLACES.math.subject, PLACES.math.program)).map(r => r.length)).toEqual([8, 10]); });
  test('Vietnamese may stop after words, after sentences, or go on to a passage, and never plays a game', () => {
    const all = roads(structureOf(subject, program));
    expect(all.map(r => r.length)).toEqual([4, 6, 6, 8]);
    expect(all.flat()).not.toContain('game');
  });
  test('a program can have its own road', () => {
    const own = Program.parse({ ...program, structure: { opening: ['warm-up'], cycle: { stops: ['learn', 'practice'], min: 1, max: 1 }, middle: { stops: ['read', 'comprehension', 'practice'], optional: false }, closing: ['finish'] } });
    expect(roads(structureOf(subject, own))).toEqual([['warm-up', 'learn', 'practice', 'read', 'comprehension', 'practice', 'finish']]);
  });
});

test('answers are labelled by where they come from, so games stay out of the strengths', () => {
  expect(scoredItems(lesson('viet') as Lesson).map(i => i.source)).toEqual(['practice', 'practice', 'practice', 'practice', 'practice', 'comprehension', 'comprehension', 'comprehension']);
  expect(scoredItems(lesson('math') as Lesson).filter(i => i.source === 'game')).toHaveLength(7);
});
test('Vietnamese letters are recognised in any case and in both spellings', () => {
  for (const s of ['Đò', 'ĐÒ', 'nhỏ', 'Cá'.normalize('NFD'), 'ư']) expect(looksVietnamese(s), s).toBe(true);
  for (const s of ['It is a cow.', "Let's go!", 'Quack, quack! 1 + 2']) expect(looksVietnamese(s), s).toBe(false);
});
test('problems are explained in Vietnamese', () => { expect(parse(Subject, { id: 'math' }).issues.map(i => i.message).join()).toMatch(/không hợp lệ/); });
