/* What a child sees and does: lessons, progress and answers. Every query starts from the signed-in student and family. */
import { z } from 'zod';
import type { Lesson } from '../../../packages/content/src/schema.ts';
import { scoredItems } from '../../../packages/content/src/items.ts';
import { voicesOf, type VoiceRow } from './app.ts';
import type { Who } from './auth.ts';
import { asSeen } from './edits.ts';
import type { Database } from './db.ts';

/* The badge is named on the last stop of a lesson. */
const BADGE = `json_extract(l.content_json, '$.stops[#-1].activities[0].badge')`;
const COVER = `json_extract(l.content_json, '$.cover')`;
const ME = 's.id = ?1 AND s.family_id = ?2';
/* What the family of the child has changed in a lesson. */
const EDIT = 'LEFT JOIN lesson_edits e ON e.lesson_id = l.id AND e.family_id = s.family_id';

export async function studentHome(db: Database, who: Who) {
  const all = async <T>(sql: string) => (await db.prepare(sql).bind(who.id, who.familyId).all<T>()).results;
  const [listed, open, badges, voices, subjects, programs] = await Promise.all([
    all<{ id: string; title: string; stops: number; form: string | null; patch: string | null; json: string | null }>(`SELECT l.id, l.subject_id AS subject, l.program_id AS program, l.title, ${COVER} AS cover, ${BADGE} AS badge, json_array_length(l.content_json, '$.stops') AS stops, l.content_json ->> '$.form' AS form,
      e.patch_json AS patch, CASE WHEN e.patch_json IS NOT NULL THEN l.content_json END AS json FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id ${EDIT} WHERE ${ME} AND l.status = 'published' ORDER BY l.subject_id, l.program_id, l.sort_order`),
    /* The newest unfinished round of each lesson, unless the lesson was finished after it began. */
    all<{ id: string; done: string }>(`SELECT o.lesson_id AS id, o.state_json -> '$.done' AS done, max(o.started_at) AS newest FROM students s JOIN study_sessions o ON o.student_id = s.id
      WHERE ${ME} AND o.completed_at IS NULL AND NOT EXISTS (SELECT 1 FROM study_sessions c WHERE c.student_id = o.student_id AND c.lesson_id = o.lesson_id AND c.completed_at IS NOT NULL AND c.started_at >= o.started_at) GROUP BY o.lesson_id ORDER BY newest`),
    all<object>(`SELECT l.id, ${BADGE} AS name, ${COVER} AS cover, l.subject_id AS subject FROM students s JOIN badges b ON b.student_id = s.id JOIN lessons l ON l.id = b.badge_id WHERE ${ME} ORDER BY b.earned_at, b.badge_id`),
    all<VoiceRow>(`SELECT v.student_id AS student, v.lang, v.platform, v.voice_name AS voice, v.rate FROM students s JOIN voice_settings v ON v.student_id = s.id WHERE ${ME}`),
    db.prepare('SELECT config_json AS json FROM subjects ORDER BY sort_order').all<{ json: string }>().then(r => r.results),
    db.prepare('SELECT subject_id AS subject, config_json AS json FROM programs ORDER BY sort_order').all<{ subject: string; json: string }>().then(r => r.results),
  ]);
  /* A parent may have changed the title or hidden a stop. Stops the child has done before they were hidden are not counted. */
  const road: Record<string, string[]> = {};
  const lessons = listed.map(({ patch, json, form, ...rest }) => { const l = form ? { ...rest, form } : rest; if (!json) return l; const { title, stops } = asSeen(json, patch); road[l.id] = stops.map(s => s.id); return { ...l, title, stops: stops.length }; });
  const count = (id: string, done: string[]) => (road[id] ? done.filter(s => road[id]!.includes(s)) : done).length;
  return {
    child: who.id, voice: voicesOf(voices),
    subjects: subjects.map(s => { const { id, names, uiLanguage, speechLanguage, color, icon, decor } = JSON.parse(s.json); return { id, names, uiLanguage, speechLanguage, color, icon, decor }; }),
    programs: programs.map(p => { const { id, names } = JSON.parse(p.json); return { subject: p.subject, id, names }; }),
    lessons, badges, open: Object.fromEntries(open.map(o => [o.id, count(o.id, JSON.parse(o.done))])),
  };
}

