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
    all<{ id: string; title: string; stops: number; patch: string | null; json: string | null }>(`SELECT l.id, l.subject_id AS subject, l.program_id AS program, l.title, ${COVER} AS cover, ${BADGE} AS badge, json_array_length(l.content_json, '$.stops') AS stops,
      e.patch_json AS patch, CASE WHEN e.patch_json IS NOT NULL THEN l.content_json END AS json FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id ${EDIT} WHERE ${ME} AND l.status = 'published' ORDER BY l.subject_id, l.program_id, l.sort_order`),
    /* The newest unfinished round of each lesson, unless the lesson was finished after it began. */
    all<{ id: string; done: string }>(`SELECT o.lesson_id AS id, o.state_json -> '$.done' AS done, max(o.started_at) AS newest FROM students s JOIN study_sessions o ON o.student_id = s.id
      WHERE ${ME} AND o.completed_at IS NULL AND NOT EXISTS (SELECT 1 FROM study_sessions c WHERE c.student_id = o.student_id AND c.lesson_id = o.lesson_id AND c.completed_at IS NOT NULL AND c.started_at >= o.started_at) GROUP BY o.lesson_id`),
    all<object>(`SELECT l.id, ${BADGE} AS name, ${COVER} AS cover, l.subject_id AS subject FROM students s JOIN badges b ON b.student_id = s.id JOIN lessons l ON l.id = b.badge_id WHERE ${ME} ORDER BY b.earned_at, b.badge_id`),
    all<VoiceRow>(`SELECT v.student_id AS student, v.lang, v.platform, v.voice_name AS voice, v.rate FROM students s JOIN voice_settings v ON v.student_id = s.id WHERE ${ME}`),
    db.prepare('SELECT config_json AS json FROM subjects ORDER BY sort_order').all<{ json: string }>().then(r => r.results),
    db.prepare('SELECT subject_id AS subject, config_json AS json FROM programs ORDER BY sort_order').all<{ subject: string; json: string }>().then(r => r.results),
  ]);
  /* A parent may have changed the title or hidden a stop. Stops the child has done before they were hidden are not counted. */
  const road: Record<string, string[]> = {};
  const lessons = listed.map(({ patch, json, ...l }) => { if (!json) return l; const { title, stops } = asSeen(json, patch); road[l.id] = stops.map(s => s.id); return { ...l, title, stops: stops.length }; });
  const count = (id: string, done: string[]) => (road[id] ? done.filter(s => road[id]!.includes(s)) : done).length;
  return {
    child: who.id, voice: voicesOf(voices),
    subjects: subjects.map(s => { const { id, names, uiLanguage, speechLanguage, color, icon, decor } = JSON.parse(s.json); return { id, names, uiLanguage, speechLanguage, color, icon, decor }; }),
    programs: programs.map(p => { const { id, names } = JSON.parse(p.json); return { subject: p.subject, id, names }; }),
    lessons, badges, open: Object.fromEntries(open.map(o => [o.id, count(o.id, JSON.parse(o.done))])),
  };
}

interface State { stop: string | null; done: string[]; tries: Record<string, number>; /** Hour since 1970 -> seconds studied in it, for the time per day in the reports. */ time?: Record<string, number>; /** Ids of rounds that were begun elsewhere and went on in this one. */ also?: string[] }
export async function openLesson(db: Database, who: Who, lessonId: string) {
  const lesson = await db.prepare(`SELECT l.content_json AS json, l.version, e.patch_json AS patch FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id ${EDIT}
    WHERE ${ME} AND l.id = ?3 AND l.status = 'published'`).bind(who.id, who.familyId, lessonId).first<{ json: string; version: number; patch: string | null }>();
  if (!lesson) return null;
  const round = await db.prepare(`SELECT o.id, o.state_json AS state, o.active_seconds AS seconds, o.started_at AS startedAt, o.completed_at AS completedAt FROM students s JOIN study_sessions o ON o.student_id = s.id
    WHERE ${ME} AND o.lesson_id = ?3 ORDER BY o.started_at DESC, o.completed_at IS NULL LIMIT 1`).bind(who.id, who.familyId, lessonId).first<{ id: string; state: string; seconds: number; startedAt: number; completedAt: number | null }>();
  const answers = round && !round.completedAt ? (await db.prepare('SELECT item_id AS item, retries, answered_at AS at FROM answers WHERE session_id = ?1 ORDER BY answered_at').bind(round.id).all<object>()).results : [];
  /* Questions the child put right alone in a finished round; the last stop shows it again. */
  const fixed = round?.completedAt ? (await db.prepare('SELECT count(*) AS n FROM answers WHERE session_id = ?1 AND retries > 0').bind(round.id).first<{ n: number }>())!.n : 0;
  const { stop, done, tries }: State = round ? JSON.parse(round.state) : { stop: null, done: [], tries: {} };
  return {
    child: who.id, lesson: asSeen(lesson.json, lesson.patch), version: lesson.version, finished: !!round?.completedAt, fixed,
    round: round && !round.completedAt ? { id: round.id, lesson: lessonId, startedAt: round.startedAt, at: round.startedAt, seconds: round.seconds, stop, done, tries, answers, finished: false } : null,
  };
}

