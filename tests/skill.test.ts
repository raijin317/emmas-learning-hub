/* The create-lesson skill must describe the lessons, pictures and commands as they really are. */
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, test } from 'vitest';
import { Activity, LessonSet, Program } from '#content';
import { Art } from '#art';

const SKILL = '.claude/skills/create-lesson', FILES = [`${SKILL}/SKILL.md`, ...['activities', 'pictures', 'programs'].map(n => `${SKILL}/references/${n}.md`), '.claude/rules/content.md'];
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
