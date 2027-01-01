/* A small review and a small test for the tests. They go over two made-up lessons that taught four rhymes. */
import type { Lesson } from '#content';

type Stop = Lesson['stops'][number];
const t = (text: string, speech?: string) => ({ text, ...speech ? { speech } : {} });
/** Each rhyme with the lesson that taught it. */
export const TAUGHT: ReadonlyMap<string, string> = new Map([['ao', 'vi-pre-one'], ['âu', 'vi-pre-one'], ['ai', 'vi-pre-two'], ['oi', 'vi-pre-two']]);
const pic = (id: string, image: string) => ({ id, images: [image], label: `Hình ${'abc'.indexOf(id) + 1}` });
const look = ['Con xem chữ ngay sau ô trống nhé.'];

const SHEETS: Stop[] = [
  { id: 'p1', kind: 'sheet', title: 'Nghe, tìm từ', icon: 'ear', activities: [
    { id: 'hear', type: 'listen-choose', instruction: t('Con nghe rồi chọn cho đúng nhé.'), items: [{ id: 'hear-1', skill: 'vi-rhyme', prompt: t('Con nghe thấy từ nào?', 'táo'), options: [{ id: 'a', text: 'táo' }, { id: 'b', text: 'tấu' }, { id: 'c', text: 'tái' }], answer: 'a', reveal: 'apple', hints: ['Con nghe lại nhé.', 'Từ này có vần ao.'], praise: 'Đúng rồi, quả táo!' }] },
    { id: 'find', type: 'choose', instruction: t('Con đọc từng từ rồi chọn nhé.'), items: [{ id: 'find-1', skill: 'vi-rhyme', prompt: t('Từ nào có vần oi?'), options: [{ id: 'a', text: 'gấu' }, { id: 'b', text: 'voi' }, { id: 'c', text: 'nai' }], answer: 'b', reveal: 'elephant', hints: ['Con nhìn kỹ từng từ nhé.'] }] },
  ] },
  { id: 'p2', kind: 'sheet', title: 'Nối thành từ', icon: 'puzzle', activities: [{ id: 'join', type: 'columns', look: 'words', instruction: t('Con nối hai tiếng để thành một từ nhé.'), hints: ['Con đọc liền hai tiếng nhé.'], items: [
    { id: 'join-1', skill: 'vi-word', a: 'gà', b: 'mái', images: ['hen'] }, { id: 'join-2', skill: 'vi-word', a: 'cá', b: 'sấu', images: ['fish'] }, { id: 'join-3', skill: 'vi-word', a: 'quả', b: 'táo', images: ['apple'] }, { id: 'join-4', skill: 'vi-word', a: 'bé', b: 'gái', images: ['girl'] },
  ] }] },
  { id: 'p3', kind: 'sheet', title: 'Điền chữ', icon: 'pencil', activities: [{ id: 'fill', type: 'fill-letters', instruction: t('Con điền g hay gh nhé.'), rule: 'gh đứng trước i, e, ê.', letters: ['g', 'gh'], items: [
    { id: 'fill-1', skill: 'vi-rhyme', word: 'gấu', image: 'bear', hints: look }, { id: 'fill-2', skill: 'vi-rhyme', word: 'ghế', image: 'swivelchair', hints: look }, { id: 'fill-3', skill: 'vi-rhyme', word: 'gà', image: 'hen', hints: look },
  ] }] },
  { id: 'p4', kind: 'sheet', title: 'Đổi một phần', icon: 'abc', activities: [
    { id: 'onset', type: 'swap-part', part: 'onset', instruction: t('Con đổi chữ đầu để thành từ mới nhé.'), items: [{ id: 'swap-1', skill: 'vi-rhyme', from: { word: 'táo', image: 'apple' }, to: { word: 'cáo', image: 'rabbit' }, choices: ['cáo', 'báo'] }] },
    { id: 'rhyme', type: 'swap-part', part: 'rhyme', instruction: t('Con đổi vần để thành từ mới nhé.'), items: [{ id: 'swap-2', skill: 'vi-rhyme', from: { word: 'gấu', image: 'bear' }, to: { word: 'gói', image: 'candygift' }, choices: ['gái', 'gói'] }] },
    { id: 'tone', type: 'swap-part', part: 'tone', instruction: t('Con đổi dấu để thành từ mới nhé.'), items: [{ id: 'swap-3', skill: 'vi-rhyme', from: { word: 'dâu', image: 'strawberry' }, to: { word: 'dấu', image: 'stamp' }, choices: ['dầu', 'dấu', 'dẫu'] }] },
  ] },
  { id: 'p5', kind: 'sheet', title: 'Nối câu, xếp câu', icon: 'bubble', activities: [
    { id: 'half', type: 'columns', look: 'sentences', instruction: t('Con nối hai phần để thành câu nhé.'), hints: ['Con đọc liền hai phần nhé.'], items: [
      { id: 'half-1', skill: 'vi-sentence', a: 'Gấu to', b: 'hái táo.', images: ['bear', 'apple'] }, { id: 'half-2', skill: 'vi-sentence', a: 'Cá sấu', b: 'ở hồ to.', images: ['fish'] }, { id: 'half-3', skill: 'vi-sentence', a: 'Bé gái', b: 'có quả dâu.', images: ['girl', 'strawberry'] }] },
    { id: 'order', type: 'order', instruction: t('Con nhìn tranh rồi xếp các từ thành câu nhé.'), items: [{ id: 'order-1', skill: 'vi-sentence', pieces: ['Voi', 'có', 'còi', 'to.'], images: ['elephant'], hints: ['Từ đầu câu viết hoa.'] }] },
  ] },
  { id: 'p6', kind: 'sheet', title: 'Đọc hiểu', icon: 'book', activities: [
    { id: 'story', type: 'passage', instruction: t('Con nhìn tranh rồi thử tự đọc nhé.'), scene: 'lake', sentences: ['Gấu to đi hái táo.', 'Cá sấu ở hồ to.', 'Bé gái có voi.'] },
    { id: 'ask', type: 'choose', instruction: t('Con nhớ lại đoạn vừa đọc rồi chọn hình nhé.'), items: [
      { id: 'ask-1', skill: 'vi-detail', prompt: t('Gấu hái gì?'), options: [pic('a', 'apple'), pic('b', 'fish')], answer: 'a', quote: 'Gấu to đi hái táo.', hints: ['Con đọc lại câu đầu nhé.'] }, { id: 'ask-2', skill: 'vi-detail', prompt: t('Ai có voi?'), options: [pic('a', 'bear'), pic('b', 'girl')], answer: 'b', hints: ['Con đọc lại câu cuối nhé.'] }] },
  ] },
  { id: 'end', kind: 'finish', title: 'Về đích', icon: 'cup', activities: [{ id: 'done', type: 'finish', instruction: t('Con đã về đích rồi!'), effort: 'Làm xong 6 phiếu', badge: 'Bạn của phiếu', cast: ['bear'] }] },
];