const Key = z.string().min(1).max(80), Count = z.number().int().min(0).max(999), Time = z.number().int().min(0);
/* child: whose round the browser thinks it is. It is only compared with the signed-in student, because brothers and sisters share a tablet.
   sentAt: what the clock of the tablet says now. finished: the child reached the end of the lesson it was given. */
export const Round = z.object({
  child: Key, lesson: Key, sentAt: Time, finished: z.boolean(), startedAt: Time, at: Time, seconds: z.number().int().min(0).max(100_000), stop: Key.nullable(),
  done: z.array(Key).max(30), tries: z.record(Key, Count).refine(t => Object.keys(t).length <= 200), answers: z.array(z.object({ item: Key, retries: Count, at: Time })).max(200),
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
  const lesson = asSeen(found.json, found.patch), items = new Map(scoredItems(JSON.parse(found.json) as Lesson).map(i => [i.id, i])); // an answer still counts when its question was hidden meanwhile
  const others = found.owner ? [] : (await db.prepare(`SELECT o.id, o.state_json AS state, o.started_at AS startedAt, o.completed_at AS completedAt, o.active_seconds AS seconds FROM students s JOIN study_sessions o ON o.student_id = s.id
    WHERE ${ME} AND o.lesson_id = ?3 ORDER BY o.started_at DESC, o.completed_at IS NULL LIMIT 20`).bind(who.id, who.familyId, input.lesson).all<{ id: string; state: string; startedAt: number; completedAt: number | null; seconds: number }>()).results;
  const into = others.find(o => (JSON.parse(o.state) as State).also?.includes(sent)) ?? others.slice(0, 1).find(o => !o.completedAt), { state: was, startedAt: began, completedAt, seconds: spent } = into ?? found, id = into?.id ?? sent;
  if (completedAt) return { id, done: lesson.stops.map(s => s.id) }; // an older message that arrives after the finish has nothing to add

  const old: State | null = was ? JSON.parse(was) : null, also = [...new Set([...old?.also ?? [], ...(id === sent ? [] : [sent])])].slice(-20);
  const passed = new Set([...old?.done ?? [], ...input.done]), done = lesson.stops.map(s => s.id).filter(s => passed.has(s)), tries: Record<string, number> = {};
  for (const [item, n] of [...Object.entries(old?.tries ?? {}), ...Object.entries(input.tries)]) if (items.has(item)) tries[item] = Math.max(tries[item] ?? 0, n);
  /* The clock of a tablet can be wrong. How wrong shows when it sends, and every time is moved by that much; less than a minute is only the way through the network. All times stay between a month ago and now. */
  const wrong = now - input.sentAt, shift = Math.abs(wrong) < 60_000 ? 0 : wrong, clamp = (t: number, from: number) => Math.min(now, Math.max(from, t + shift));
  const startedAt = began ?? clamp(input.startedAt, now - MONTH), at = clamp(input.at, startedAt), complete = input.finished || done.length === lesson.stops.length; // a stop that was added on the way does not take the badge away
  /* The seconds since the last message belong to the hour the child was studying in. */
  const time = { ...old?.time }, more = input.seconds - (spent ?? 0), hour = Math.floor(at / 3_600_000); if (more > 0) time[hour] = (time[hour] ?? 0) + more;
  const state: State = { stop: lesson.stops.some(s => s.id === input.stop) ? input.stop : null, done, tries, time, ...(also.length ? { also } : {}) };
  await db.batch([
    db.prepare(`INSERT INTO study_sessions (id, student_id, lesson_id, lesson_version, stop_id, state_json, active_seconds, started_at, completed_at, stars) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
      ON CONFLICT (id) DO UPDATE SET lesson_version = ?4, stop_id = ?5, state_json = ?6, active_seconds = max(active_seconds, ?7), completed_at = ?9, stars = ?10 WHERE student_id = ?2 AND completed_at IS NULL`)
      .bind(id, who.id, input.lesson, found.version, state.stop, JSON.stringify(state), input.seconds, startedAt, complete ? at : null, complete ? 3 : 0),
    ...input.answers.filter(a => items.has(a.item)).map(a => db.prepare(`INSERT INTO answers (session_id, item_id, skill_tag, source, first_try_correct, retries, hints_used, answered_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6, ?7) ON CONFLICT DO NOTHING`)
      .bind(id, a.item, items.get(a.item)!.skill, items.get(a.item)!.source, a.retries ? 0 : 1, a.retries, clamp(a.at, startedAt))),
    ...(complete ? [db.prepare('INSERT INTO badges (student_id, badge_id, earned_at) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING').bind(who.id, input.lesson, at)] : []),
  ]);
  return { id, done };
}
