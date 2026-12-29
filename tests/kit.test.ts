/* What the lesson commands tell the person who writes lessons. */
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { exercisesOf, GAMES, PRACTICES } from '#content';
import { loadLibrary } from '../scripts/library/load.ts';
import { draw, freeOrders, kit } from '../scripts/lesson/kit.ts';
import { artHtml, screensOf } from '../scripts/lesson/look.ts';
import { sortWords } from '../scripts/lesson/words.ts';
import { rhymeLesson } from './helpers/rhymes.ts';
import { SAMPLES } from './helpers/samples.ts';

const library = loadLibrary(SAMPLES);
test('every pair of games can be drawn, and a lesson never gets the same game twice', () => {
  const drawn = Array.from({ length: 2000 }, () => draw(GAMES, 2, 1)[0]!);
  for (const games of drawn) expect([...games].sort()).toEqual([...GAMES].sort());
  expect(new Set(drawn.map(g => g.slice(0, 2).sort().join())).size).toBe(45);
});
test('lessons take turns: nothing comes back before the rest had its turn', () => {
  const games = draw(GAMES, 2, 10).map(g => g.slice(0, 2));
  for (const five of [games.slice(0, 5), games.slice(5)]) expect(five.flat().sort()).toEqual([...GAMES].sort());
  const kinds = draw(PRACTICES, 3, 40).map(k => k.slice(0, 3));
  kinds.slice(1).forEach((k, i) => { for (const left of PRACTICES.filter(x => !kinds[i]!.includes(x))) expect(k).toContain(left); }); // the two that waited come now
  expect(new Set(kinds.map(k => [...k].sort().join())).size).toBeGreaterThan(4); // and the rest is mixed
});
test('what the earlier lessons used comes last', () => {
  const [row] = draw(GAMES, 2, 1, [['market-stall', 'odd-one-out'], ['catch-by-ear']]);
  expect(new Set(row!.slice(-3, -1))).toEqual(new Set(['market-stall', 'odd-one-out'])); expect(row!.at(-1)).toBe('catch-by-ear');
});
test('free numbers fill the holes first', () => { expect(freeOrders([2, 3, 5], 3)).toEqual([1, 4, 6]); expect(freeOrders([], 2)).toEqual([1, 2]); });
test('a reading program tells its limits and the words the child knows', () => {
  const text = kit(library, 'vietnamese', 'pre-primary');
  for (const part of ['5–7 từ mới', '10–30 tiếng, 1–3 câu', 'lựa chọn nào cũng phải có hình', '2. vi-pre-ferry: Đi đò trên hồ', 'sau bài 2: bà, bé, đò', '1, 3, 4', 'warm-up → learn → practice → read → comprehension → finish', 'by-the-lake']) expect(text).toContain(part);
  expect(text).toMatch(/bài số \d+: luyện tập (choose|listen-choose|drag-drop|match|order|build-word)(, [a-z-]+){3} \(dự phòng: [a-z-]+\)/); expect(text).not.toContain('game'); // this subject has none
});
test('a program with rhymes tells which are known, which come next, and lets lessons build words', () => {
  const library = loadLibrary(SAMPLES), program = library.programs.find(p => p.program.id === 'pre-primary' && p.subject === 'vietnamese')!.program, base = library.lessons.find(l => l.id === 'vi-pre-ferry')!;
  expect(kit(library, 'vietnamese', 'pre-primary')).toMatch(/đã học: chưa có vần nào\n {2}trình tự: chưa có/);
  program.reading!.rhymes!.order = ['a', 'o', 'ao', 'âu', 'ai', 'ay', 'oi', 'ôi', 'an', 'ăn'];
  library.lessons.push({ ...base, id: 'vi-pre-rhyme', lesson: { ...rhymeLesson(base.lesson!), order: 3 } });
  const text = kit(library, 'vietnamese', 'pre-primary', 5); expect(text).toMatch(/đã học: ao, âu \(bài 3\)\n {2}học tiếp theo trình tự: ai, ay, oi, ôi, an, ăn\n/); expect(text).toContain('build-word');
  library.lessons.at(-1)!.issues = [{ where: 'x', message: 'x' }]; expect(kit(library, 'vietnamese', 'pre-primary')).toContain('đã học: chưa có vần nào'); // a draft teaches nothing
  expect(kit(library, 'vietnamese', 'grade-1', 5)).not.toMatch(/HỌC VẦN|build-word/);
});
test('a program with games gets as many draws as lessons, 5 kinds each; a cover in use is not offered as free', () => {
  const text = kit(library, 'math', 'grade-1', 2, () => 0), rows = [...text.matchAll(/bài số \d: luyện tập ([^;\n]+); game (\S+) và (\S+) \(dự phòng: ([^)]+)\)/g)], used = new Set(library.lessons.filter(l => l.lesson!.subject === 'math').flatMap(l => exercisesOf(l.lesson!)));
  expect(rows).toHaveLength(2); for (const r of rows) expect(r[1]!.split(', ')).toHaveLength(3);
  for (const g of rows.flatMap(r => [r[2]!, r[3]!])) expect([...used]).not.toContain(g); // there are games no lesson has used yet
  expect(kit(library, 'english', 'grade-1', 9)).not.toContain('balance-scale'); expect(text).toMatch(/chưa dùng: [^\n]*math-g1-more/); expect(text).not.toMatch(/chưa dùng: [^\n]*math-g1-market/);
});
test('a program that does not exist yet says how to start it; a subject that does not exist is refused', () => {
  expect(kit(library, 'math', 'grade-2')).toMatch(/grade-2: CHƯA CÓ[\s\S]*program\.json[\s\S]*DẠNG BÀI đã bốc thăm[^\n]*\n\s+bài số 1: luyện tập .*; game /);
  expect(() => kit(library, 'physics', 'grade-1')).toThrow(/Chưa có môn "physics".*math/);
});
test('the commands answer in Vietnamese and fail when they cannot help', () => {
  const run = (...args: string[]) => { const r = spawnSync(process.execPath, ['scripts/lesson.ts', ...args], { encoding: 'utf8' }); return { status: r.status, text: r.stdout + r.stderr }; };
  expect(run('kit', 'math', 'grade-1')).toMatchObject({ status: 0, text: expect.stringContaining('DẠNG BÀI đã bốc thăm') });
  expect(run('kit', 'math', 'grade-1', 'x')).toMatchObject({ status: 1, text: expect.stringContaining('từ 1 đến 20') });
  expect(run('read', 'missing.docx', 'README.md')).toMatchObject({ status: 1, text: expect.stringMatching(/đọc thẳng file này[\s\S]*Không thấy file này|Không thấy file này[\s\S]*đọc thẳng file này/) });
  expect(run('read', 'package.json').text).toContain('Chưa đọc được loại file .json'); expect(run()).toMatchObject({ status: 1 });
});

