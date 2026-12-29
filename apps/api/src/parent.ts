/* What a parent may do. The family always comes from the session (who.familyId), never from the request. */
import { Hono } from 'hono';
import { setCookie } from 'hono/cookie';
import { z } from 'zod';
import { AVATARS } from '#content';
import { createStudent, NewParent, NewStudent, setPassword } from './accounts.ts';
import { body, COOKIE, cookieOptions, notFound, PLATFORMS, voicesOf, type App, type VoiceRow } from './app.ts';
import { login, SESSION_DAYS } from './auth.ts';
import { library } from './library.ts';

const MAX_KIDS = 12;
const Profile = z.object({ name: NewStudent.shape.name, age: NewStudent.shape.age, avatar: z.enum(AVATARS), username: NewStudent.shape.username }), Newcomer = Profile.extend({ password: NewStudent.shape.password });
/* voices: language -> the name of a voice on this kind of device; null lets the website choose. */
const Voices = z.object({ rate: z.number().min(0.5).max(1.5), platform: z.enum(PLATFORMS), voices: z.record(z.string().regex(/^[a-z]{2}-[A-Z]{2}$/), z.string().trim().min(1).max(200).nullable()).refine(v => Object.keys(v).length <= 10) });
const taken = (error: unknown) => /UNIQUE/.test(String(error));

