/* The server. Everything under /api needs a session, except the routes above the line marked "signed in only". */
import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import { login, logout, SESSION_DAYS, whoIs, type Role, type Who } from './auth.ts';
import type { Env } from './db.ts';

type App = { Bindings: Env; Variables: { who: Who } };
const COOKIE = 'sid', cookieOptions = { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } as const;

/* A page on another website must not be able to act for a signed-in family. */
const ownPagesOnly: MiddlewareHandler<App> = async (c, next) => {
  if (c.req.method !== 'GET') {
    const site = c.req.header('Sec-Fetch-Site'), origin = c.req.header('Origin');
    const foreign = site ? site !== 'same-origin' : origin !== undefined && origin !== new URL(c.req.url).origin;
    if (foreign || !c.req.header('Content-Type')?.startsWith('application/json')) return c.json({ error: 'forbidden' }, 403);
  }
  await next();
};
const signedIn: MiddlewareHandler<App> = async (c, next) => {
  const who = await whoIs(c.env.DB, getCookie(c, COOKIE));
  if (!who) return c.json({ error: 'signed-out' }, 401);
  c.set('who', who);
  await next();
};
const only = (role: Role): MiddlewareHandler<App> => async (c, next) => {
  if (c.get('who').role !== role) return c.json({ error: 'forbidden' }, 403);
  await next();
};

const parent = new Hono<App>().use('*', only('parent'))
  .get('/students', async c => {
    const { results } = await c.env.DB.prepare(`SELECT s.id, s.name, s.age, s.avatar, s.username, s.status, count(l.id) AS lessons
      FROM students s LEFT JOIN assignments a ON a.student_id = s.id LEFT JOIN lessons l ON l.id = a.lesson_id AND l.status = 'published' WHERE s.family_id = ?1 GROUP BY s.id ORDER BY s.created_at`).bind(c.get('who').familyId).all();
    return c.json({ students: results });
  })
  .get('/students/:id', async c => {
    const student = await c.env.DB.prepare('SELECT id, name, age, avatar, username, status FROM students WHERE id = ?1 AND family_id = ?2').bind(c.req.param('id'), c.get('who').familyId).first();
    if (!student) return c.json({ error: 'not-found' }, 404);
    const { results } = await c.env.DB.prepare(`SELECT l.id, l.title, json_extract(l.content_json, '$.cover') AS cover, l.subject_id AS subject, l.program_id AS program, l.status
      FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id
      WHERE s.id = ?1 AND s.family_id = ?2 ORDER BY l.subject_id, l.program_id, l.sort_order`).bind(c.req.param('id'), c.get('who').familyId).all();
    return c.json({ student, lessons: results });
  });

const student = new Hono<App>().use('*', only('student'))
  .get('/lessons', async c => {
    const { results } = await c.env.DB.prepare(`SELECT l.id, l.title, json_extract(l.content_json, '$.cover') AS cover, l.subject_id AS subject, l.program_id AS program
      FROM students s JOIN assignments a ON a.student_id = s.id JOIN lessons l ON l.id = a.lesson_id
      WHERE s.id = ?1 AND s.family_id = ?2 AND l.status = 'published' ORDER BY l.subject_id, l.program_id, l.sort_order`).bind(c.get('who').id, c.get('who').familyId).all();
    return c.json({ lessons: results });
  });

const Login = z.object({ role: z.enum(['parent', 'student']), username: z.string().min(1).max(60), password: z.string().min(1).max(100) });
const me = ({ role, name, avatar }: Who) => ({ role, name, avatar });

const app = new Hono<App>().basePath('/api');
app.use('*', async (c, next) => { await next(); c.header('Cache-Control', 'no-store'); c.header('X-Content-Type-Options', 'nosniff'); });
app.use('*', ownPagesOnly, bodyLimit({ maxSize: 64 * 1024, onError: c => c.json({ error: 'too-large' }, 413) }));

app.get('/health', c => c.json({ ok: true }));
app.post('/login', async c => {
  const input = Login.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'bad-input' }, 400);
  const result = await login(c.env.DB, c.env.AUTH_SECRET, input.data.role, input.data.username, input.data.password);
  if (!result.ok) return c.json(result.error === 'too-many' ? { error: result.error, minutes: result.minutes } : { error: result.error }, result.error === 'too-many' ? 429 : result.error === 'account-locked' ? 403 : 401);
  await logout(c.env.DB, getCookie(c, COOKIE)); // signing in on top of an old session closes the old one
  setCookie(c, COOKIE, result.token, { ...cookieOptions, maxAge: SESSION_DAYS * 24 * 60 * 60 });
  const who = await whoIs(c.env.DB, result.token);
  return who ? c.json({ me: me(who) }) : c.json({ error: 'signed-out' }, 401);
});
app.post('/logout', async c => { await logout(c.env.DB, getCookie(c, COOKIE)); deleteCookie(c, COOKIE, cookieOptions); return c.json({ ok: true }); });

/* ---------- signed in only ---------- */
app.use('*', signedIn);
app.get('/me', c => c.json({ me: me(c.get('who')) }));
app.route('/parent', parent);
app.route('/student', student);

app.notFound(c => c.json({ error: 'not-found' }, 404));
app.onError((error, c) => { console.error(error); return c.json({ error: 'server' }, 500); });

export default app;