const ORDER = { known: ['a', 'o', 'e'], order: ['ia', 'oa', 'ai', 'oi', 'uôi', 'uyên'] };
test('words are sorted by the rhyme of the lesson they hold, and what comes later is held back', () => {
  expect(sortWords(ORDER, ['ai', 'oi'], ['gà mái', 'cái còi', 'hoa', 'nải chuối', 'Bé có mía.', 'xyz'])).toBe([
    'DÙNG ĐƯỢC', '  ai (2): gà mái, cái còi', '  oi (1): cái còi', '  chỉ có vần cũ: hoa, Bé có mía.',
    'CHƯA DÙNG ĐƯỢC', '  nải chuối: "chuối" có vần uôi, lúc đó bé chưa học', '  xyz: "xyz" không tách được thành âm đầu và vần'].join('\n'));
  expect(sortWords(ORDER, [], ['chuối', 'quyển'])).toBe('DÙNG ĐƯỢC\n  mọi vần: chuối, quyển'); // a lesson that repeats
  expect(sortWords(ORDER, ['ia'], ['hoa'])).toContain('ia (0): chưa có từ nào'); expect(() => sortWords(ORDER, ['iu'], ['rìu'])).toThrow('iu');
});
test('pictures, covers and scenes can be put on one sheet, a scene with the percentages for its spots', () => {
  const html = artHtml(['key', 'cover:vi-pre-vase', 'scene:kitchen', 'grid:kitchen']); expect(html.match(/<figure/g)).toHaveLength(4); expect(html.match(/<svg/g)).toHaveLength(6); // a picture is shown big and small, a cover square and round
  expect(html.match(/>50<\/i>/g)).toHaveLength(2); for (const wrong of ['keey', 'cover:key', 'scene:key', 'photo:key']) expect(() => artHtml([wrong])).toThrow(wrong);
});
test('the screens of a lesson come in the order of the lesson, the question before the answer', () => {
  const files = ['1a-done', '1a-start', '0-road', '2a-start', '2a-done', '2a-card3', '2a-card2', '2b-start'].map(n => `lesson-vi-x-375-${n}.png`);
  expect(screensOf('vi-x', [...files, 'lesson-vi-x-1440-1a-done.png', 'lesson-vi-x-1440-1a-start.png', 'lesson-vi-xy-375-0-road.png'])).toEqual([
    { name: 'sheet-vi-x-375-1.png', height: 640, files: ['0-road', '1a-start', '1a-done', '2a-start', '2a-card2', '2a-card3'].map(n => `lesson-vi-x-375-${n}.png`) },
    { name: 'sheet-vi-x-375-2.png', height: 640, files: ['lesson-vi-x-375-2a-done.png', 'lesson-vi-x-375-2b-start.png'] }, { name: 'sheet-vi-x-1440-1.png', height: 380, files: ['lesson-vi-x-1440-1a-done.png'] }]);
});
