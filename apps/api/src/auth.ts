/* Sign-in, lock-out and sessions. */
import type { Database } from './db.ts';
import { ADMIN, cleanUsername, hasDefaultPassword } from './accounts.ts';
import { hashPassword, randomCode, sameHash, sha256 } from './passwords.ts';

export type Role = 'parent' | 'student';
/** Who is calling. Role and family always come from here, never from what the browser sends. */
export interface Who { role: Role; id: string; familyId: string; name: string; avatar: string | null }

const MINUTE = 60_000, WINDOW = 15 * MINUTE, MAX_ATTEMPTS = 5;
/** How long a sign-in lasts. A child keeps it for 30 days. A parent, who can change everything, is asked again after an hour without using the site. */
const LASTS: Record<Role, number> = { student: 30 * 24 * 60 * MINUTE, parent: 60 * MINUTE };
/** The cookie of a parent has no end date, so it is gone when the browser closes. */
export const cookieAge = (role: Role) => (role === 'student' ? { maxAge: LASTS.student / 1000 } : {});

export type LoginResult = { ok: true; token: string } | { ok: false; error: 'wrong-login' | 'account-locked' } | { ok: false; error: 'too-many'; minutes: number };

/* Counts the attempt before the password is looked at, in one statement, so many requests at once cannot slip past the limit. */
async function takeAttempt(db: Database, role: Role, username: string, now: number): Promise<number> {
  const taken = await db.prepare(`INSERT INTO login_attempts (role, username, at) SELECT ?1, ?2, ?3 WHERE NOT EXISTS (
      SELECT 1 FROM (SELECT max(at) AS last FROM login_attempts WHERE role = ?1 AND username = ?2) AS l
      WHERE l.last > ?3 - ?4 AND (SELECT count(*) FROM login_attempts WHERE role = ?1 AND username = ?2 AND at > l.last - ?4) >= ?5)`)
    .bind(role, username, now, WINDOW, MAX_ATTEMPTS).run();
  if (taken.meta.changes) return 0;
  const row = await db.prepare('SELECT max(at) AS last FROM login_attempts WHERE role = ?1 AND username = ?2').bind(role, username).first<{ last: number | null }>();
  return Math.max(1, Math.ceil(((row?.last ?? now) + WINDOW - now) / MINUTE));
}

export async function login(db: Database, secret: string | undefined, role: Role, rawUsername: string, password: string, now = Date.now()): Promise<LoginResult> {
  const username = cleanUsername(rawUsername), wait = await takeAttempt(db, role, username, now);
  if (wait) return { ok: false, error: 'too-many', minutes: wait };
  const account = await db.prepare(role === 'parent'
    ? `SELECT id, password_salt AS salt, password_hash AS hash, 'active' AS status FROM parents WHERE username = ?1`
    : 'SELECT id, password_salt AS salt, password_hash AS hash, status FROM students WHERE username = ?1')
    .bind(username).first<{ id: string; salt: string; hash: string; status: string }>();
  /* The same work either way, so a stranger cannot tell which names exist. */
  const right = account && hasDefaultPassword(role, username, account.salt) ? password === ADMIN.password : sameHash(await hashPassword(secret, account?.salt ?? 'no-such-account', password), account?.hash ?? '');
  if (!account || !right) return { ok: false, error: 'wrong-login' };
  if (account.status !== 'active') return { ok: false, error: 'account-locked' };
  const token = randomCode();
  await db.batch([
    db.prepare('INSERT INTO sessions (token_hash, role, user_id, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)').bind(await sha256(token), role, account.id, now, now + LASTS[role]),
    db.prepare('DELETE FROM login_attempts WHERE (role = ?1 AND username = ?2) OR at < ?3').bind(role, username, now - 24 * 60 * MINUTE),
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?1').bind(now),
  ]);
  return { ok: true, token };
}

/** A locked student or a deleted account loses access at once, because the account is checked on every request.
    Using the site keeps a parent signed in. A parent session with more time left than that is from before this rule and no longer counts. */
export async function whoIs(db: Database, token: string | undefined, now = Date.now()): Promise<Who | null> {
  if (!token) return null;
  const hash = await sha256(token), found = await db.prepare(`SELECT 'parent' AS role, p.id, p.family_id AS familyId, p.display_name AS name, NULL AS avatar, s.expires_at AS until
      FROM sessions s JOIN parents p ON p.id = s.user_id WHERE s.token_hash = ?1 AND s.role = 'parent' AND s.expires_at > ?2 AND s.expires_at <= ?3
    UNION ALL SELECT 'student', t.id, t.family_id, t.name, t.avatar, s.expires_at
      FROM sessions s JOIN students t ON t.id = s.user_id WHERE s.token_hash = ?1 AND s.role = 'student' AND s.expires_at > ?2 AND t.status = 'active'`)
    .bind(hash, now, now + LASTS.parent).first<Who & { until: number }>();
  if (!found) return null;
  const { until, ...who } = found;
  /* Written down at most once in five minutes, not on every request. */
  if (who.role === 'parent' && until < now + LASTS.parent - 5 * MINUTE) await db.prepare('UPDATE sessions SET expires_at = ?2 WHERE token_hash = ?1').bind(hash, now + LASTS.parent).run();
  return who;
}

export async function logout(db: Database, token: string | undefined): Promise<void> {
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(await sha256(token)).run();
}
