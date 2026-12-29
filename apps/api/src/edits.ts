/* The changes a family has made to lessons. The lesson itself is never written here. */
import { applyPatch, checkEdited, conflictsOf, fieldsOf, hidesAll, isEmpty, keepPatch, makePatch, type Lesson, type Patch } from '#content';
import { z } from 'zod';
import type { Database } from './db.ts';

/** The lesson as one family sees it. patch comes from lesson_edits, null when nothing was changed. */
export function asSeen(json: string, patch: string | null): Lesson {
  const lesson = JSON.parse(json) as Lesson;
  return patch ? applyPatch(lesson, JSON.parse(patch) as Patch) : lesson;
}

/** Which lessons (l) a family (?1) has in its library. */
export const ON_SHELF = `l.status = 'published' AND NOT EXISTS (SELECT 1 FROM removed_lessons r WHERE r.family_id = ?1 AND r.lesson_id = l.id)`;
interface Row { json: string; version: number; english: string; patch: string | null; base: number | null; at: number | null }
const find = (db: Database, familyId: string, id: string) => db.prepare(`SELECT l.content_json AS json, l.version, (SELECT s.config_json ->> '$.uiLanguage' FROM subjects s WHERE s.id = l.subject_id) AS english, e.patch_json AS patch, e.base_version AS base, e.updated_at AS at
  FROM lessons l LEFT JOIN lesson_edits e ON e.lesson_id = l.id AND e.family_id = ?1 WHERE l.id = ?2 AND ${ON_SHELF}`).bind(familyId, id).first<Row>();

/** Everything the edit page and the preview need. update: the original was improved after the family changed it, and the parent has not chosen yet. */
export async function lessonForParent(db: Database, familyId: string, id: string) {
  const row = await find(db, familyId, id);
  if (!row) return null;
  const original = JSON.parse(row.json) as Lesson, patch = row.patch ? JSON.parse(row.patch) as Patch : null;
  return { lesson: patch ? applyPatch(original, patch) : original, original, version: row.version, edit: patch && { changes: patch.changes, hidden: patch.hidden, at: row.at, update: row.version > row.base!, conflicts: conflictsOf(original, patch) } };
}

/* What is wrong with one field is told by saveEdit, together with its place. */
export const Edit = z.object({ version: z.number().int().min(1), /** The edit the parent had in front of them, null when there was none. */ seen: z.number().int().nullable(), changes: z.record(z.string().max(300), z.union([z.string(), z.number()])), hidden: z.array(z.string().max(200)).max(200) });
/** where: the first field the message is about. */
export interface Trouble { where: string | null; message: string }
type Saved = { ok: true; edited: boolean } | { ok: false; error: 'not-found' | 'lesson-changed' | 'edited-elsewhere' } | { ok: false; error: 'bad-edit'; issues: Trouble[] };

/** Writes only when the edit is still the one of the time seen, so two devices never overwrite each other. Returns false when it is not. */
async function store(db: Database, familyId: string, id: string, version: number, patch: Patch, seen: number | null): Promise<boolean> {
  if (isEmpty(patch)) return seen === null || (await db.prepare('DELETE FROM lesson_edits WHERE family_id = ?1 AND lesson_id = ?2 AND updated_at = ?3').bind(familyId, id, seen).run()).meta.changes > 0;
  const json = JSON.stringify(patch), at = Math.max(Date.now(), (seen ?? 0) + 1);
  const r = seen === null ? db.prepare('INSERT INTO lesson_edits (family_id, lesson_id, base_version, patch_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT DO NOTHING').bind(familyId, id, version, json, at)
    : db.prepare('UPDATE lesson_edits SET base_version = ?3, patch_json = ?4, updated_at = ?5 WHERE family_id = ?1 AND lesson_id = ?2 AND updated_at = ?6').bind(familyId, id, version, json, at, seen);
  return (await r.run()).meta.changes > 0;
}

export async function saveEdit(db: Database, familyId: string, id: string, input: z.output<typeof Edit>): Promise<Saved> {
  const row = await find(db, familyId, id);
  if (!row) return { ok: false, error: 'not-found' };
  if (row.version !== input.version) return { ok: false, error: 'lesson-changed' };
  if (row.at !== input.seen) return { ok: false, error: 'edited-elsewhere' };
  const original = JSON.parse(row.json) as Lesson, fields = new Map(fieldsOf(original).map(f => [f.key, f])), issues: Trouble[] = [];
  for (const [key, value] of Object.entries(input.changes)) {
    const f = fields.get(key);
    if (!f || typeof value !== (f.kind === 'number' ? 'number' : 'string') || (f.kind === 'pick' && !f.options!.some(o => o.value === value))) issues.push({ where: f ? key : null, message: 'Chỗ sửa này không hợp lệ' });
    else if (typeof value === 'number') { if (!Number.isInteger(value)) issues.push({ where: key, message: 'Số phải là số nguyên' }); else if (value < f.min! || value > f.max!) issues.push({ where: key, message: `Số phải từ ${f.min} đến ${f.max}` }); }
    else if (!value.trim() && !f.optional) issues.push({ where: key, message: 'Chưa có nội dung' });
    else if (f.max && value.trim().length > f.max) issues.push({ where: key, message: `Dài quá, tối đa ${f.max} ký tự` });
  }
  if (hidesAll(original, input.hidden)) issues.push({ where: null, message: 'Cần giữ lại ít nhất một hoạt động' });
  if (issues.length) return { ok: false, error: 'bad-edit', issues };
  /* Hidden questions are checked too: they can come back with one tap. */
  const patch = makePatch(original, input.changes, input.hidden), problems = checkEdited(applyPatch(original, { ...patch, hidden: [] }, new Set()), row.english === 'en');
  if (problems.length) return { ok: false, error: 'bad-edit', issues: problems.map(p => ({ where: fieldAt(original, p.where), message: p.message })) };
  return await store(db, familyId, id, row.version, patch, input.seen) ? { ok: true, edited: !isEmpty(patch) } : { ok: false, error: 'edited-elsewhere' };
}
/** The field a message of the checker is about: the field itself, or the first one of the same question. */
function fieldAt(original: Lesson, where: string): string | null {
  const fields = fieldsOf(original).map(f => ({ key: f.key, at: f.at.join('.') })), parts = where.split('.');
  for (let n = parts.length; n > 0; n--) { const start = parts.slice(0, n).join('.'), hit = fields.find(f => f.at === start || f.at.startsWith(`${start}.`)); if (hit) return hit.key; }
  return null;
}

/** The parent keeps the own version although the original was improved. dropped: how many changes had no place any more. */
export async function keepEdit(db: Database, familyId: string, id: string, version: number): Promise<{ ok: true; dropped: number } | { ok: false; error: 'not-found' | 'lesson-changed' | 'edited-elsewhere' }> {
  const row = await find(db, familyId, id);
  if (!row?.patch) return { ok: false, error: 'not-found' };
  if (row.version !== version) return { ok: false, error: 'lesson-changed' };
  const { patch, dropped } = keepPatch(JSON.parse(row.json) as Lesson, JSON.parse(row.patch) as Patch, lesson => !checkEdited(lesson, row.english === 'en').length);
  return await store(db, familyId, id, row.version, patch, row.at) ? { ok: true, dropped: dropped.length } : { ok: false, error: 'edited-elsewhere' };
}
export const restore = (db: Database, familyId: string, id: string) => db.prepare('DELETE FROM lesson_edits WHERE family_id = ?1 AND lesson_id = ?2').bind(familyId, id).run();
