/* What every part of the server shares. */
import type { Context } from 'hono';
import type { z } from 'zod';
import { parse } from '#content';
import type { Who } from './auth.ts';
import type { Env } from './db.ts';

export type App = { Bindings: Env; Variables: { who: Who } };
export const COOKIE = 'sid', cookieOptions = { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } as const;

export const notFound = (c: Context<App>) => c.json({ error: 'not-found' }, 404);
/** Reads what the browser sent. message is written for the person who filled in the form. */
export async function body<T extends z.ZodType>(c: Context<App>, schema: T): Promise<{ data: z.output<T>; refuse: null } | { data: null; refuse: Response }> {
  const r = parse(schema, await c.req.json().catch(() => null));
  return r.data === null ? { data: null, refuse: c.json({ error: 'bad-input', message: r.issues[0]?.message ?? '' }, 400) } : { data: r.data, refuse: null };
}
