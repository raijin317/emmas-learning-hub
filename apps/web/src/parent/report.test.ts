import { expect, test } from 'vitest';
import type { Kid, RemovedLesson, Shelf, ShelfLesson } from './data.ts';
import { dayName, firstTry, minutes, suggestions, summary, upNext, week, type Report, type SkillReport } from './report.ts';

const kid = { id: 'sen', name: 'Sen' } as Kid, now = new Date(2026, 11, 29, 9, 30), hour = (d: Date) => Math.floor(d.getTime() / 3_600_000); // a Tuesday
const lesson = (id: string, program: string, skills: string[], kids: string[] = []) => ({ id, subject: 'math', program, title: id, skills, kids } as unknown as ShelfLesson);
const shelf = (lessons: ShelfLesson[] = [], removed: RemovedLesson[] = []) => ({ subjects: [{ id: 'math', skills: [{ id: 'add', name: 'Cộng, trừ' }, { id: 'count', name: 'Đếm' }, { id: 'shape', name: 'Hình khối' }] }], lessons, removed } as unknown as Shelf);
const skill = (id: string, level: SkillReport['level'], right: number, all = 10): SkillReport => ({ skill: id, right, all, level, trend: null });
const report = (more: Partial<Report> = {}): Report => ({ skills: [], badges: [], open: [], hours: {}, rounds: [], ...more });
const badge = (id: string) => ({ id, name: id, cover: id, subject: 'math' });

test('the last seven days end today and follow the clock of the family, not the one of the server', () => {
  const hours = { [hour(new Date(2026, 11, 29, 0, 0))]: 90, [hour(new Date(2026, 11, 28, 23, 0))]: 600, [hour(new Date(2026, 11, 28, 7, 0))]: 60, [hour(new Date(2026, 11, 23, 0, 0))]: 20, [hour(new Date(2026, 11, 22, 23, 0))]: 5000 };
  expect(week(hours, now)).toEqual([
    { short: 'T4', name: 'Thứ Tư, 23/12', minutes: 1 }, { short: 'T5', name: 'Thứ Năm, 24/12', minutes: 0 }, { short: 'T6', name: 'Thứ Sáu, 25/12', minutes: 0 }, { short: 'T7', name: 'Thứ Bảy, 26/12', minutes: 0 },
    { short: 'CN', name: 'Chủ nhật, 27/12', minutes: 0 }, { short: 'T2', name: 'Hôm qua', minutes: 11 }, { short: 'T3', name: 'Hôm nay', minutes: 2 },
  ]);
  expect(week({}, new Date(2027, 0, 2)).map(d => d.name)[0]).toBe('Chủ nhật, 27/12');
  expect([minutes(0), minutes(3), minutes(89), minutes(90)]).toEqual([0, 1, 1, 2]);
  expect(dayName(new Date(2026, 11, 1).getTime(), now)).toBe('Thứ Ba, 01/12');
});
test('the sentence at the top is friendly and says only what is known', () => {
  expect(summary(kid, report(), shelf(), now)).toBe('Sen chưa học bài nào. Báo cáo sẽ có ngay sau bài đầu tiên.');
  const hours = { [hour(now)]: 600, [hour(new Date(2026, 11, 27, 8))]: 300 };
  expect(summary(kid, report({ hours, skills: [skill('add', 'few', 2, 3)] }), shelf(), now)).toBe('Trong 7 ngày qua, Sen học 2 ngày, tổng cộng 15 phút.');
  expect(summary(kid, report({ hours, skills: [skill('add', 'strong', 9), skill('count', 'need', 4), skill('shape', 'need', 2)] }), shelf(), now)).toBe('Trong 7 ngày qua, Sen học 2 ngày, tổng cộng 15 phút. Con đang vững cộng, trừ. Tuần này nên luyện thêm hình khối và đếm.');
  expect(summary(kid, report({ rounds: [{} as Report['rounds'][0]] }), shelf(), now)).toBe('Trong 7 ngày qua, Sen chưa vào học.');
  expect(summary(kid, report({ badges: [badge('a')] }), shelf(), now)).toBe('Trong 7 ngày qua, Sen chưa vào học.'); // everything is older than the report
});
test('the share of first tries waits for eight answers', () => {
  expect(firstTry(report({ skills: [skill('add', 'few', 7, 7)] }))).toBeNull();
  expect(firstTry(report({ skills: [skill('add', 'few', 5, 7), skill('count', 'few', 1, 1)] }))).toBe(75);
});
test('suggested: not given yet, never done, same program, first what needs practice most', () => {
  const lessons = [lesson('mine', 'g1', ['add'], ['sen']), lesson('g2-count', 'g2', ['count']), lesson('g1-count', 'g1', ['count']), lesson('g1-both', 'g1', ['add', 'count']), lesson('g1-shape', 'g1', ['shape']), lesson('g1-done', 'g1', ['shape']), lesson('other', 'g1', ['add'], ['na'])];
  const get = (skills: SkillReport[], badges = [badge('g1-done')]) => suggestions(kid, report({ skills, badges }), shelf(lessons)).map(s => [s.lesson.id, s.skill]);
  expect(get([skill('count', 'mid', 7), skill('shape', 'need', 3)])).toEqual([['g1-shape', 'shape'], ['g1-count', 'count']]);
  expect(get([skill('add', 'need', 5), skill('count', 'need', 1), skill('shape', 'need', 4)])).toEqual([['g1-count', 'count'], ['g1-shape', 'shape']]);
  expect(get([skill('add', 'need', 1), skill('count', 'strong', 9)])).toEqual([['g1-both', 'add']]);
  expect(get([skill('add', 'few', 0), skill('count', 'strong', 9)])).toEqual([]);
  expect(suggestions(kid, report({ skills: [skill('count', 'need', 1)] }), shelf(lessons.slice(1)))).toEqual([]); // no program yet
  const after = (badges: string[]) => suggestions(kid, report({ skills: [skill('count', 'need', 1)], badges: badges.map(badge) }), shelf([lesson('new', 'g1', ['count']), lesson('new-g2', 'g2', ['count'])], [lesson('demo', 'g1', ['add'])])).map(s => s.lesson.id);
  expect(after(['demo'])).toEqual(['new']); expect(after([])).toEqual([]); // the lessons it did were removed, the program stays
});
test('next: the lesson that was begun, or else the first one waiting', () => {
  const s = shelf([lesson('a', 'g1', [], ['sen']), lesson('b', 'g1', [], ['sen']), lesson('c', 'g1', [], ['sen']), lesson('d', 'g1', [], ['na'])]);
  expect(upNext(kid, report({ badges: [badge('a')] }), s)).toMatchObject({ next: { id: 'b' }, waiting: 1 });
  expect(upNext(kid, report({ badges: [badge('a')], open: ['a', 'c'] }), s)).toMatchObject({ next: { id: 'c' }, waiting: 1 });
  expect(upNext(kid, report({ badges: ['a', 'b', 'c'].map(badge) }), s)).toEqual({ next: undefined, waiting: 0 });
});
