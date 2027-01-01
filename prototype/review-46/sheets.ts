/* What the six sheets hold. Sample data of the prototype; the real lesson is written in step 3 of docs/REVIEW-LESSON.md. */
import type { Activity } from '#content';

/** Two columns that are joined by lines: two syllables to a word, or two halves to a sentence. */
export interface ColumnsTask { id: string; type: 'columns'; look: 'words' | 'sentences'; instruction: { text: string }; hints: string[]; items: { id: string; a: string; b: string; whole: string; images: string[] }[] }
/** The same few letters for several words. rule is shown on a note above them. */
export interface FillTask { id: string; type: 'fill-letters'; instruction: { text: string }; rule: string; letters: string[]; items: { id: string; word: string; image: string; hints: string[] }[] }
/** One part of a word is changed and it becomes the word of the second picture. Every choice has to make a real word. */
export interface SwapTask { id: string; type: 'swap-part'; part: 'onset' | 'rhyme' | 'tone'; instruction: { text: string }; from: { word: string; image: string }; to: { word: string; image: string }; /** The words the tiles make, the right one among them. */ choices: string[] }
export type Task = Activity | ColumnsTask | FillTask | SwapTask;
export interface Sheet { id: string; no: number; title: string; icon: string; tasks: Task[] }
export interface Session { no: number; title: string; sheets: Sheet[] }

const fill = (id: string, letters: string[], rule: string, items: [word: string, image: string, hints: string[]][]): FillTask => ({
  id, type: 'fill-letters', instruction: { text: `Con điền ${letters.join(' hay ')} nhé.` }, rule, letters, items: items.map(([word, image, hints], i) => ({ id: `${id}-${i + 1}`, word, image, hints })),
});
const LOOK = ['Con xem chữ ngay sau ô trống nhé.'];
const swap = (id: string, part: SwapTask['part'], what: string, from: SwapTask['from'], to: SwapTask['to'], choices: string[]): SwapTask => ({ id, type: 'swap-part', part, instruction: { text: `Con đổi ${what} để thành từ mới nhé.` }, from, to, choices });
const pairs = (id: string, rows: [a: string, b: string, images: string[]][]) => rows.map(([a, b, images], i) => ({ id: `${id}-${i + 1}`, a, b, whole: `${a} ${b}`, images }));
const pic = (image: string, n: number) => ({ id: 'abc'[n]!, images: [image], label: `Hình ${n + 1}` });

