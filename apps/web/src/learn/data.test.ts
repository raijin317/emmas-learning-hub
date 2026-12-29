import { describe, expect, test } from 'vitest';
import { nextLesson, type LessonInfo } from './data.ts';

const lesson = (id: string): LessonInfo => ({ id, subject: 's', program: 'p', title: id, cover: '', badge: '', stops: 6 }), list = ['a', 'b', 'c', 'd', 'e'].map(lesson);
const next = (done: string, open: string[] = []) => nextLesson(list, { badges: [...done].map(id => ({ id, name: '', cover: '', subject: 's' })), open: Object.fromEntries(open.map(id => [id, 0])) });

describe('the lesson the guide proposes', () => {
  test('in order, when the child goes in order', () => { expect(['', 'a', 'ab', 'abcd'].map(d => next(d))).toEqual([0, 1, 2, 4]); });
  test('the one after the last finished lesson, and what was passed over in the end', () => { expect([next('c'), next('ca'), next('cd'), next('cde'), next('cdeab')]).toEqual([3, 1, 4, 0, -1]); });
  test('first of all the one that was begun last', () => { expect([next('', ['d']), next('a', ['e', 'c']), next('c', ['c'])]).toEqual([3, 2, 3]); }); // "c" is only being played again
  test('lessons of another road do not count', () => { expect(next('xa', ['y'])).toBe(1); });
});