/** Sitting -> hour since 1970 -> seconds. A sitting is one opening of the lesson on one device: sending it again changes nothing, and two devices are added up. */
type Spent = Record<string, Record<string, number>>;
const HOUR = 60 * 60_000, SITTINGS = 60, BEFORE = 'before';
const sum = (spent: Spent) => Object.values(spent).flatMap(hours => Object.values(hours)).reduce((a, b) => a + b, 0);
interface State { stop: string | null; done: string[]; tries: Record<string, number>; spent?: Spent; /** Ids of rounds that were begun elsewhere and went on in this one. */ also?: string[] }
/** Marks of hidden stops stay in the database, but the child's page only hears of the stops it shows. */
const visible = (lesson: Lesson, done: readonly string[]) => lesson.stops.map(s => s.id).filter(s => done.includes(s));
export async function openLesson(db: Database, who: Who, lessonId: string) {
  const lesson = await db.prepare(`SELECT l.content_json AS json, l.version, e.patch_json AS patch FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id ${EDIT}
    WHERE ${ME} AND l.id = ?3 AND l.status = 'published'`).bind(who.id, who.familyId, lessonId).first<{ json: string; version: number; patch: string | null }>();
  if (!lesson) return null;
  const round = await db.prepare(`SELECT o.id, o.state_json AS state, o.active_seconds AS seconds, o.started_at AS startedAt, o.completed_at AS completedAt FROM students s JOIN study_sessions o ON o.student_id = s.id
    WHERE ${ME} AND o.lesson_id = ?3 ORDER BY o.started_at DESC, o.completed_at IS NULL LIMIT 1`).bind(who.id, who.familyId, lessonId).first<{ id: string; state: string; seconds: number; startedAt: number; completedAt: number | null }>();
  const answers = round && !round.completedAt ? (await db.prepare('SELECT item_id AS item, retries, answered_at AS at FROM answers WHERE session_id = ?1 ORDER BY answered_at').bind(round.id).all<object>()).results : [];
  /* Questions the child put right alone in a finished round; the last stop shows it again. */
  const fixed = round?.completedAt ? (await db.prepare('SELECT count(*) AS n FROM answers WHERE session_id = ?1 AND retries > 0').bind(round.id).first<{ n: number }>())!.n : 0;
  const { stop, done, tries }: State = round ? JSON.parse(round.state) : { stop: null, done: [], tries: {} }, seen = asSeen(lesson.json, lesson.patch);
  return {
    child: who.id, lesson: seen, version: lesson.version, finished: !!round?.completedAt, fixed,
    round: round && !round.completedAt ? { id: round.id, lesson: lessonId, startedAt: round.startedAt, at: round.startedAt, seconds: round.seconds, spent: {}, stop, done: visible(seen, done), tries, answers, finished: false } : null,
  };
}

const Key = z.string().min(1).max(80), Count = z.number().int().min(0).max(999), Time = z.number().int().min(0);
/* child: whose round the browser thinks it is. It is only compared with the signed-in student, because brothers and sisters share a tablet.
   sentAt: what the clock of the tablet says now. finished: the child reached the end of the lesson it was given. */
export const Round = z.object({
  child: Key, lesson: Key, sentAt: Time, finished: z.boolean(), startedAt: Time, at: Time, seconds: z.number().int().min(0).max(100_000), stop: Key.nullable(),
  done: z.array(Key).max(30), tries: z.record(Key, Count).refine(t => Object.keys(t).length <= 200), answers: z.array(z.object({ item: Key, retries: Count, at: Time })).max(200),
  spent: z.record(z.string().regex(/^[a-z0-9]{8}$/), z.record(z.string().regex(/^\d{1,7}$/), z.number().int().min(0).max(100_000)).refine(h => Object.keys(h).length <= 200)).refine(s => Object.keys(s).length <= 200).optional(),
});
export const RoundId = z.uuid();
const MONTH = 30 * 24 * 60 * 60_000;

/** Saves one round of a lesson. The browser always sends the whole round, so sending it again after a lost connection changes nothing.
    What an answer is about comes from the lesson, never from the browser. Returns null when this child may not write here, otherwise the round that now holds the work.
    A child has one open round of a lesson at a time. The page may have been open on a second device since before the first one began; what is done there goes on in the open round and never hides it. */