/** Three parts of two sheets. */
export const reviewLesson = (base: Lesson): Lesson => JSON.parse(JSON.stringify({
  ...base, id: 'vi-pre-review', title: 'Ôn tập 1: Bài 1 đến 2', skillTags: ['vi-rhyme', 'vi-word', 'vi-sentence', 'vi-detail'], newWords: undefined, form: 'review', reviews: ['vi-pre-one', 'vi-pre-two'], durationMinutes: 15,
  parts: [{ title: 'Từ', minutes: 5, stops: ['p1', 'p2'] }, { title: 'Chữ', minutes: 5, stops: ['p3', 'p4'] }, { title: 'Câu và bài đọc', minutes: 5, stops: ['p5', 'p6'] }], stops: SHEETS,
})) as Lesson;
/** The same questions without anything that helps, and every sheet is a part of its own. */
export function testLesson(base: Lesson): Lesson {
  const l = JSON.parse(JSON.stringify(reviewLesson(base), (key, value: unknown) => (key === 'hints' ? [] : key === 'rule' || key === 'quote' ? undefined : value))) as Lesson;
  return { ...l, id: 'vi-pre-test', title: 'Kiểm tra cuối tập', form: 'test', durationMinutes: 18, parts: l.stops.slice(0, -1).map(s => ({ title: s.title, minutes: 3, stops: [s.id] })) };
}
