/* The changes a family has made to lessons. The lesson itself is never written here. */
import { applyPatch, checkEdited, conflictsOf, fieldsOf, hidesAll, isEmpty, keepPatch, LONGEST, makePatch, type Lesson, type Patch } from '#content';
import { z } from 'zod';
import type { Database } from './db.ts';

/** The lesson as one family sees it. patch comes from lesson_edits, null when nothing was changed. */
export function asSeen(json: string, patch: string | null): Lesson {
  const lesson = JSON.parse(json) as Lesson;
  return patch ? applyPatch(lesson, JSON.parse(patch) as Patch) : lesson;
}

interface Row { json: string; version: number; english: string; patch: string | null; base: number | null; at: number | null }
const find = (db: Database, familyId: string, id: string) => db.prepare(`SELECT l.content_json AS json, l.version, (SELECT s.config_json ->> '$.uiLanguage' FROM subjects s WHERE s.id = l.subject_id) AS english, e.patch_json AS patch, e.base_version AS base, e.updated_at AS at
  FROM lessons l LEFT JOIN lesson_edits e ON e.lesson_id = l.id AND e.family_id = ?1 WHERE l.id = ?2 AND l.status = 'published'`).bind(familyId, id).first<Row>();

/** Everything the edit page and the preview need. update: the original was improved after the family changed it, and the parent has not chosen yet. */
export async function lessonForParent(db: Database, familyId: string, id: string) {
  const row = await find(db, familyId, id);
  if (!row) return null;
  const original = JSON.parse(row.json) as Lesson, patch = row.patch ? JSON.parse(row.patch) as Patch : null;
  return { lesson: patch ? applyPatch(original, patch) : original, original, version: row.version, edit: patch && { changes: patch.changes, hidden: patch.hidden, at: row.at, update: row.version > row.base!, conflicts: conflictsOf(original, patch) } };
}

export const Edit = z.object({ version: z.number().int().min(1), changes: z.record(z.string().max(300), z.union([z.string().max(LONGEST, `Mỗi ô tối đa ${LONGEST} chữ`), z.number('Chưa có số').int('Số phải là số nguyên').min(0).max(1000)])), hidden: z.array(z.string().max(200)).max(200) });
/** where: the first field the message is about. */
export interface Trouble { where: string | null; message: string }
type Saved = { ok: true; edited: boolean } | { ok: false; error: 'not-found' | 'lesson-changed' } | { ok: false; error: 'bad-edit'; issues: Trouble[] };

const store = (db: Database, familyId: string, id: string, version: number, patch: Patch) => (isEmpty(patch) ? db.prepare('DELETE FROM lesson_edits WHERE family_id = ?1 AND lesson_id = ?2').bind(familyId, id)
  : db.prepare(`INSERT INTO lesson_edits (family_id, lesson_id, base_version, patch_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (family_id, lesson_id) DO UPDATE SET base_version = ?3, patch_json = ?4, updated_at = ?5`).bind(familyId, id, version, JSON.stringify(patch), Date.now())).run();

export async function saveEdit(db: Database, familyId: string, id: string, input: z.output<typeof Edit>): Promise<Saved> {
  const row = await find(db, familyId, id);
  if (!row) return { ok: false, error: 'not-found' };
  if (row.version !== input.version) return { ok: false, error: 'lesson-changed' };
  const original = JSON.parse(row.json) as Lesson, fields = new Map(fieldsOf(original).map(f => [f.key, f])), issues: Trouble[] = [];
  for (const [key, value] of Object.entries(input.changes)) {
    const f = fields.get(key);
    if (!f || typeof value !== (f.kind === 'number' ? 'number' : 'string') || (f.kind === 'pick' && !f.options!.some(o => o.value === value))) issues.push({ where: f ? key : null, message: 'Chỗ sửa này không hợp lệ' });
    else if (typeof value === 'number' && (value < f.min! || value > f.max!)) issues.push({ where: key, message: `Số phải từ ${f.min} đến ${f.max}` });
  }
  if (hidesAll(original, input.hidden)) issues.push({ where: null, message: 'Cần giữ lại ít nhất một hoạt động' });
  if (issues.length) return { ok: false, error: 'bad-edit', issues };
  /* Hidden questions are checked too: they can come back with one tap. */
  const patch = makePatch(original, input.changes, input.hidden), problems = checkEdited(applyPatch(original, { ...patch, hidden: [] }), row.english === 'en');
  if (problems.length) return { ok: false, error: 'bad-edit', issues: problems.map(p => ({ where: fieldAt(original, p.where), message: p.message })) };
  await store(db, familyId, id, row.version, patch);
  return { ok: true, edited: !isEmpty(patch) };
}
/** The field a message of the checker is about: the field itself, or the first one of the same question. */
function fieldAt(original: Lesson, where: string): string | null {
  const fields = fieldsOf(original).map(f => ({ key: f.key, at: f.at.join('.') })), parts = where.split('.');
  for (let n = parts.length; n > 0; n--) { const start = parts.slice(0, n).join('.'), hit = fields.find(f => f.at === start || f.at.startsWith(`${start}.`)); if (hit) return hit.key; }
  return null;
}

/** The parent keeps the own version although the original was improved. dropped: how many changes had no place any more. */
export async function keepEdit(db: Database, familyId: string, id: string, version: number): Promise<{ ok: true; dropped: number } | { ok: false; error: 'not-found' | 'lesson-changed' }> {
  const row = await find(db, familyId, id);
  if (!row?.patch) return { ok: false, error: 'not-found' };
  if (row.version !== version) return { ok: false, error: 'lesson-changed' };
  const { patch, dropped } = keepPatch(JSON.parse(row.json) as Lesson, JSON.parse(row.patch) as Patch, lesson => !checkEdited(lesson, row.english === 'en').length);
  await store(db, familyId, id, row.version, patch);
  return { ok: true, dropped: dropped.length };
}
export const restore = (db: Database, familyId: string, id: string) => db.prepare('DELETE FROM lesson_edits WHERE family_id = ?1 AND lesson_id = ?2').bind(familyId, id).run();
