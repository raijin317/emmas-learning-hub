import { describe, expect, test } from 'vitest';
import { everyKind as all, samples } from '../../../tests/helpers/lessons.ts';
import { applyPatch, conflictsOf, fieldsOf, hidesAll, isEmpty, keepPatch, makePatch, type Patch, type Value } from './edits.ts';
import type { Lesson } from './schema.ts';
import { checkEdited, exercisesOf, GAMES, RHYME_PRACTICES, scoredItems, SHEET_ACTIVITIES } from './index.ts';

const of = (id: string) => structuredClone(samples.find(l => l.id === id)!), MATH = () => of('math-g1-market');
const edit = (l: Lesson, changes: Record<string, Value>, hidden: string[] = []) => applyPatch(l, makePatch(l, changes, hidden));
const at = (l: Lesson, stop: string, item?: string) => { const a = l.stops.find(s => s.id === stop)!.activities[0]!; return (item && 'items' in a ? a.items.find(i => i.id === item) : a) as Record<string, any>; }; // eslint-disable-line @typescript-eslint/no-explicit-any

describe('every lesson, with every kind of activity', () => {
  test('no kind is left out', () => { const kinds = new Set<string>(all.flatMap(exercisesOf)); expect([...RHYME_PRACTICES, ...SHEET_ACTIVITIES.filter(a => a !== 'passage'), ...GAMES].filter(k => !kinds.has(k))).toEqual([]); });
  test.each(all.map(l => [l.id, l] as const))('%s: keys are unique, and every field shows what the lesson says', (_id, l) => {
    const fields = fieldsOf(l); expect(new Set(fields.map(f => f.key)).size).toBe(fields.length);
    for (const f of fields) { const v = f.at.reduce<unknown>((x, k) => (x as Record<string | number, unknown>)?.[k], l); const pieces = (f.at.slice(0, -1).reduce<unknown>((x, k) => (x as Record<string | number, unknown>)[k], l) as { pieces?: string[] }).pieces; expect(f.kind === 'pick' && pieces ? String(pieces.indexOf(v as string)) : v ?? '', f.key).toBe(f.value); }
  });
  test.each(all.map(l => [l.id, l] as const))('%s: every single field can be changed by itself and nothing else moves', (_id, l) => {
    const before = JSON.stringify(l);
    for (const f of fieldsOf(l)) {
      const value: Value = f.kind === 'number' ? (f.value === f.max ? Number(f.value) - 1 : Number(f.value) + 1) : f.kind === 'pick' ? f.options!.find(o => o.value !== f.value)!.value : 'Chữ mới';
      const after = edit(l, { [f.key]: value }), again = fieldsOf(after).find(x => x.key === f.key)!;
      expect(again.value, f.key).toBe(value);
      const others = (x: Lesson) => fieldsOf(x).filter(y => y.key !== f.key).map(y => [y.key, y.value]); expect(others(after), f.key).toEqual(others(l));
    }
    expect(JSON.stringify(l)).toBe(before);
  });
  test.each(all.map(l => [l.id, l] as const))('%s: without changes it is the original', (_id, l) => { expect(edit(l, {})).toEqual(l); expect(edit(l, Object.fromEntries(fieldsOf(l).map(f => [f.key, f.value])))).toEqual(l); expect(isEmpty(makePatch(l, Object.fromEntries(fieldsOf(l).map(f => [f.key, f.value])), []))).toBe(true); });
});

