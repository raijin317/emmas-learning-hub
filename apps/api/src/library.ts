/* The library as a parent uses it: choosing lessons and giving them to the children. The family always comes from the session. */
import { Hono } from 'hono';
import { z } from 'zod';
import type { LessonSet, Program, Subject } from '#content';
import { body, notFound, type App } from './app.ts';
import { asSeen, Edit, keepEdit, lessonForParent, restore, saveEdit } from './edits.ts';

/** How long a lesson counts as new. */
const NEW = 14 * 24 * 60 * 60_000;
const Ids = (most: number) => z.array(z.string().min(1).max(80)).min(1).max(most).transform(list => [...new Set(list)]);
const Giving = z.object({ lessons: Ids(1000), students: Ids(50) });

export const library = new Hono<App>()
  .get('/library', async c => {
    const db = c.env.DB, { familyId } = c.get('who');
    const [subjects, programs, sets, lessons, given] = await Promise.all([
      db.prepare('SELECT config_json AS json FROM subjects ORDER BY sort_order').all<{ json: string }>(),
      db.prepare('SELECT subject_id AS subject, config_json AS json FROM programs ORDER BY sort_order').all<{ subject: string; json: string }>(),
      db.prepare('SELECT id, name, created_at AS createdAt, source_json AS source FROM lesson_sets ORDER BY created_at DESC, id').all<{ id: string; name: string; createdAt: string; source: string }>(),
      db.prepare(`SELECT id, subject_id AS subject, program_id AS program, set_id AS "set", title, content_json ->> '$.description' AS description, content_json ->> '$.cover' AS cover,
        content_json ->> '$.durationMinutes' AS minutes, content_json -> '$.skillTags' AS skills, first_published_at > ?1 AS fresh,
        e.patch_json AS patch, CASE WHEN e.patch_json IS NOT NULL THEN content_json END AS json, l.version > e.base_version AS updated FROM lessons l LEFT JOIN lesson_edits e ON e.lesson_id = l.id AND e.family_id = ?2 WHERE status = 'published'
        ORDER BY (SELECT s.sort_order FROM subjects s WHERE s.id = l.subject_id), (SELECT p.sort_order FROM programs p WHERE p.subject_id = l.subject_id AND p.id = l.program_id), l.sort_order, l.id`).bind(Date.now() - NEW, familyId).all<{ id: string; skills: string; fresh: number; patch: string | null; json: string | null; updated: number | null }>(),
      db.prepare('SELECT a.lesson_id AS lesson, a.student_id AS kid FROM students s JOIN assignments a ON a.student_id = s.id WHERE s.family_id = ?1 ORDER BY s.created_at, s.rowid').bind(familyId).all<{ lesson: string; kid: string }>(),
    ]);
    const kids: Record<string, string[]> = {}; for (const g of given.results) (kids[g.lesson] ??= []).push(g.kid);
    return c.json({
      subjects: subjects.results.map(s => { const { id, names, color, icon, uiLanguage, speechLanguage, decor, skills } = JSON.parse(s.json) as Subject; return { id, names, color, icon, uiLanguage, speechLanguage, decor, skills: skills.map(k => ({ id: k.id, name: k.label.vi })) }; }),
      programs: programs.results.map(p => { const { id, names } = JSON.parse(p.json) as Program; return { subject: p.subject, id, name: names.vi }; }),
      sets: sets.results.map(s => ({ ...s, source: JSON.parse(s.source) as LessonSet['source'] })),
      lessons: lessons.results.map(({ patch, json, updated, ...l }) => {
        const seen = json && asSeen(json, patch);
        return { ...l, ...(seen ? { title: seen.title, description: seen.description } : {}), skills: JSON.parse(l.skills) as string[], fresh: !!l.fresh, edited: !!seen, /** The original was improved after the family changed it. */ updated: !!updated, kids: kids[l.id] ?? [] };
      }),
    });
  })
  .get('/lessons/:id', async c => {
    const found = await lessonForParent(c.env.DB, c.get('who').familyId, c.req.param('id'));
    return found ? c.json(found) : notFound(c);
  })
  .put('/lessons/:id/edit', async c => {
    const { data, refuse } = await body(c, Edit); if (refuse) return refuse;
    const r = await saveEdit(c.env.DB, c.get('who').familyId, c.req.param('id'), data);
    return r.ok ? c.json(r) : r.error === 'not-found' ? notFound(c) : c.json(r, r.error === 'bad-edit' ? 400 : 409);
  })
  .post('/lessons/:id/edit/keep', async c => {
    const { data, refuse } = await body(c, Edit.pick({ version: true })); if (refuse) return refuse;
    const r = await keepEdit(c.env.DB, c.get('who').familyId, c.req.param('id'), data.version);
    return r.ok ? c.json(r) : r.error === 'not-found' ? notFound(c) : c.json(r, 409);
  })
  /* Back to the original, whatever its version is. */
  .delete('/lessons/:id/edit', async c => { const r = await restore(c.env.DB, c.get('who').familyId, c.req.param('id')); return r.meta.changes ? c.json({ ok: true }) : notFound(c); })
  /* Every lesson for every child. What a child already has stays as it is. */
  .post('/assignments', async c => {
    const { data, refuse } = await body(c, Giving); if (refuse) return refuse;
    const { id, familyId } = c.get('who'), lessons = JSON.stringify(data.lessons), students = JSON.stringify(data.students);
    const known = await c.env.DB.prepare(`SELECT (SELECT count(*) FROM students WHERE family_id = ?1 AND id IN (SELECT value FROM json_each(?2))) AS kids, (SELECT count(*) FROM lessons WHERE status = 'published' AND id IN (SELECT value FROM json_each(?3))) AS lessons`)
      .bind(familyId, students, lessons).first<{ kids: number; lessons: number }>();
    if (known!.kids !== data.students.length || known!.lessons !== data.lessons.length) return notFound(c);
    const r = await c.env.DB.prepare(`INSERT INTO assignments (student_id, lesson_id, assigned_by, assigned_at) SELECT s.id, l.id, ?4, ?5 FROM students s, lessons l
      WHERE s.family_id = ?1 AND s.id IN (SELECT value FROM json_each(?2)) AND l.status = 'published' AND l.id IN (SELECT value FROM json_each(?3)) ON CONFLICT DO NOTHING`).bind(familyId, students, lessons, id, Date.now()).run();
    return c.json({ ok: true, added: r.meta.changes });
  })
  /* Only the lesson goes. Progress, results and the badge stay, and come back when the lesson does. */
  .delete('/students/:id/lessons/:lesson', async c => {
    const r = await c.env.DB.prepare('DELETE FROM assignments WHERE lesson_id = ?3 AND student_id = (SELECT id FROM students WHERE id = ?1 AND family_id = ?2)').bind(c.req.param('id'), c.get('who').familyId, c.req.param('lesson')).run();
    return r.meta.changes ? c.json({ ok: true }) : notFound(c);
  });
