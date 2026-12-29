/* How the children are doing, for the parent. Rules: docs/PLAN.md section 12. Reading out loud is never judged, and children are never compared. */
import type { Database } from './db.ts';
import { asSeen } from './edits.ts';

const HOUR = 60 * 60_000, DAY = 24 * HOUR;
/** What a child did longer ago says little about today. */
const MEMORY = 180 * DAY, LAST = 20, ENOUGH = 8, HALF = 10, STEP = 0.15;

/** few: not enough answers to say anything. */
export type Level = 'few' | 'need' | 'mid' | 'strong';
export interface SkillReport { skill: string; right: number; all: number; level: Level; trend: 'up' | 'down' | null }
/** The latest answers of one skill, newest first. Only the newest answer to each question may be in the list. several: they come from more than one lesson, counting answers that are not in the list any more. */
export function judge(answers: readonly { ok: number; lesson: string }[], several = new Set(answers.map(a => a.lesson)).size > 1): { right: number; all: number; level: Level; trend: 'up' | 'down' | null } {
  const last = answers.slice(0, LAST), right = last.filter(a => a.ok).length, share = right / last.length;
  const level = last.length < ENOUGH || !several ? 'few' : share >= 0.8 ? 'strong' : share >= 0.6 ? 'mid' : 'need';
  const part = (from: number) => last.slice(from, from + HALF).filter(a => a.ok).length / HALF, change = level === 'few' || last.length < LAST ? 0 : part(0) - part(HALF);
  return { right, all: last.length, level, trend: change > STEP - 1e-9 ? 'up' : change < 1e-9 - STEP ? 'down' : null };
}

export interface RoundReport { lesson: string; title: string; cover: string; subject: string; at: number; finished: boolean; seconds: number; practice: [right: number, all: number]; game: [right: number, all: number]; retries: number }
export interface Report {
  skills: SkillReport[]; badges: { id: string; name: string; cover: string; subject: string }[];
  /** Lessons that were begun and not finished yet. */ open: string[];
  /** Hour since 1970 -> seconds studied. The browser makes days of them, because it knows where the family lives. */ hours: Record<string, number>;
  /** The newest rounds first. */ rounds: RoundReport[];
}
const WEEK = 8 * DAY, SHOWN = 10;