export async function saveRound(db: Database, who: Who, sent: string, input: z.output<typeof Round>, now = Date.now()): Promise<{ id: string; done: string[] } | null> {
  const found = await db.prepare(`SELECT l.content_json AS json, l.version, e.patch_json AS patch, o.student_id AS owner, o.lesson_id AS lesson, o.state_json AS state, o.started_at AS startedAt, o.completed_at AS completedAt, o.active_seconds AS seconds
    FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id ${EDIT} LEFT JOIN study_sessions o ON o.id = ?4 WHERE ${ME} AND l.id = ?3`)
    .bind(who.id, who.familyId, input.lesson, sent).first<{ json: string; version: number; patch: string | null; owner: string | null; lesson: string | null; state: string | null; startedAt: number | null; completedAt: number | null; seconds: number | null }>();
  if (!found || (found.owner && (found.owner !== who.id || found.lesson !== input.lesson))) return null;
  const original = JSON.parse(found.json) as Lesson, lesson = asSeen(found.json, found.patch), items = new Map(scoredItems(original).map(i => [i.id, i])); // an answer still counts when its question was hidden meanwhile
  const others = found.owner ? [] : (await db.prepare(`SELECT o.id, o.state_json AS state, o.started_at AS startedAt, o.completed_at AS completedAt, o.active_seconds AS seconds FROM students s JOIN study_sessions o ON o.student_id = s.id
    WHERE ${ME} AND o.lesson_id = ?3 ORDER BY o.started_at DESC, o.completed_at IS NULL LIMIT 20`).bind(who.id, who.familyId, input.lesson).all<{ id: string; state: string; startedAt: number; completedAt: number | null; seconds: number }>()).results;
  const into = others.find(o => (JSON.parse(o.state) as State).also?.includes(sent)) ?? others.slice(0, 1).find(o => !o.completedAt), { state: was, startedAt: began, completedAt, seconds } = into ?? found, id = into?.id ?? sent;
  if (completedAt) return { id, done: lesson.stops.map(s => s.id) }; // an older message that arrives after the finish has nothing to add

  const old: State | null = was ? JSON.parse(was) : null, also = [...new Set([...old?.also ?? [], ...(id === sent ? [] : [sent])])].slice(-20);
  const passed = new Set([...old?.done ?? [], ...input.done]), done = original.stops.map(s => s.id).filter(s => passed.has(s)), tries: Record<string, number> = {}; // also stops that are hidden now: the parent may bring them back
  for (const [item, n] of [...Object.entries(old?.tries ?? {}), ...Object.entries(input.tries)]) if (items.has(item)) tries[item] = Math.max(tries[item] ?? 0, n);
  /* The clock of a tablet can be wrong. How wrong shows when it sends, and every time is moved by that much; less than a minute is only the way through the network. All times stay between a month ago and now. */
  const wrong = now - input.sentAt, shift = Math.abs(wrong) < 60_000 ? 0 : wrong, clamp = (t: number, from: number) => Math.min(now, Math.max(from, t + shift));
  const startedAt = began ?? clamp(input.startedAt, now - MONTH), at = clamp(input.at, startedAt), complete = input.finished || lesson.stops.every(s => passed.has(s.id)); // a stop that was added on the way does not take the badge away
  /* Older rounds only know how long they took, so that time belongs to the hour they began. */
  const spent: Spent = old?.spent ?? (seconds ? { [BEFORE]: { [Math.floor(startedAt / HOUR)]: seconds } } : {}), add = (hours: Record<string, number>, hour: number, n: number) => { hours[hour] = (hours[hour] ?? 0) + n; };
  /* A message always holds the whole sitting so far, so it takes the place of the one before. Merging hour by hour would count twice: a wrong clock puts the same seconds into another hour when it is corrected again. */
  if (input.spent) for (const [sitting, hours] of Object.entries(input.spent)) {
    const mine: Record<string, number> = {}, from = Math.min(startedAt, clamp(input.startedAt, now - MONTH)); // the open round of another device may be younger than this work
    for (const [hour, n] of Object.entries(hours)) add(mine, Math.floor(clamp((Number(hour) + 0.5) * HOUR, from) / HOUR), Math.min(n, 3600));
    if (sum({ mine }) >= sum({ was: spent[sitting] ?? {} })) spent[sitting] = mine; // a smaller one was only late
  } else if (input.seconds > sum(spent)) add(spent[BEFORE] ??= {}, Math.floor(at / HOUR), input.seconds - sum(spent));
  for (const sitting of Object.keys(spent).filter(k => k !== BEFORE).slice(0, -SITTINGS)) { for (const [hour, n] of Object.entries(spent[sitting]!)) add(spent[BEFORE] ??= {}, Number(hour), n); delete spent[sitting]; }
  const state: State = { stop: lesson.stops.some(s => s.id === input.stop) ? input.stop : null, done, tries, spent, ...(also.length ? { also } : {}) };
  await db.batch([
    db.prepare(`INSERT INTO study_sessions (id, student_id, lesson_id, lesson_version, stop_id, state_json, active_seconds, started_at, completed_at, stars) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
      ON CONFLICT (id) DO UPDATE SET lesson_version = ?4, stop_id = ?5, state_json = ?6, active_seconds = max(active_seconds, ?7), completed_at = ?9, stars = ?10 WHERE student_id = ?2 AND completed_at IS NULL`)
      .bind(id, who.id, input.lesson, found.version, state.stop, JSON.stringify(state), sum(spent), startedAt, complete ? at : null, complete ? 3 : 0),
    ...input.answers.filter(a => items.has(a.item)).map(a => db.prepare(`INSERT INTO answers (session_id, item_id, skill_tag, source, first_try_correct, retries, hints_used, answered_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7) ON CONFLICT DO NOTHING`)
      .bind(id, a.item, items.get(a.item)!.skill, items.get(a.item)!.source, a.retries ? 0 : 1, a.retries, clamp(a.at, startedAt))),
    ...(complete ? [db.prepare('INSERT INTO badges (student_id, badge_id, earned_at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING').bind(who.id, input.lesson, at)] : []),
  ]);
  return { id, done: visible(lesson, done) };
}
