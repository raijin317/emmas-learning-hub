/* What the library commands print, and the status line they write in each lesson file. */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { exercisesOf } from '#content';
import type { Database } from '../../apps/api/src/db.ts';
import { loadLibrary, type Library } from './load.ts';
import { applySync, planSync, type ChangeKind } from './sync.ts';

export const isClean = (library: Library) => !library.problems.length && library.lessons.every(l => !l.issues.length);

export function printChecks(library: Library, { words = false } = {}): void {
  for (const p of library.problems) { console.log(`\n✗ ${p.file}`); for (const i of p.issues) console.log(`    ${i.where}: ${i.message}`); }
  for (const l of library.lessons) {
    console.log(l.issues.length ? `\n✗ ${l.id} (${l.folder})` : `✓ ${l.id}  ${l.lesson!.title}`);
    for (const i of l.issues) console.log(`    ${i.where}: ${i.message}`);
    const kinds = l.lesson ? exercisesOf(l.lesson) : [];
    if (l.lesson && kinds.length < 4) console.log(`    Nhắc: bài chỉ có ${kinds.length} loại bài tập (${kinds.join(', ')}), nên có 4–5 loại`);
    if (words && l.words.length) for (const from of new Set(l.words.map(w => w.from))) console.log(`    ${from}: ${l.words.filter(w => w.from === from).map(w => w.syllable).join(', ')}`);
  }
  const bad = library.lessons.filter(l => l.issues.length).length;
  console.log(`\nĐạt ${library.lessons.length - bad} bài, chưa đạt ${bad} bài.`);
}

/** Lessons that pass become "published", the others go back to "draft". Only that one word in the file changes. */
export function writeStatus(library: Library): void {
  for (const l of library.lessons) {
    const file = join(l.folder, 'lesson.json'), wanted = l.issues.length ? 'draft' : 'published';
    let text: string;
    try { text = readFileSync(file, 'utf8'); } catch { continue; } // the missing file is already reported
    const changed = text.replace(/("status"\s*:\s*)"(?:draft|published)"/, `$1"${wanted}"`);
    if (changed !== text) writeFileSync(file, changed);
  }
}

const KINDS: Record<ChangeKind, string> = { added: 'Thêm', updated: 'Sửa', restored: 'Đưa trở lại', withdrawn: 'Gỡ khỏi website, giữ kết quả học' };
/** Checks the library, then brings it into the database on this computer. */
export async function syncLocal(db: Database, root?: string, options?: { empty: boolean }): Promise<Library> {
  const library = loadLibrary(root);
  printChecks(library);
  writeStatus(library);
  const plan = await planSync(db, library, undefined, options);
  await applySync(db, plan);
  for (const c of plan.changes) console.log(`  ${KINDS[c.kind]}: ${c.id}  ${c.title}`);
  for (const id of plan.kept) console.log(`  Giữ bản cũ vì bản mới chưa đạt: ${id}`);
  console.log(`Database trên máy: ${plan.changes.length} bài thay đổi, ${plan.same} bài giữ nguyên.`);
  return library;
}
