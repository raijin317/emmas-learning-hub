/* What the lesson commands tell the person who writes lessons. */
import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';
import { GAMES } from '#content';
import { loadLibrary } from '../scripts/library/load.ts';
import { drawGames, freeOrders, kit } from '../scripts/lesson/kit.ts';
import { SAMPLES } from './helpers/samples.ts';

const library = loadLibrary(SAMPLES);
test('every pair of games can be drawn, and a lesson never gets the same game twice', () => {
  const drawn = drawGames(300);
  for (const games of drawn) expect([...games].sort()).toEqual([...GAMES].sort());
  expect(new Set(drawn.map(g => g.slice(0, 2).sort().join())).size).toBe(3);
  expect(drawGames(1, () => .999)[0]).toEqual([...GAMES].reverse());
});
test('free numbers fill the holes first', () => { expect(freeOrders([2, 3, 5], 3)).toEqual([1, 4, 6]); expect(freeOrders([], 2)).toEqual([1, 2]); });
test('a reading program tells its limits and the words the child knows', () => {
  const text = kit(library, 'vietnamese', 'pre-primary');
  for (const part of ['5–7 từ mới', '10–30 tiếng, 1–3 câu', 'lựa chọn nào cũng phải có hình', '2. vi-pre-ferry: Đi đò trên hồ', 'sau bài 2: bà, bé, đò', '1, 3, 4', 'warm-up → learn → practice → read → comprehension → finish', 'by-the-lake']) expect(text).toContain(part);
  expect(text).not.toContain('GAME'); // this subject has none
});
test('a program with games gets as many draws as lessons; a cover in use is not offered as free', () => {
  const text = kit(library, 'math', 'grade-1', 2, () => 0);
  expect(text).toMatch(/bài 1: load-the-boat và lantern-pairs \(dự phòng: bridge-builder\)\n\s+bài 2: /); expect(text).toMatch(/chưa dùng: [^\n]*math-g1-more/); expect(text).not.toMatch(/chưa dùng: [^\n]*math-g1-market/);
});
test('a program that does not exist yet says how to start it; a subject that does not exist is refused', () => {
  expect(kit(library, 'math', 'grade-2')).toMatch(/grade-2: CHƯA CÓ[\s\S]*program\.json[\s\S]*GAME đã bốc thăm/);
  expect(() => kit(library, 'physics', 'grade-1')).toThrow(/Chưa có môn "physics".*math/);
});
test('the commands answer in Vietnamese and fail when they cannot help', () => {
  const run = (...args: string[]) => { const r = spawnSync(process.execPath, ['scripts/lesson.ts', ...args], { encoding: 'utf8' }); return { status: r.status, text: r.stdout + r.stderr }; };
  expect(run('kit', 'math', 'grade-1')).toMatchObject({ status: 0, text: expect.stringContaining('GAME đã bốc thăm') });
  expect(run('kit', 'math', 'grade-1', 'x')).toMatchObject({ status: 1, text: expect.stringContaining('từ 1 đến 20') });
  expect(run('read', 'missing.docx', 'README.md')).toMatchObject({ status: 1, text: expect.stringMatching(/đọc thẳng file này[\s\S]*Không thấy file này|Không thấy file này[\s\S]*đọc thẳng file này/) });
  expect(run('read', 'package.json').text).toContain('Chưa đọc được loại file .json'); expect(run()).toMatchObject({ status: 1 });
});
