/* The most that a lesson file may hold: long words, long sentences, six pairs, numbers up to 20. Nothing may be cut off. */
import { Lesson } from '#content';
import { expect } from '@playwright/test';
import { LEARNERS } from './accounts.ts';
import { api, lessonOf, nothingCut, playStop, pretendVoice, signInAs, test } from './play.ts';

const base = lessonOf('math-g1-ten'), h = ['Con đọc lại câu hỏi thật chậm nhé.'], q = (id: string) => ({ id, skill: 'math-add', hints: h }), b = (text: string) => ({ text });
const pair = (id: string, x: string, y: string) => ({ id, skill: 'math-add', a: b(x), b: b(y) });
const stops = [
  [{ id: 'tap', type: 'tap-count', instruction: b('Ao nhà bé có rất nhiều cá. Con chạm từng con để đếm giúp bà nhé.'), image: 'fishblue', count: 10 },
    { id: 'tap2', type: 'tap-count', instruction: b('Con đếm cam nhé.'), image: 'orange', count: 10 }],
  [{ id: 'merge', type: 'merge-groups', instruction: b('Gộp lại thì có mấy con?'), image: 'fishblue', owners: ['kid', 'grandma'], a: 10, b: 10 }],
  [{ id: 'pick', type: 'choose', instruction: b('Con chọn câu đúng.'), items: [
    { ...q('p1'), prompt: b('Vì sao cả lớp vỗ tay khen bạn Lan trong giờ ra chơi sáng nay?'), options: ['Vì bạn Lan giúp bà cụ qua đường', 'Vì bạn Lan nhặt được của rơi trả lại người mất', 'Vì bạn Lan hát hay', 'Vì bạn Lan nghiêng nghiêng chiếc nón'].map((text, i) => ({ id: `o${i}`, text })), answer: 'o1', quote: 'Bạn Lan nhặt được chiếc ví ở cổng trường và nhờ cô giáo trả lại cho người mất.' },
    { ...q('p2'), prompt: b('10 + 9 + 8 = ?'), groups: { image: 'orange', counts: [10, 9, 8] }, options: ['25', '26', '27', '28'].map((text, i) => ({ id: `o${i}`, text })), answer: 'o2' },
    { ...q('p3'), prompt: b('Rổ nào nhiều cam hơn?'), groups: { image: 'orange', counts: [10, 9] }, options: ['Rổ bên trái', 'Rổ bên phải'].map((text, i) => ({ id: `o${i}`, text })), answer: 'o0' }] }],
  [{ id: 'line', type: 'number-line', instruction: b('Ếch nhảy tới số 20 nhé!'), from: 12, by: 8, max: 20 },
    { id: 'text', type: 'passage', instruction: b('Con đọc đoạn văn nhé.'), sentences: ['Sáng nay, trời trong xanh và gió thổi nhè nhẹ trên cánh đồng lúa chín vàng.', 'Lan cùng bà ra đồng gặt lúa, vừa đi vừa hát nghêu ngao.', 'Đến trưa, hai bà cháu ngồi nghỉ dưới gốc đa cổ thụ đầu làng.', 'Bà kể cho Lan nghe chuyện ngày xưa, khi bà còn bé như Lan bây giờ.', 'Lan ước gì ngày nào cũng được nghe bà kể chuyện.'] }],
  [{ id: 'fill', type: 'drag-drop', instruction: b('Con kéo số còn thiếu vào ô trống.'), items: [{ ...q('f1'), before: '12 +', after: '= 20', pieces: ['8', '7', '9', '10', '6'], answer: '8', image: 'fishblue', have: 12, total: 20 },
    { ...q('f2'), before: 'Sáng nay bé', after: 'cùng bà.', pieces: ['đi thật nhanh đến trường cùng bạn', 'ngủ', 'đọc truyện cổ tích ở thư viện của làng'], answer: 'đi thật nhanh đến trường cùng bạn' }] },
    { id: 'row', type: 'order', instruction: b('Con xếp các từ thành câu nhé.'), items: [{ ...q('r1'), pieces: ['Hôm nay', 'mẹ', 'dẫn', 'em', 'đi', 'chợ', 'nghiêng nghiêng', 'nắng'], images: ['grandma', 'kid'] }, { ...q('r2'), pieces: ['Vào một buổi sáng chủ nhật thật đẹp trời', 'cả nhà em cùng nhau ra cánh đồng', 'để giúp ông bà ngoại gặt lúa'] }] },
    { id: 'join', type: 'match', instruction: b('Con nối hai vế thành câu.'), hints: h, items: [pair('m1', 'Nghiêng nghiêng', 'chiếc nón lá'), pair('m2', 'Ríu rít', 'đàn chim sẻ'), pair('m3', 'Róc rách', 'con suối nhỏ'), pair('m4', 'Xào xạc', 'hàng tre xanh'), pair('m5', 'Lấp lánh', 'ánh sao đêm'), pair('m6', 'Tí tách', 'giọt mưa rơi')] }],
  [{ id: 'bridge', type: 'game', template: 'bridge-builder', instruction: b('Con xếp các tấm ván để làm cầu nhé.'), hints: h, items: [
    { id: 'b1', skill: 'math-add', prompt: b('Xếp các buổi trong ngày'), pieces: ['Buổi sáng', 'Buổi trưa', 'Buổi chiều', 'Buổi tối'] }, { id: 'b2', skill: 'math-add', prompt: b('Xếp số từ bé đến lớn'), pieces: ['105', '118', '230', '455', '786', '1000'] },
    { id: 'b3', skill: 'math-add', prompt: b('Xếp thành câu'), pieces: ['Hôm nay', 'cả lớp', 'cùng nhau', 'trồng cây', 'nghiêng nghiêng', 'ở sân trường'] }] }],
  [{ id: 'lamps', type: 'game', template: 'lantern-pairs', instruction: b('Nối phép tính với kết quả để thắp đèn.'), hints: h, items: [pair('l1', '12 + 8', '20'), pair('l2', '15 - 6', '9'), pair('l3', '9 + 7', '16'), pair('l4', '18 - 5', '13'), pair('l5', 'nghiêng', 'hàng tre'), pair('l6', '6 + 5', '11')] },
    { id: 'boat', type: 'game', template: 'load-the-boat', instruction: b('Con chọn các rổ cộng lại vừa đủ số cam nhé.'), hints: h, items: [1, 2, 3].map(i => ({ id: `t${i}`, skill: 'math-add', mode: 'sum', prompt: b(`Thuyền chở vừa đúng ${19 + i} quả cam`), image: 'orange', unit: 'quả cam', goal: 19 + i, choices: [10, 9, 8, 7, 3, 2] })) }],
  [{ id: 'end', type: 'finish', instruction: b('Con đã về đích rồi!'), effort: 'Đọc hết một đoạn văn rất dài', badge: 'Người kể chuyện giỏi', cast: ['grandma', 'kid', 'fishblue', 'orange'] }],
];
const full = Lesson.parse({ ...base, stops: base.stops.map((s, i) => ({ ...s, activities: stops[i] })) });