test('a question gets new words and another right answer', () => {
  const l = edit(MATH(), { 's3/add/add-1#prompt': ' 4 + 2 = ? ', 's3/add/add-1#prompt.speech': 'Bốn cộng hai bằng mấy?', 's3/add/add-1#groups.0': 4, 's3/add/add-1#answer': 'a' });
  expect(at(l, 's3', 'add-1')).toMatchObject({ prompt: { text: '4 + 2 = ?', speech: 'Bốn cộng hai bằng mấy?' }, groups: { counts: [4, 2] }, answer: 'a' }); expect(checkEdited(l, false)).toEqual([]);
});
test('an emptied spoken form is gone, so the voice reads what is written', () => { expect(at(edit(MATH(), { 's3/add/add-1#prompt.speech': '' }), 's3', 'add-1').prompt).toEqual({ text: '5 + 2 = ?' }); });
test('an answer that is read in its own way: those words can be changed too, or left out', () => {
  const l = MATH(), a = at(l, 's3', 'add-1').options[0]; a.speech = 'sáu'; const key = `s3/add/add-1#options.${a.id}`, first = (x: Lesson) => at(x, 's3', 'add-1').options[0];
  expect(fieldsOf(l).find(f => f.key === `${key}.speech`)).toMatchObject({ label: 'Lựa chọn A: lời đọc', value: 'sáu', optional: true, reads: key }); expect(first(edit(l, { [key]: '9', [`${key}.speech`]: 'chín' }))).toEqual({ ...a, text: '9', speech: 'chín' });
  const plain = first(edit(l, { [key]: '9', [`${key}.speech`]: '' })); expect(plain.text).toBe('9'); expect(plain).not.toHaveProperty('speech');
});
test('the answer of a gap follows its piece', () => {
  expect(at(edit(MATH(), { 's5/fill/fill-1#pieces.1': '5' }), 's5', 'fill-1')).toMatchObject({ pieces: ['2', '5', '4'], answer: '5' });
  expect(at(edit(MATH(), { 's5/fill/fill-1#answer': '2', 's5/fill/fill-1#pieces.2': '7' }), 's5', 'fill-1')).toMatchObject({ pieces: ['2', '3', '7'], answer: '7' });
});
test('a recording with the old words is dropped with them, and only there', () => {
  const l = MATH(); at(l, 's1').instruction.audio = 'a.mp3'; at(l, 's2').instruction.audio = 'b.mp3';
  const e = edit(l, { 's1/pick#instruction': 'Con đếm cam nhé.' }); expect([at(e, 's1').instruction, at(e, 's2').instruction.audio]).toEqual([{ text: 'Con đếm cam nhé.' }, 'b.mp3']);
});
test('a lesson as the website stores it passes: no status, recordings named by their content', () => {
  for (const l of all) { const stored = structuredClone(l) as Partial<Lesson> & Pick<Lesson, 'stops'>; delete stored.status; stored.stops[0]!.activities[0]!.instruction.audio = 'f'.repeat(64); expect(checkEdited(stored as Lesson, l.subject === 'english')).toEqual([]); }
});
describe('hiding', () => {
  test('a hidden activity takes its stop along, its questions keep their ids', () => {
    const l = edit(MATH(), {}, ['s6/boat', 's7/lamps']); expect(l.stops.map(s => s.id)).toEqual(['s1', 's2', 's3', 's4', 's5', 's8']); expect(scoredItems(l).map(i => i.id)).toEqual(['add-1', 'fill-1']);
  });
  test('the finish line cannot be hidden, and something is always left', () => {
    const l = MATH(), every = l.stops.flatMap(s => s.activities.map(a => `${s.id}/${a.id}`));
    expect(makePatch(l, {}, [...every, 'khong/co']).hidden).not.toContain('s8/end'); expect(makePatch(l, {}, ['khong/co']).hidden).toEqual([]);
    expect([hidesAll(l, every), hidesAll(l, every.slice(1))]).toEqual([true, false]); expect(edit(l, {}, every).stops).toHaveLength(8); expect(edit(l, {}, every.slice(1)).stops.map(s => s.id)).toEqual(['s1', 's8']);
  });
});
test.each<[string, string, Record<string, Value>, RegExp]>([
  ['an empty question', 'math-g1-market', { 's3/add/add-1#prompt': '' }, /Chưa có nội dung/], ['a title that is too long', 'math-g1-market', { 'title#text': 'a'.repeat(41) }, /40/], ['two answers that look the same', 'math-g1-market', { 's3/add/add-1#options.a': '7' }, /giống hệt/],
  ['a boat that can never be full', 'math-g1-market', { 's6/boat/boat-1#goal': 100 }, /Không có cách nào/], ['a frog that jumps off the line', 'math-g1-market', { 's4/hop#by': 9 }, /tia số/], ['two pairs with the same answer', 'math-g1-market', { 's7/lamps/lamp-1#b': '8' }, /hai cặp/], ['Vietnamese in an English lesson', 'en-g1-farm', { 's3/hear#instruction': 'Nghe rồi chọn con vật' }, /tiếng Việt/], ['a listening question without words', 'en-g1-farm', { 's3/hear/hear-1#prompt.speech': '' }, /Chưa có nội dung|speech/],
])('%s is noticed', (_name, id, changes, why) => { const l = of(id), issues = checkEdited(applyPatch(l, makePatch(l, changes, []), new Set()), id.startsWith('en-')); expect(issues.map(i => i.message).join()).toMatch(why); expect(fieldsOf(l).some(f => f.at.join('.').startsWith(issues[0]!.where) || issues[0]!.where.startsWith(f.at.slice(0, 4).join('.')))).toBe(true); });

