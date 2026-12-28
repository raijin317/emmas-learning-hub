import { expect, test } from 'vitest';
import { Art } from '#art';

test('every picture in the shared set can be drawn', () => {
  const names = Object.keys(Art.book);
  expect(names.length).toBeGreaterThan(60);
  for (const name of names) expect(Art.pic(name), name).toMatch(/^<svg class="art p-/);
});
test('pictures never print a missing value', () => {
  for (const name of Object.keys(Art.book)) expect(Art.pic(name), name).not.toMatch(/undefined|NaN/);
  for (const draw of [Art.sky(), Art.meadow(), Art.family(), Art.pupils(), Art.mascot(), Art.clover()]) expect(draw).not.toMatch(/undefined|NaN/);
});