export async function reports(db: Database, familyId: string, now = Date.now()): Promise<Record<string, Report>> {
  const all = async <T>(sql: string, ...more: number[]) => (await db.prepare(sql).bind(familyId, ...more).all<T & { kid: string }>()).results, since = now - MEMORY;
  const [kids, answers, badges, open, hours, rounds] = await Promise.all([
    all('SELECT id AS kid FROM students WHERE family_id = ?1'),
    all<{ skill: string; lesson: string; ok: number; several: number }>(`WITH mine AS (SELECT o.student_id AS kid, o.lesson_id AS lesson, a.item_id AS item, a.skill_tag AS skill, a.first_try_correct AS ok, a.answered_at AS at,
        row_number() OVER (PARTITION BY o.student_id, o.lesson_id, a.item_id ORDER BY a.answered_at DESC, o.started_at DESC) AS n
        FROM students s JOIN study_sessions o ON o.student_id = s.id JOIN answers a ON a.session_id = o.id WHERE s.family_id = ?1 AND o.started_at > ?2 AND a.source <> 'game'),
      latest AS (SELECT kid, skill, lesson, ok, min(lesson) OVER (PARTITION BY kid, skill) <> max(lesson) OVER (PARTITION BY kid, skill) AS several, row_number() OVER (PARTITION BY kid, skill ORDER BY at DESC, lesson, item) AS place FROM mine WHERE n = 1)
      SELECT kid, skill, lesson, ok, several FROM latest WHERE place <= ${LAST} ORDER BY kid, skill, place`, since),
    all<{ id: string; name: string; cover: string; subject: string }>(`SELECT s.id AS kid, l.id, l.content_json ->> '$.stops[#-1].activities[0].badge' AS name, l.content_json ->> '$.cover' AS cover, l.subject_id AS subject
      FROM students s JOIN badges b ON b.student_id = s.id JOIN lessons l ON l.id = b.badge_id WHERE s.family_id = ?1 ORDER BY b.earned_at, b.badge_id`),
    all<{ lesson: string }>(`SELECT DISTINCT o.student_id AS kid, o.lesson_id AS lesson FROM students s JOIN study_sessions o ON o.student_id = s.id WHERE s.family_id = ?1 AND o.completed_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM study_sessions c WHERE c.student_id = o.student_id AND c.lesson_id = o.lesson_id AND c.completed_at IS NOT NULL AND c.started_at >= o.started_at)`),
    /* A round from before the hours were written down counts for the hour it began. */
    all<{ hour: number; seconds: number }>(`SELECT kid, hour, sum(seconds) AS seconds FROM (
        SELECT o.student_id AS kid, CAST(h.key AS INTEGER) AS hour, h.value AS seconds FROM students s JOIN study_sessions o ON o.student_id = s.id JOIN json_each(o.state_json, '$.spent') p JOIN json_each(p.value) h WHERE s.family_id = ?1 AND o.started_at > ?2
        UNION ALL SELECT o.student_id, o.started_at / ${HOUR}, o.active_seconds FROM students s JOIN study_sessions o ON o.student_id = s.id WHERE s.family_id = ?1 AND o.started_at > ?2 AND json_type(o.state_json, '$.spent') IS NULL
      ) WHERE hour > ?3 AND seconds > 0 GROUP BY kid, hour`, since, Math.floor((now - WEEK) / HOUR)),
    all<{ lesson: string; title: string; cover: string; subject: string; json: string | null; patch: string | null; at: number; finished: number; seconds: number; right: number; all: number; gameRight: number; game: number; retries: number }>(`WITH counted AS (
        SELECT o.id, o.student_id AS kid, o.lesson_id AS lesson, o.completed_at IS NOT NULL AS finished, o.state_json -> '$.done' AS done, o.active_seconds AS seconds, coalesce(o.completed_at, max(a.answered_at), o.started_at) AS at,
          count(CASE WHEN a.source <> 'game' THEN 1 END) AS "all", count(CASE WHEN a.source <> 'game' AND a.first_try_correct THEN 1 END) AS "right", count(CASE WHEN a.source = 'game' THEN 1 END) AS game, count(CASE WHEN a.source = 'game' AND a.first_try_correct THEN 1 END) AS gameRight, coalesce(sum(a.retries), 0) AS retries
        FROM students s JOIN study_sessions o ON o.student_id = s.id LEFT JOIN answers a ON a.session_id = o.id WHERE s.family_id = ?1 AND o.started_at > ?2 GROUP BY o.id),
      newest AS (SELECT *, row_number() OVER (PARTITION BY kid ORDER BY at DESC, id) AS place FROM counted WHERE finished OR "all" OR game OR json_array_length(done) > 0)
      SELECT r.*, l.title, l.content_json ->> '$.cover' AS cover, l.subject_id AS subject, e.patch_json AS patch, CASE WHEN e.patch_json IS NOT NULL THEN l.content_json END AS json
      FROM newest r JOIN lessons l ON l.id = r.lesson LEFT JOIN lesson_edits e ON e.lesson_id = r.lesson AND e.family_id = ?1 WHERE place <= ${SHOWN} ORDER BY kid, place`, since),
  ]);
  return Object.fromEntries(kids.map(({ kid }) => {
    const of = <T extends { kid: string }>(list: T[]) => list.filter(x => x.kid === kid), mine = of(answers), skills = [...new Set(mine.map(a => a.skill))];
    const report: Report = {
      skills: skills.map(skill => { const list = mine.filter(a => a.skill === skill); return { skill, ...judge(list, !!list[0]!.several) }; }), badges: of(badges).map(({ id, name, cover, subject }) => ({ id, name, cover, subject })), open: of(open).map(o => o.lesson), hours: Object.fromEntries(of(hours).map(h => [h.hour, h.seconds])),
      rounds: of(rounds).map(r => ({ lesson: r.lesson, title: r.json ? asSeen(r.json, r.patch).title : r.title, cover: r.cover, subject: r.subject, at: r.at, finished: !!r.finished, seconds: r.seconds, practice: [r.right, r.all], game: [r.gameRight, r.game], retries: r.retries })),
    };
    return [kid, report];
  }));
}
