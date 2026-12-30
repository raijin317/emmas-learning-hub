/* The server. Everything under /api needs a session, except the routes above the line marked "signed in only". */
import { Hono, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { z } from 'zod';
import { ADMIN, cleanUsername, ensureAdmin } from './accounts.ts';
import { COOKIE, cookieOptions, type App } from './app.ts';
import { cookieAge, login, logout, whoIs, type Role, type Who } from './auth.ts';
import { parent } from './parent.ts';
import { openLesson, Round, RoundId, saveRound, studentHome } from './study.ts';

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

const student = new Hono<App>().use('*', only('student'))
  .get('/home', async c => c.json(await studentHome(c.env.DB, c.get('who'))))
  .get('/lessons/:id', async c => { const found = await openLesson(c.env.DB, c.get('who'), c.req.param('id')); return found ? c.json(found) : c.json({ error: 'not-found' }, 404); })
  .put('/rounds/:id', async c => {
    const id = RoundId.safeParse(c.req.param('id')), round = Round.safeParse(await c.req.json().catch(() => null));
    if (!id.success || !round.success) return c.json({ error: 'bad-input' }, 400);
    if (round.data.child !== c.get('who').id) return c.json({ error: 'other-child' }, 409); // another child has signed in on this device since
    const kept = await saveRound(c.env.DB, c.get('who'), id.data, round.data);
    return kept ? c.json({ ok: true, ...kept }) : c.json({ error: 'not-found' }, 404);
  });

const Login = z.object({ role: z.enum(['parent', 'student']), username: z.string().min(1).max(60), password: z.string().min(1).max(100) });
const me = ({ role, id, name, avatar }: Who) => ({ role, id, name, avatar });

const app = new Hono<App>().basePath('/api');
app.use('*', async (c, next) => { await next(); if (!c.res.headers.has('Cache-Control')) c.header('Cache-Control', 'no-store'); c.header('X-Content-Type-Options', 'nosniff'); });
app.use('*', ownPagesOnly, bodyLimit({ maxSize: 64 * 1024, onError: c => c.json({ error: 'too-large' }, 413) }));

app.get('/health', c => c.json({ ok: true }));
app.post('/login', async c => {
  const input = Login.safeParse(await c.req.json().catch(() => null));
  if (!input.success) return c.json({ error: 'bad-input' }, 400);
  if (input.data.role === 'parent' && cleanUsername(input.data.username) === ADMIN.username) await ensureAdmin(c.env.DB, c.env.AUTH_SECRET, c.env.ADMIN_PASSWORD);
  const result = await login(c.env.DB, c.env.AUTH_SECRET, input.data.role, input.data.username, input.data.password);
  if (!result.ok) return c.json(result.error === 'too-many' ? { error: result.error, minutes: result.minutes } : { error: result.error }, result.error === 'too-many' ? 429 : result.error === 'account-locked' ? 403 : 401);
  await logout(c.env.DB, getCookie(c, COOKIE)); // signing in on top of an old session closes the old one
  setCookie(c, COOKIE, result.token, { ...cookieOptions, ...cookieAge(input.data.role) });
  const who = await whoIs(c.env.DB, result.token);
  return who ? c.json({ me: me(who) }) : c.json({ error: 'signed-out' }, 401);
});
app.post('/logout', async c => { await logout(c.env.DB, getCookie(c, COOKIE)); deleteCookie(c, COOKIE, cookieOptions); return c.json({ ok: true }); });

/* ---------- signed in only ---------- */
app.use('*', signedIn);
app.get('/me', c => c.json({ me: me(c.get('who')) }));
/* A recording is named by its content, so the browser may keep it for ever. */
app.get('/audio/:hash', async c => {
  const file = await c.env.DB.prepare('SELECT mime, bytes FROM assets WHERE hash = ?1').bind(c.req.param('hash')).first<{ mime: string; bytes: number[] | ArrayBuffer }>();
  if (!file) return c.json({ error: 'not-found' }, 404);
  return c.body(new Uint8Array(file.bytes).buffer, 200, { 'Content-Type': file.mime, 'Cache-Control': 'private, max-age=31536000, immutable' });
});
app.use('/parent/*', only('parent'));
app.route('/parent', parent);
app.route('/student', student);

app.notFound(c => c.json({ error: 'not-found' }, 404));
app.onError((error, c) => { console.error(error); return c.json({ error: 'server' }, 500); });

export default app;
