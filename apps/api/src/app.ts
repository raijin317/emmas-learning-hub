/* What every part of the server shares. */
import type { Context } from 'hono';
import type { z } from 'zod';
import { parse } from '#content';
import type { Who } from './auth.ts';
import type { Env } from './db.ts';

export type App = { Bindings: Env; Variables: { who: Who } };
export const COOKIE = 'sid', cookieOptions = { httpOnly: true, secure: true, sameSite: 'Lax', path: '/' } as const;

/** How the lessons sound for one child: one speed everywhere, and a voice for every kind of device, because each kind has other voices. */
export interface VoiceChoice { rate: number; voices: Record<string, Record<string, string>> }
export const PLATFORMS = ['windows', 'mac', 'ios', 'android', 'other'] as const;
export interface VoiceRow { student: string; lang: string; platform: string; voice: string | null; rate: number }
export function voicesOf(rows: readonly VoiceRow[]): VoiceChoice {
  const all: VoiceChoice = { rate: rows[0]?.rate ?? 0.9, voices: {} };
  for (const r of rows) if (r.voice) (all.voices[r.platform] ??= {})[r.lang] = r.voice;
  return all;
}

export const notFound = (c: Context<App>) => c.json({ error: 'not-found' }, 404);
/** Reads what the browser sent. message is written for the person who filled in the form. */
export async function body<T extends z.ZodType>(c: Context<App>, schema: T): Promise<{ data: z.output<T>; refuse: null } | { data: null; refuse: Response }> {
  const r = parse(schema, await c.req.json().catch(() => null));
  return r.data === null ? { data: null, refuse: c.json({ error: 'bad-input', message: r.issues[0]?.message ?? '' }, 400) } : { data: r.data, refuse: null };
}