const SIZES = [[320, 568], [667, 375], [768, 1024], [1440, 900]] as const;
for (const [k, [width, height]] of SIZES.entries()) test(`the fullest lesson fits at ${width}px`, async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2); await signInAs(page, LEARNERS.at(-1 - k)!);
  const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson: full, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${full.id}`);
  const look = async (name: string) => {
    await page.screenshot({ path: `test-results/look/full-${width}-${name}.png`, fullPage: true });
    await nothingCut(page, name);
  };
  for (let i = 0; i < full.stops.length; i++) await playStop(page, full, i, { wrong: true, look });
});

/* The child has to see both halves of a pair to join them. */
const short = Lesson.parse({ ...base, stops: base.stops.map((s, i) => (i ? s : { ...s, activities: [{ id: 'lamps', type: 'game', template: 'lantern-pairs', instruction: b('Match the words and the pictures.'), hints: h, items: [['puzzle', 'puzzle'], ['kite', 'kite'], ['teddy', 'teddy'], ['cow', 'cow']].map(([text, image], n) => ({ id: `w${n}`, skill: 'math-add', a: b(text!), b: { text: text!, image } })) }] })) });
for (const [width, height] of [[375, 667], [320, 568]] as const) test(`four pairs with a word of six letters are all in sight at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height }); await pretendVoice(page, .2); await signInAs(page, LEARNERS.at(-1)!);
  const child = (await api(page, 'GET', '/me')).me.id as string;
  await page.route('**/api/student/lessons/*', r => r.fulfill({ json: { child, lesson: short, version: 1, finished: false, fixed: 0, round: null } }));
  await page.goto(`/student/lesson/${short.id}`); await page.locator('.cta').click();
  await expect(page.locator('.lamp')).toHaveCount(8);
  const bar = (await page.locator('.go').boundingBox())!.y, low = await page.locator('.lamp').evaluateAll(list => Math.max(...list.map(e => e.getBoundingClientRect().bottom)));
  expect(low).toBeLessThanOrEqual(bar); await nothingCut(page, 'lamps');
});
