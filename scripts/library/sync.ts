/* Brings the lessons of the library into a database. Results, assignments and parents' edits are never touched, and no lesson is ever deleted. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { Database, Statement } from '../../apps/api/src/db.ts';
import type { Library, LoadedLesson } from './load.ts';

export type ChangeKind = 'added' | 'updated' | 'restored' | 'withdrawn';
export interface Change { id: string; title: string; kind: ChangeKind }
export interface Plan { changes: Change[]; same: number; /** Lessons with problems whose last good version stays on the website. */ kept: string[]; statements: Statement[] }

const MIME: Record<string, string> = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const sha = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

/** The lesson as the website stores it: without its status, and with every recording named by its hash. */
function pack({ lesson, folder }: LoadedLesson) {
  const audio = new Map<string, { hash: string; mime: string; bytes: Buffer }>();
  const json = JSON.stringify({ ...lesson, status: undefined }, (key, value: unknown) => {
    if (key !== 'audio' || typeof value !== 'string') return value;
    const bytes = readFileSync(join(folder, 'audio', value)), hash = sha(bytes);
    audio.set(hash, { hash, mime: MIME[extname(value)]!, bytes });
    return hash;
  });
  return { json, hash: sha(json), audio: [...audio.values()] };
}

/** Compares the library with a database. Nothing is written until the statements are run.
    A library without any lesson takes them all off the website, so that has to be asked for with "empty", unless there is nothing to take off. */
export async function planSync(db: Database, library: Library, now = Date.now(), { empty = false } = {}): Promise<Plan> {
  const good = library.lessons.filter(l => l.lesson && !l.issues.length);
  const { results } = await db.prepare('SELECT id, title, content_hash AS hash, version, status FROM lessons ORDER BY id').all<{ id: string; title: string; hash: string; version: number; status: string }>();
  if (!good.length) {
    const none = !library.lessons.length && library.subjects.length > 0;
    if (!none || (!empty && results.some(r => r.status === 'published'))) throw new Error(`Không có bài nào đạt nên không đồng bộ, để không gỡ nhầm bài đang có.${none ? ' Muốn gỡ hết bài khỏi website: npm run library:sync -- --empty' : ''}`);
  }
  const stored = new Map(results.map(r => [r.id, r])), inLibrary = new Set(library.lessons.flatMap(l => [l.id, l.ownId]));
  const plan: Plan = { changes: [], same: 0, kept: [...new Set(library.lessons.filter(l => l.issues.length).flatMap(l => [l.id, l.ownId]))].filter((id): id is string => id !== null && stored.get(id)?.status === 'published' && !good.some(g => g.id === id)), statements: [] };
  const write = (sql: string, ...values: Parameters<Statement['bind']>) => { plan.statements.push(db.prepare(sql).bind(...values)); };

  for (const s of library.subjects) write('INSERT INTO subjects (id, config_json, sort_order) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET config_json = ?2, sort_order = ?3', s.id, JSON.stringify(s), s.order);
  for (const { subject, program: p } of library.programs) write('INSERT INTO programs (subject_id, id, config_json, sort_order) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (subject_id, id) DO UPDATE SET config_json = ?3, sort_order = ?4', subject, p.id, JSON.stringify(p), p.order);
  for (const s of library.sets) write('INSERT INTO lesson_sets (id, name, created_at, source_json) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (id) DO UPDATE SET name = ?2, created_at = ?3, source_json = ?4', s.id, s.name, s.createdAt, JSON.stringify(s.source));

  for (const entry of good) {
    const lesson = entry.lesson!, { json, hash, audio } = pack(entry), old = stored.get(lesson.id);
    if (old?.hash === hash && old.status === 'published') { plan.same++; continue; }
    for (const a of audio) write('INSERT INTO assets (hash, mime, bytes) VALUES (?1, ?2, ?3) ON CONFLICT (hash) DO NOTHING', a.hash, a.mime, new Uint8Array(a.bytes).buffer);
    write(`INSERT INTO lessons (id, subject_id, program_id, set_id, sort_order, title, version, content_hash, content_json, status, first_published_at, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'published', ?10, ?10)
      ON CONFLICT (id) DO UPDATE SET subject_id = ?2, program_id = ?3, set_id = ?4, sort_order = ?5, title = ?6, version = ?7, content_hash = ?8, content_json = ?9, status = 'published', updated_at = ?10`,
    lesson.id, lesson.subject, lesson.program, lesson.setId, lesson.order, lesson.title, !old ? 1 : old.hash === hash ? old.version : old.version + 1, hash, json, now);
    plan.changes.push({ id: lesson.id, title: lesson.title, kind: !old ? 'added' : old.status === 'withdrawn' ? 'restored' : 'updated' });
  }
  for (const old of results) if (!inLibrary.has(old.id) && old.status === 'published') {
    write(`UPDATE lessons SET status = 'withdrawn', updated_at = ?2 WHERE id = ?1`, old.id, now);
    plan.changes.push({ id: old.id, title: old.title, kind: 'withdrawn' });
  }
  return plan;
}

/** Writes a plan in one transaction: either all of it is on the website or none of it. */
export const applySync = (db: Database, plan: Plan) => db.batch(plan.statements);
