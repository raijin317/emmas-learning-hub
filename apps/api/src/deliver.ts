/* Brings the lessons of library/ into a database. The library commands use it on this computer; online the server does it itself after a deploy.
   Results, assignments and parents' edits are never touched, and no lesson is ever deleted. */
import type { LessonSet, Program, Subject } from '#content';
import type { Database, Statement } from './db.ts';

export interface Recording { hash: string; mime: string; /** base64 */ bytes: string }
/** A lesson as the website stores it. json is the text that goes into the database. */
export interface PackedLesson { id: string; subject: string; program: string; setId: string; order: number; title: string; hash: string; json: string; audio: Recording[] }
export interface Parcel {
  subjects: Subject[]; programs: { subject: string; program: Program }[]; sets: LessonSet[]; lessons: PackedLesson[];
  /** Every lesson the library knows, also those with problems. Only a lesson that is not here is taken off the website. */
  known: string[];
}
export type ChangeKind = 'added' | 'updated' | 'restored' | 'withdrawn';
export interface Change { id: string; title: string; kind: ChangeKind }
export interface Stored { id: string; title: string; hash: string; version: number; status: string; updatedAt: number }

export const storedLessons = async (db: Database) => (await db.prepare('SELECT id, title, content_hash AS hash, version, status, updated_at AS updatedAt FROM lessons ORDER BY id').all<Stored>()).results;

/** Compares a parcel with what a database has. Nothing is written until the statements are run. */
export function planDelivery(db: Database, parcel: Parcel, rows: Stored[], now: number) {
  const stored = new Map(rows.map(r => [r.id, r])), known = new Set(parcel.known), changes: Change[] = [], statements: Statement[] = [];
  const write = (sql: string, ...values: Parameters<Statement['bind']>) => { statements.push(db.prepare(sql).bind(...values)); };
  let same = 0;

  for (const s of parcel.subjects) write('INSERT INTO subjects (id, config_json, sort_order) VALUES (?1, ?2, ?3) ON CONFLICT (id) DO UPDATE SET config_json = ?2, sort_order = ?3 WHERE config_json <> ?2', s.id, JSON.stringify(s), s.order);
  for (const { subject, program: p } of parcel.programs) write('INSERT INTO programs (subject_id, id, config_json, sort_order) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (subject_id, id) DO UPDATE SET config_json = ?3, sort_order = ?4 WHERE config_json <> ?3', subject, p.id, JSON.stringify(p), p.order);
  for (const s of parcel.sets) write('INSERT INTO lesson_sets (id, name, created_at, source_json) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (id) DO UPDATE SET name = ?2, created_at = ?3, source_json = ?4 WHERE name <> ?2 OR created_at <> ?3 OR source_json <> ?4', s.id, s.name, s.createdAt, JSON.stringify(s.source));

  for (const l of parcel.lessons) {
    const old = stored.get(l.id);
    if (old?.hash === l.hash && old.status === 'published') { same++; continue; }
    for (const a of l.audio) write('INSERT INTO assets (hash, mime, bytes) VALUES (?1, ?2, ?3) ON CONFLICT (hash) DO NOTHING', a.hash, a.mime, Uint8Array.from(atob(a.bytes), c => c.charCodeAt(0)).buffer);
    write(`INSERT INTO lessons (id, subject_id, program_id, set_id, sort_order, title, version, content_hash, content_json, status, first_published_at, updated_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, 'published', ?10, ?10)
      ON CONFLICT (id) DO UPDATE SET subject_id = ?2, program_id = ?3, set_id = ?4, sort_order = ?5, title = ?6, version = ?7, content_hash = ?8, content_json = ?9, status = 'published', updated_at = ?10`,
    l.id, l.subject, l.program, l.setId, l.order, l.title, !old ? 1 : old.hash === l.hash ? old.version : old.version + 1, l.hash, l.json, now);
    changes.push({ id: l.id, title: l.title, kind: !old ? 'added' : old.status === 'withdrawn' ? 'restored' : 'updated' });
  }
  for (const old of rows) if (!known.has(old.id) && old.status === 'published') {
    write(`UPDATE lessons SET status = 'withdrawn', updated_at = ?2 WHERE id = ?1`, old.id, now);
    changes.push({ id: old.id, title: old.title, kind: 'withdrawn' });
  }
  return { changes, same, statements };
}

/* ---------- a parcel as text, to travel with a deploy ---------- */
/* The first line is small and read every time the server starts. Each lesson has a line of its own that stays text, so a big library costs no time. JSON never holds a line break. */
export interface Migration { name: string; statements: string[] }
type Head = Omit<Parcel, 'lessons'> & { packedAt: number; migrations: Migration[]; lessons: Omit<PackedLesson, 'json'>[] };
export const wrap = ({ lessons, ...rest }: Parcel, packedAt: number, migrations: Migration[] = []) => [JSON.stringify({ ...rest, packedAt, migrations, lessons: lessons.map(l => ({ ...l, json: undefined })) }), ...lessons.map(l => l.json)].join('\n');

/** Makes the tables that are still missing, and keeps the same list as "wrangler d1 migrations apply", so either of them can go first. */
export async function migrate(db: Database, text: string): Promise<void> {
  const { migrations } = JSON.parse(text.slice(0, text.indexOf('\n'))) as Head;
  await db.prepare('CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)').run();
  const done = new Set((await db.prepare('SELECT name FROM d1_migrations').all<{ name: string }>()).results.map(r => r.name));
  for (const m of migrations) if (!done.has(m.name)) await db.batch([...m.statements.map(s => db.prepare(s)), db.prepare('INSERT INTO d1_migrations (name) VALUES (?1)').bind(m.name)]);
}

/** Puts the lessons of this deploy on the website. A database that already had a newer deploy is left alone, because the old server keeps running for a moment. */
export async function deliver(db: Database, text: string): Promise<Change[]> {
  const [first, ...lines] = text.split('\n'), { packedAt, lessons, ...rest } = JSON.parse(first!) as Head, rows = await storedLessons(db);
  if (rows.some(r => r.updatedAt > packedAt)) return [];
  const { changes, statements } = planDelivery(db, { ...rest, lessons: lessons.map((l, i) => ({ ...l, json: lines[i]! })) }, rows, packedAt);
  await db.batch(statements); // one transaction: all of it or none of it
  return changes;
}