const SHEETS: Sheet[] = [
  { id: 'p1', no: 1, title: 'Nghe, tìm từ', icon: 'ear', tasks: [
    { id: 'hear', type: 'listen-choose', instruction: { text: 'Con nghe rồi chọn cho đúng nhé.' }, items: [
      { id: 'hear-1', skill: 'vi-rhyme', prompt: { text: 'Con nghe thấy từ nào?', speech: 'lươn' }, options: [{ id: 'a', text: 'lương' }, { id: 'b', text: 'lươn' }, { id: 'c', text: 'liên' }], answer: 'b', reveal: 'eel', hints: ['Con nghe lại nhé. Con vật này dài, da trơn, sống ở bùn.', 'Từ này có vần ươn.'], praise: 'Đúng rồi, con lươn!' },
      { id: 'hear-2', skill: 'vi-rhyme', prompt: { text: 'Con nghe thấy từ nào?', speech: 'tầng' }, options: [{ id: 'a', text: 'tầng' }, { id: 'b', text: 'tăng' }, { id: 'c', text: 'tần' }], answer: 'a', reveal: 'storeyhouse', hints: ['Con nghe lại nhé. Ngôi nhà cao có nhiều cái này chồng lên nhau.', 'Từ này có vần âng.'], praise: 'Đúng rồi, nhà nhiều tầng!' },
    ] },
    { id: 'find', type: 'choose', instruction: { text: 'Con đọc từng từ rồi chọn nhé.' }, items: [
      { id: 'find-1', skill: 'vi-rhyme', prompt: { text: 'Từ nào có vần ươu?' }, options: [{ id: 'a', text: 'lựu' }, { id: 'b', text: 'chiếu' }, { id: 'c', text: 'hươu' }], answer: 'c', reveal: 'deer', hints: ['Vần ươu có ba chữ, chữ ư đứng đầu. Con nhìn kỹ từng từ nhé.', 'Con vật này có sừng và lông có đốm.'], praise: 'Đúng rồi, hươu có vần ươu!' },
      { id: 'find-2', skill: 'vi-rhyme', prompt: { text: 'Từ nào có vần uyên?' }, options: [{ id: 'a', text: 'thuyền' }, { id: 'b', text: 'tuyết' }, { id: 'c', text: 'kiến' }], answer: 'a', reveal: 'junkboat', hints: ['Vần uyên có chữ n đứng cuối và chữ u đứng đầu. Con nhìn kỹ từng từ nhé.', 'Vật này chở người đi trên sông.'], praise: 'Đúng rồi, thuyền có vần uyên!' },
    ] },
  ] },
  { id: 'p2', no: 2, title: 'Nối thành từ', icon: 'puzzle', tasks: [
    { id: 'join-1', type: 'columns', look: 'words', instruction: { text: 'Con nối hai tiếng để thành một từ nhé.' }, hints: ['Con đọc liền hai tiếng, xem có thành từ không nhé.'], items: pairs('join-1', [['xích', 'đu', ['swing']], ['búp', 'bê', ['doll']], ['cà', 'rốt', ['carrot']], ['đom', 'đóm', ['firefly']]]) },
    { id: 'join-2', type: 'columns', look: 'words', instruction: { text: 'Con nối hai tiếng để thành một từ nhé.' }, hints: ['Con đọc liền hai tiếng, xem có thành từ không nhé.'], items: pairs('join-2', [['bập', 'bênh', ['seesaw']], ['bóng', 'bay', ['balloons']], ['điện', 'thoại', ['phone']], ['tắc', 'kè', ['gecko']]]) },
  ] },
  { id: 'p3', no: 3, title: 'Điền chữ', icon: 'pencil', tasks: [
    fill('fill-g', ['g', 'gh'], 'gh đứng trước i, e, ê.', [['gấu', 'bear', LOOK], ['ghế', 'swivelchair', LOOK], ['gương', 'mirror', LOOK]]),
    fill('fill-c', ['c', 'k'], 'k đứng trước i, e, ê.', [['cua', 'crab', LOOK], ['kẹo', 'candy', LOOK], ['kính', 'glasses', LOOK]]),
    fill('fill-ng', ['ng', 'ngh'], 'ngh đứng trước i, e, ê.', [['ngựa', 'horse', LOOK], ['nghé', 'buffalo', LOOK], ['ngô', 'corn', LOOK]]),
    fill('fill-d', ['d', 'gi'], 'd và gi nghe giống nhau. Con nhớ lại từ đã học.', [['dép', 'sandals', ['Từ này bắt đầu giống từ dê.']], ['giun', 'worm', ['Từ này bắt đầu giống từ giỏ.']], ['giường', 'bedone', ['Từ này bắt đầu giống từ giày.']]]),
  ] },
  { id: 'p4', no: 4, title: 'Đổi một phần', icon: 'abc', tasks: [
    swap('swap-1', 'onset', 'chữ đầu', { word: 'mèo', image: 'cat' }, { word: 'bèo', image: 'waterfern' }, ['bèo', 'trèo']),
    swap('swap-2', 'rhyme', 'vần', { word: 'cốc', image: 'glass' }, { word: 'cóc', image: 'toad' }, ['cúc', 'cóc']),
    swap('swap-3', 'rhyme', 'vần', { word: 'gấu', image: 'bear' }, { word: 'gối', image: 'pillow' }, ['gối', 'gói']),
    swap('swap-4', 'tone', 'dấu', { word: 'kéo', image: 'scissors' }, { word: 'kẹo', image: 'candy' }, ['kèo', 'kẹo']),
  ] },
  { id: 'p5', no: 5, title: 'Nối câu, xếp câu', icon: 'bubble', tasks: [
    { id: 'half-1', type: 'columns', look: 'sentences', instruction: { text: 'Con nối hai phần để thành câu nhé.' }, hints: ['Con đọc liền hai phần, xem câu có đúng không nhé.'], items: pairs('half-1', [['Đàn ong', 'hút mật hoa.', ['bee', 'flower']], ['Bác sĩ', 'khám bệnh cho bé.', ['doctorkid']], ['Gà trống', 'gáy ò ó o.', ['cock']]]) },
    { id: 'half-2', type: 'columns', look: 'sentences', instruction: { text: 'Con nối hai phần để thành câu nhé.' }, hints: ['Con đọc liền hai phần, xem câu có đúng không nhé.'], items: pairs('half-2', [['Vầng trăng', 'sáng cả làng.', ['fullmoon']], ['Cá chép', 'bơi ở hồ sen.', ['carppond']], ['Chim oanh', 'hót ở cành cây.', ['oriole']]]) },
    { id: 'order', type: 'order', instruction: { text: 'Con nhìn tranh rồi xếp các từ thành câu nhé.' }, items: [
      { id: 'order-1', skill: 'vi-sentence', pieces: ['Bé', 'đeo', 'kính', 'xanh.'], images: ['pupil', 'glasses'], hints: ['Câu bắt đầu bằng từ Bé.'], praise: 'Đúng rồi! Bé đeo kính xanh.' },
      { id: 'order-2', skill: 'vi-sentence', pieces: ['Thuyền', 'trôi', 'trên', 'sông.'], images: ['junkboat'], hints: ['Từ đầu câu viết hoa. Từ cuối câu có dấu chấm.'], praise: 'Đúng rồi! Thuyền trôi trên sông.' },
      { id: 'order-3', skill: 'vi-sentence', pieces: ['Thỏ', 'viết thiếp', 'mời', 'voi.'], images: ['rabbit', 'wishcard', 'elephant'], hints: ['Từ đầu câu viết hoa. Từ cuối câu có dấu chấm.'], praise: 'Đúng rồi! Thỏ viết thiếp mời voi.' },
    ] },
  ] },
  { id: 'p6', no: 6, title: 'Đọc hiểu', icon: 'book', tasks: [
    { id: 'story', type: 'passage', instruction: { text: 'Con nhìn tranh rồi thử tự đọc nhé.' }, scene: 'festival', sentences: ['Đêm trăng sáng, làng mở hội.', 'Chuột ngồi thuyền huýt sáo.', 'Hoẵng kể chuyện cho cừu nghe.'] },
    { id: 'ask', type: 'choose', instruction: { text: 'Con nhớ lại đoạn vừa đọc rồi chọn hình nhé.' }, items: [
      { id: 'ask-1', skill: 'vi-detail', prompt: { text: 'Làng mở hội lúc nào?' }, options: [pic('sun', 0), pic('fullmoon', 1), pic('raincloud', 2)], answer: 'b', quote: 'Đêm trăng sáng, làng mở hội.', hints: ['Con đọc lại câu đầu tiên nhé.'], praise: 'Đúng rồi, làng mở hội vào đêm trăng sáng!' },
      { id: 'ask-2', skill: 'vi-detail', prompt: { text: 'Con gì ngồi thuyền huýt sáo?' }, options: [pic('mousy', 0), pic('duck', 1), pic('turtle', 2)], answer: 'a', quote: 'Chuột ngồi thuyền huýt sáo.', hints: ['Con đọc lại câu thứ hai nhé.'], praise: 'Đúng rồi, chuột ngồi thuyền huýt sáo!' },
      { id: 'ask-3', skill: 'vi-detail', prompt: { text: 'Hoẵng kể chuyện cho con gì nghe?' }, options: [pic('pig', 0), pic('hen', 1), pic('lambkid', 2)], answer: 'c', quote: 'Hoẵng kể chuyện cho cừu nghe.', hints: ['Con đọc lại câu cuối cùng nhé.'], praise: 'Đúng rồi, hoẵng kể chuyện cho cừu nghe!' },
    ] },
  ] },
];
export const SESSIONS: Session[] = [{ no: 1, title: 'Từ', sheets: SHEETS.slice(0, 2) }, { no: 2, title: 'Chữ', sheets: SHEETS.slice(2, 4) }, { no: 3, title: 'Câu và bài đọc', sheets: SHEETS.slice(4) }];
export const ALL = SHEETS;
