import { expect, test } from 'vitest';
import { rebase, type Kept } from './draft.ts';

const kept = (more: Partial<Kept>): Kept => ({ stamp: '1 5', base: { changes: { a: 'cũ', b: 'cũ' }, hidden: ['s1', 's2'] }, changes: { a: 'cũ', b: 'cũ' }, hidden: ['s1', 's2'], ...more });
test('what somebody else saved stays, and so does what is typed here', () => {
  expect(rebase(kept({ changes: { a: 'mới', b: 'cũ' } }), { changes: { a: 'cũ', b: 'của bố', c: 3 }, hidden: ['s1', 's2'] })).toEqual({ changes: { a: 'mới', b: 'của bố', c: 3 }, hidden: ['s1', 's2'] });
});
test('the same place changed twice: the words on this page', () => { expect(rebase(kept({ changes: { a: 'mới', b: 'cũ' } }), { changes: { a: 'của bố' }, hidden: [] }).changes).toEqual({ a: 'mới' }); });
test('something put back to the original here is put back', () => { expect(rebase(kept({ changes: { b: 'cũ' } }), { changes: { a: 'cũ', b: 'cũ', c: 1 }, hidden: [] }).changes).toEqual({ b: 'cũ', c: 1 }); });
test('hidden and shown again, on both sides', () => { expect(rebase(kept({ hidden: ['s2', 's3'] }), { changes: {}, hidden: ['s1', 's2', 's4'] }).hidden).toEqual(['s2', 's4', 's3']); });
test('nothing done here: exactly the newest', () => { const newest = { changes: { z: 1 }, hidden: ['s9'] }; expect(rebase(kept({}), newest)).toEqual(newest); });