describe('when the original gets a new version', () => {
  test('pairs that look the same after that: the change is left out, and so is one that only met it because of that', () => {
    const pairs = (l: Lesson) => (l.stops.find(s => s.id === 's7')!.activities[0] as { items: { b: { text: string } }[] }).items, l = MATH(), [one, two, three, four] = pairs(l).map(p => p.b.text);
    const mine = makePatch(l, { 's7/lamps/lamp-1#b': '50', 's7/lamps/lamp-2#b': one! }, []); expect(pairs(applyPatch(l, mine)).map(p => p.b.text)).toEqual(['50', one, three, four]);
    const next = MATH(); pairs(next)[2]!.b.text = '50'; expect(conflictsOf(next, mine).sort()).toEqual(['s7/lamps/lamp-1', 's7/lamps/lamp-2']); expect(pairs(applyPatch(next, mine)).map(p => p.b.text)).toEqual([one, two, '50', four]);
    const kept = keepPatch(next, mine, ok); expect(kept.dropped).toContain('s7/lamps/lamp-1'); expect(ok(applyPatch(next, kept.patch, new Set()))).toBe(true);
  });
  test('a change to another pair does not get in the way', () => {
    const l = MATH(), mine = makePatch(l, { 's7/lamps/lamp-1#b': '50' }, []), next = MATH(); (next.stops[6]!.activities[0] as { items: { b: { text: string } }[] }).items[2]!.b.text = '60'; expect(conflictsOf(next, mine)).toEqual([]);
  });
  test('new pictures or a shorter number line are a different question too, although a parent cannot change them', () => {
    const farm = of('en-g1-farm'), heard = makePatch(farm, { 's3/hear/hear-1#prompt.speech': 'hen', 's3/hear/hear-1#answer': at(farm, 's3', 'hear-1').options.at(-1).id }, []), drawn = of('en-g1-farm'); at(drawn, 's3', 'hear-1').options.at(-1).images = ['cat'];
    expect(conflictsOf(farm, heard)).toEqual([]); expect(conflictsOf(drawn, heard)).toEqual(['s3/hear/hear-1']); expect(at(applyPatch(drawn, heard), 's3', 'hear-1')).toEqual(at(drawn, 's3', 'hear-1'));
    const hop = makePatch(MATH(), { 's4/hop#by': 4, 'title#text': 'Chợ nhà mình' }, ['s4/hop']), short = MATH(); at(short, 's4').max = 9; expect(conflictsOf(short, hop)).toEqual(['s4/hop']);
    const kept = keepPatch(short, hop, ok); expect(kept.dropped).toEqual(['s4/hop']); expect(kept.patch).toMatchObject({ changes: { 'title#text': 'Chợ nhà mình' }, hidden: ['s4/hop'] }); // also while it is hidden, because it comes back with one tap
  });
  test('a new recording or another skill name asks nothing; an edit from before this was looked at still counts', () => {
    const next = MATH(), item = at(next, 's3', 'add-1'); item.prompt.audio = 'a'.repeat(64); item.skill = 'math-sub'; expect(conflictsOf(next, mine())).toEqual([]);
    const old = mine(); for (const k of Object.keys(old.base)) if (k.endsWith('#*')) delete old.base[k]; expect(conflictsOf(MATH(), old)).toEqual([]);
  });
  test('changes that fit one by one but not together: what does not fit is dropped, the rest stays', () => {
    const p = makePatch(MATH(), { 's3/add/add-1#prompt': 'Bà có mấy quả?', 's5/fill#instruction': 'Con điền số nhé.' }, []), text = (l: Lesson) => at(l, 's3', 'add-1').prompt.text + at(l, 's5').instruction.text;
    const kept = keepPatch(MATH(), p, l => text(l) !== 'Bà có mấy quả?Con điền số nhé.'); expect(kept.dropped).toEqual(['s5/fill']); expect(Object.keys(kept.patch.changes)).toEqual(['s3/add/add-1#prompt']);
  });
  const changes = { 'title#text': 'Chợ nhà mình', 's3/add/add-1#prompt': 'Bà có mấy quả?', 's5/fill#instruction': 'Con điền số nhé.' }, ok = (l: Lesson) => !checkEdited(l, false).length;
  const mine = (): Patch => makePatch(MATH(), changes, ['s7/lamps']);
  test('changes stay when their question is the same, even when other questions were added before it', () => {
    const next = MATH(); next.stops[1]!.title = 'Tên khác'; next.description = 'Mô tả mới'; const items = (next.stops[2]!.activities[0]! as { items: { id: string }[] }).items; items.unshift({ ...structuredClone(items[0]!), id: 'add-0' });
    expect(conflictsOf(next, mine())).toEqual([]); const l = applyPatch(next, mine());
    expect([l.title, l.description, at(l, 's3', 'add-1').prompt.text, at(l, 's3', 'add-0').prompt.text, at(l, 's5').instruction.text]).toEqual(['Chợ nhà mình', 'Mô tả mới', 'Bà có mấy quả?', '5 + 2 = ?', 'Con điền số nhé.']); expect(l.stops.some(s => s.id === 's7')).toBe(false);
  });
  test('a question that is different now shows its new original until the parent decides', () => {
    const next = MATH(); at(next, 's3', 'add-1').hints[0] = 'Gợi ý mới'; next.title = 'Tên mới';
    expect(conflictsOf(next, mine()).sort()).toEqual(['s3/add/add-1', 'title']); const l = applyPatch(next, mine()); expect([l.title, at(l, 's3', 'add-1').prompt.text, at(l, 's5').instruction.text]).toEqual(['Tên mới', '5 + 2 = ?', 'Con điền số nhé.']);
    const kept = keepPatch(next, mine(), ok), after = applyPatch(next, kept.patch); expect(kept.dropped).toEqual([]); expect(conflictsOf(next, kept.patch)).toEqual([]);
    expect([after.title, at(after, 's3', 'add-1').prompt.text, at(after, 's3', 'add-1').hints[0]]).toEqual(['Chợ nhà mình', 'Bà có mấy quả?', 'Gợi ý mới']);
  });
  test('changes to a question that is gone, or that would make a riddle without an answer, are dropped and named', () => {
    const next = MATH(); next.stops = next.stops.filter(s => s.id !== 's3'); expect(applyPatch(next, mine()).title).toBe('Chợ nhà mình'); const kept = keepPatch(next, mine(), ok); expect(kept.dropped).toEqual(['s3/add/add-1']); expect(Object.keys(kept.patch.changes).sort()).toEqual(['s5/fill#instruction', 'title#text']);
    const goal = makePatch(MATH(), { 's6/boat/boat-1#goal': 11 }, []), other = MATH(); at(other, 's6', 'boat-1').choices = [2, 2, 3]; at(other, 's6', 'boat-1').goal = 5; expect(keepPatch(other, goal, ok)).toEqual({ patch: { changes: {}, base: {}, hidden: [] }, dropped: ['s6/boat/boat-1'] });
  });
});
