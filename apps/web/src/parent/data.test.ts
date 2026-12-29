import { AVATARS } from '#content';
import { expect, test } from 'vitest';
import { Art } from '../art/index.js';
import { ANIMALS, newPin, suggestUsername } from './data.ts';

test('a made-up password is four figures and never an easy one', () => {
  for (let i = 0; i < 3000; i++) { const pin = newPin(); expect(pin).toMatch(/^\d{4}$/); expect(new Set(pin).size).toBeGreaterThan(2); expect(['1234', '4321', '0123', '6789']).not.toContain(pin); }
});
test('a suggested user name is always one the server takes', () => {
  expect(suggestUsername('Bảo Ngọc', 27)).toBe('bao.ngoc27');
  expect(suggestUsername('  Đỗ-Đạt ', 10)).toBe('do.dat10');
  expect(suggestUsername('a'.repeat(40), 99)).toMatch(/^[a-z0-9._-]{2,30}$/);
  expect(suggestUsername('', 10)).toBe(''); expect(suggestUsername('🐢', 10)).toBe('');
});
test('every animal has a name and a picture', () => {
  expect(Object.keys(ANIMALS)).toEqual([...AVATARS]);
  for (const a of AVATARS) expect(Object.hasOwn(Art.book, a), a).toBe(true);
});
