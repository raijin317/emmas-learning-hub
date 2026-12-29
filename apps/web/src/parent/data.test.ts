import { AVATARS } from '#content';
import { expect, test } from 'vitest';
import { Art } from '../art/index.js';
import { ANIMALS, newPin, NO_FILTERS, offered, suggestUsername, type ShelfLesson } from './data.ts';

test('a made-up password is four figures and never an easy one', () => {
  for (let i = 0; i < 3000; i++) { const pin = newPin(); expect(pin).toMatch(/^\d{4}$/); expect(new Set(pin).size).toBeGreaterThan(2); expect(['1234', '4321', '0123', '6789']).not.toContain(pin); }
});
test('a suggested user name is always one the server takes', () => {
  expect(suggestUsername('Bảo Ngọc', 27)).toBe('bao.ngoc27');
  expect(suggestUsername('  Đỗ-Đạt ', 10)).toBe('do.dat10');
  expect(suggestUsername('a'.repeat(40), 99)).toMatch(/^[a-z0-9._-]{2,30}$/);
  expect(suggestUsername('', 10)).toBe(''); expect(suggestUsername('🐢', 10)).toBe('');
});
test('a filter that no lesson of the subject has any more is let go, and the others stay', () => {
  const lesson = (subject: string, program: string, set: string, ...skills: string[]) => ({ subject, program, set, skills }) as ShelfLesson, all = [lesson('math', 'grade-1', 'market', 'add'), lesson('english', 'grade-1', 'farm', 'words')];
  const f = { ...NO_FILTERS, subject: 'math', program: 'grade-1', set: 'market', skill: 'add', status: 'none' };
  expect(offered(all, f)).toEqual(f);
  expect(offered(all, { ...f, subject: 'english' })).toEqual({ ...f, subject: 'english', set: '', skill: '' });
  expect(offered(all.slice(1), { ...f, subject: '' })).toEqual({ ...f, subject: '', set: '', skill: '' });
  expect(offered([], f)).toEqual({ ...NO_FILTERS, subject: 'math', status: 'none' });
});
test('every animal has a name and a picture', () => {
  expect(Object.keys(ANIMALS)).toEqual([...AVATARS]);
  for (const a of AVATARS) expect(Object.hasOwn(Art.book, a), a).toBe(true);
});
