/* From the files of library/ to the database: packs the lessons that pass and compares them with what the website has. */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { Database, Statement } from '../../apps/api/src/db.ts';
import { planDelivery, storedLessons, type Change, type Migration, type PackedLesson, type Parcel, type Recording } from '../../apps/api/src/deliver.ts';
import type { Library, LoadedLesson } from './load.ts';

export type { ChangeKind } from '../../apps/api/src/deliver.ts';
export interface Plan { changes: Change[]; same: number; /** Lessons with problems whose last good version stays on the website. */ kept: string[]; statements: Statement[] }

const MIME: Record<string, string> = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav' };
const sha = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');
const passed = (l: LoadedLesson) => l.lesson !== null && !l.issues.length;

/** The lesson as the website stores it: without its status, and with every recording named by its hash. */
function pack({ lesson, folder }: LoadedLesson): PackedLesson {
  const audio = new Map<string, Recording>(), { id, subject, program, setId, order, title } = lesson!;
  const json = JSON.stringify({ ...lesson, status: undefined }, (key, value: unknown) => {
    if (key !== 'audio' || typeof value !== 'string') return value;
    const bytes = readFileSync(join(folder, 'audio', value)), hash = sha(bytes);
    audio.set(hash, { hash, mime: MIME[extname(value)]!, bytes: bytes.toString('base64') });
    return hash;
  });
  return { id, subject, program, setId, order, title, hash: sha(json), json, audio: [...audio.values()] };
}
const MIGRATIONS = 'apps/api/migrations';
/** The tables of the website, one statement at a time. */
export const readMigrations = (): Migration[] => readdirSync(MIGRATIONS).filter(f => f.endsWith('.sql')).sort().map(name => ({
  name, statements: readFileSync(join(MIGRATIONS, name), 'utf8').replace(/^\s*--.*$/gm, '').split(/;\s*$/m).map(s => s.trim()).filter(Boolean),
}));
/** Everything that may go to the website. */
export const parcelOf = (library: Library): Parcel => ({
  subjects: library.subjects, programs: library.programs, sets: library.sets, lessons: library.lessons.filter(passed).map(pack),
  known: [...new Set(library.lessons.flatMap(l => [l.id, l.ownId]))].filter(id => id !== null),
});

/** Compares the library with a database. Nothing is written until the statements are run.
    A library without any lesson takes them all off the website, so that has to be asked for with "empty", unless there is nothing to take off. */
export async function planSync(db: Database, library: Library, now = Date.now(), { empty = false } = {}): Promise<Plan> {
  const parcel = parcelOf(library), rows = await storedLessons(db), published = new Set(rows.filter(r => r.status === 'published').map(r => r.id));
  if (!parcel.lessons.length) {
    const none = !library.lessons.length && library.subjects.length > 0;
    if (!none || (!empty && published.size)) throw new Error(`Không có bài nào đạt nên không đồng bộ, để không gỡ nhầm bài đang có.${none ? ' Muốn gỡ hết bài khỏi website: npm run library:sync -- --empty' : ''}`);
  }
  const good = new Set(parcel.lessons.map(l => l.id)), troubled = new Set(library.lessons.filter(l => l.issues.length).flatMap(l => [l.id, l.ownId]));
  return { ...planDelivery(db, parcel, rows, now), kept: [...troubled].filter(id => id !== null && published.has(id) && !good.has(id)) as string[] };
}

/** Writes a plan in one transaction: either all of it is on the website or none of it. */
export const applySync = (db: Database, plan: Plan) => db.batch(plan.statements);
