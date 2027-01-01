/* The skills that write lessons must describe the lessons, pictures and commands as they really are. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, test } from 'vitest';
import { Activity, LessonSet, Program } from '#content';
import { Art, Pen } from '#art';
import { loadLibrary } from '../scripts/library/load.ts';
import { sortWords } from '../scripts/lesson/words.ts';

const SKILL = '.claude/skills/create-lesson', SPELLING = '.claude/skills/create-vi-pre-lesson';
const FILES = [`${SKILL}/SKILL.md`, ...['activities', 'pictures', 'programs'].map(n => `${SKILL}/references/${n}.md`), `${SPELLING}/SKILL.md`, ...['book-2', 'writing', 'drawing', 'voice'].map(n => `${SPELLING}/references/${n}.md`), '.claude/rules/content.md'];
const read = (path: string) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');
const examples = (path: string): unknown[] => [...read(path).matchAll(/^ *```json\n([\s\S]*?)^ *```/gm)].map(m => JSON.parse(m[1]!));

test('every picture, scene and cover is described, and nothing that does not exist', () => {
  const [pictures = '', scenes = '', covers = ''] = read(`${SKILL}/references/pictures.md`).split(/^## /m).slice(1), names = (part: string) => [...new Set([...part.matchAll(/^\| (`[^|]*) \|/gm)].flatMap(row => [...row[1]!.matchAll(/`([\w-]+)`/g)].map(m => m[1]!)))].sort();
  expect(names(pictures)).toEqual(Object.keys(Art.book).sort()); expect(names(scenes)).toEqual(Object.keys(Art.stage).sort()); expect(names(covers)).toEqual([...Art.covers].sort());
});
test('every example can be used as it is, and every kind of activity has one', () => {
  const list = examples(`${SKILL}/references/activities.md`).map(e => Activity.parse(e)), [plain, games] = Activity.options, all: string[] = [...plain.options.map(o => o.shape.type.value), ...games.options.map(o => o.shape.template.value)];
  expect(list.map(a => ('template' in a ? a.template : a.type)).sort()).toEqual(all.sort());
  const pictures = JSON.stringify(list).matchAll(/"(?:image|rower)":"([\w-]+)"/g); for (const [, name] of pictures) expect(Object.keys(Art.book)).toContain(name);
  for (const p of examples(`${SKILL}/references/programs.md`)) expect(Program.safeParse(p).success).toBe(true);
  for (const s of examples(`${SKILL}/SKILL.md`)) expect(LessonSet.safeParse(s).success).toBe(true);
});
test('links lead to files and commands exist', () => {
  const { scripts } = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
  for (const file of FILES) {
    for (const [, link] of read(file).matchAll(/\]\((?!https?:)([^)#]+)\)/g)) expect(existsSync(join(dirname(file), link!)), `${file} -> ${link}`).toBe(true);
    for (const [, name] of read(file).matchAll(/npm(?:\.cmd)? run ([\w:-]+)/g)) expect(Object.keys(scripts), file).toContain(name);
  }
});
test('the table of contents of the spelling book is the order in which the program teaches the rhymes', () => {
  const book = read(`${SPELLING}/references/book-2.md`), { reading } = Program.parse(JSON.parse(read('library/vietnamese/pre-primary/program.json'))), rows = [...book.matchAll(/^(\d+)\. ([^:\n]+)$/gm)];
  expect(rows.map(m => Number(m[1]))).toEqual(rows.map((_, i) => i + 1)); expect(rows).toHaveLength(45); expect(rows.flatMap(m => m[2]!.split(', '))).toEqual(reading!.rhymes!.order);
  /* The words given for the hard rhymes can be read in the lesson that teaches them. */
  for (const [, names, words] of book.matchAll(/^\| ([^|`]+) \| ([^|]+) \|$/gm)) {
    const lesson = rows.find(m => m[2]!.split(', ').includes(names!.split(', ')[0]!)); if (!lesson) continue; // the head of the table
    for (const name of names!.split(', ')) expect(sortWords(reading!.rhymes!, rows.find(m => m[2]!.split(', ').includes(name))![2]!.split(', '), words!.split(', ')), name).toMatch(new RegExp(`^  ${name} \\([1-9]`, 'm'));
  }
});
test('the lessons of the spelling book stand in the order of their numbers, and every review right after the lessons that it goes over', () => {
  const book = loadLibrary().lessons.flatMap(l => (l.lesson?.setId === 'spelling-book-2' ? [l.lesson] : [])).sort((a, b) => a.order - b.order), plain = book.filter(l => !l.form);
  expect(plain.map(l => Number(/^Bài (\d+):/.exec(l.title)?.[1]))).toEqual(plain.map((_, i) => i + 1)); expect(new Set(book.map(l => l.order)).size).toBe(book.length);
  for (const l of book.filter(x => x.form === 'review')) { const before = plain.filter(x => x.order < l.order).map(x => x.id); expect(before.slice(-l.reviews!.length), l.id).toEqual(l.reviews); expect(before.length % 10 === 0 || before.length === 45, l.id).toBe(true); }
});
test('the tools that the drawing guide names are there', () => {
  const guide = read(`${SPELLING}/references/drawing.md`), pen = Object.keys(Pen), named = [...guide.matchAll(/const \{ ([^}]+) \} = Pen/g)].flatMap(m => m[1]!.split(', ')); expect(named.length).toBeGreaterThan(10);
  for (const tool of named) expect(pen, tool).toContain(tool);
  /* The file it shows can be used as it is. */
  const code = /```js\n([\s\S]*?)```/.exec(guide)![1]!.replace(/^\s*import .*$/m, ''), made: typeof Art.book = {}, own = { ...Art, stage: {} as typeof Art.stage, add: (pages: typeof Art.book) => { Object.assign(made, pages); } };
  new Function('Art', 'Pen', code)(own, Pen); const drawn = [...Object.values(made).map(([, , draw]) => draw()), ...Object.values(own.stage).map(draw => draw())];
  expect(drawn).toHaveLength(3); for (const svg of drawn) expect(svg).toMatch(/^(?!.*(undefined|NaN))<(path|circle|g) /s);
});