export const parent = new Hono<App>()
  .route('/', library)
  .get('/students', async c => {
    const { results } = await c.env.DB.prepare(`SELECT s.id, s.name, s.age, s.age_updated_at AS ageAt, s.avatar, s.username, s.status, count(l.id) AS lessons
      FROM students s LEFT JOIN assignments a ON a.student_id = s.id LEFT JOIN lessons l ON l.id = a.lesson_id AND l.status = 'published' WHERE s.family_id = ?1 GROUP BY s.id ORDER BY s.created_at, s.rowid`).bind(c.get('who').familyId).all<{ id: string }>();
    const voices = (await c.env.DB.prepare('SELECT v.student_id AS student, v.lang, v.platform, v.voice_name AS voice, v.rate FROM students s JOIN voice_settings v ON v.student_id = s.id WHERE s.family_id = ?1').bind(c.get('who').familyId).all<VoiceRow>()).results;
    return c.json({ students: results.map(s => ({ ...s, voice: voicesOf(voices.filter(v => v.student === s.id)) })) });
  })
  .post('/students', async c => {
    const { data, refuse } = await body(c, Newcomer); if (refuse) return refuse;
    const { familyId } = c.get('who'), many = await c.env.DB.prepare('SELECT count(*) AS n FROM students WHERE family_id = ?1').bind(familyId).first<{ n: number }>();
    if (many!.n >= MAX_KIDS) return c.json({ error: 'too-many-students' }, 409);
    try { return c.json({ ok: true, id: await createStudent(c.env.DB, c.env.AUTH_SECRET, { ...data, familyId }) }); }
    catch (error) { if (taken(error)) return c.json({ error: 'username-taken' }, 409); throw error; }
  })
  .get('/students/:id', async c => {
    const student = await c.env.DB.prepare('SELECT id, name, age, avatar, username, status FROM students WHERE id = ?1 AND family_id = ?2').bind(c.req.param('id'), c.get('who').familyId).first();
    if (!student) return notFound(c);
    const { results } = await c.env.DB.prepare(`SELECT l.id, l.title, json_extract(l.content_json, '$.cover') AS cover, l.subject_id AS subject, l.program_id AS program, l.status
      FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id
      WHERE s.id = ?1 AND s.family_id = ?2 ORDER BY l.subject_id, l.program_id, l.sort_order`).bind(c.req.param('id'), c.get('who').familyId).all();
    return c.json({ student, lessons: results });
  })
  .put('/students/:id', async c => {
    const { data, refuse } = await body(c, Profile); if (refuse) return refuse;
    try {
      const r = await c.env.DB.prepare('UPDATE students SET name = ?3, age = ?4, avatar = ?5, username = ?6, age_updated_at = ?7 WHERE id = ?1 AND family_id = ?2')
        .bind(c.req.param('id'), c.get('who').familyId, data.name, data.age, data.avatar, data.username, Date.now()).run();
      return r.meta.changes ? c.json({ ok: true }) : notFound(c);
    } catch (error) { if (taken(error)) return c.json({ error: 'username-taken' }, 409); throw error; }
  })
  .put('/students/:id/password', async c => {
    const { data, refuse } = await body(c, z.object({ password: NewStudent.shape.password })); if (refuse) return refuse;
    const id = c.req.param('id'), { familyId } = c.get('who');
    if (!await setPassword(c.env.DB, c.env.AUTH_SECRET, { role: 'student', id, familyId }, data.password)) return notFound(c);
    /* A child who guessed too often can come in with the new password at once. */
    await c.env.DB.prepare(`DELETE FROM login_attempts WHERE role = 'student' AND username = (SELECT username FROM students WHERE id = ?1 AND family_id = ?2)`).bind(id, familyId).run();
    return c.json({ ok: true });
  })
  .put('/students/:id/status', async c => {
    const { data, refuse } = await body(c, z.object({ status: z.enum(['active', 'locked']) })); if (refuse) return refuse;
    const r = await c.env.DB.prepare('UPDATE students SET status = ?3 WHERE id = ?1 AND family_id = ?2').bind(c.req.param('id'), c.get('who').familyId, data.status).run();
    return r.meta.changes ? c.json({ ok: true }) : notFound(c);
  })
  /* The speed goes for every device of the child, a voice only for the kind of device it was chosen on. */
  .put('/students/:id/voice', async c => {
    const { data, refuse } = await body(c, Voices); if (refuse) return refuse;
    const id = c.req.param('id'), { familyId } = c.get('who'), mine = await c.env.DB.prepare('SELECT id FROM students WHERE id = ?1 AND family_id = ?2').bind(id, familyId).first();
    if (!mine) return notFound(c);
    await c.env.DB.batch([
      ...Object.entries(data.voices).map(([lang, voice]) => c.env.DB.prepare('INSERT INTO voice_settings (student_id, lang, platform, voice_name, rate) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (student_id, lang, platform) DO UPDATE SET voice_name = ?4').bind(id, lang, data.platform, voice, data.rate)),
      c.env.DB.prepare('UPDATE voice_settings SET rate = ?2 WHERE student_id = ?1').bind(id, data.rate),
    ]);
    return c.json({ ok: true });
  })

  .get('/account', async c => c.json({ account: await c.env.DB.prepare('SELECT username, display_name AS name FROM parents WHERE id = ?1 AND family_id = ?2').bind(c.get('who').id, c.get('who').familyId).first() }))
  .put('/account', async c => {
    const { data, refuse } = await body(c, z.object({ name: NewParent.shape.displayName })); if (refuse) return refuse;
    await c.env.DB.prepare('UPDATE parents SET display_name = ?3 WHERE id = ?1 AND family_id = ?2').bind(c.get('who').id, c.get('who').familyId, data.name).run();
    return c.json({ ok: true });
  })
  /* The old password is asked for like at the front door, with the same limit of wrong tries, so an open tablet is not enough to take the account over. */
  .put('/account/password', async c => {
    const { data, refuse } = await body(c, z.object({ old: z.string().min(1, 'Chưa nhập mật khẩu hiện tại').max(100), password: NewParent.shape.password })); if (refuse) return refuse;
    const { id, familyId } = c.get('who'), { username } = (await c.env.DB.prepare('SELECT username FROM parents WHERE id = ?1 AND family_id = ?2').bind(id, familyId).first<{ username: string }>())!;
    const known = await login(c.env.DB, c.env.AUTH_SECRET, 'parent', username, data.old);
    if (!known.ok) return known.error === 'too-many' ? c.json({ error: known.error, minutes: known.minutes }, 429) : c.json({ error: 'wrong-password' }, 409);
    await setPassword(c.env.DB, c.env.AUTH_SECRET, { role: 'parent', id, familyId }, data.password); // signs out every device
    const again = await login(c.env.DB, c.env.AUTH_SECRET, 'parent', username, data.password);
    if (again.ok) setCookie(c, COOKIE, again.token, { ...cookieOptions, maxAge: SESSION_DAYS * 24 * 60 * 60 }); // except this one
    return c.json({ ok: true });
  });
