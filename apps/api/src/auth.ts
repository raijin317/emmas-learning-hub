/* Sign-in, lock-out and sessions. */
import type { Database } from './db.ts';
import { cleanUsername } from './accounts.ts';
import { hashPassword, randomCode, sameHash, sha256 } from './passwords.ts';

export type Role = 'parent' | 'student';
/** Who is calling. Role and family always come from here, never from what the browser sends. */
export interface Who { role: Role; id: string; familyId: string; name: string; avatar: string | null }

const MINUTE = 60_000, WINDOW = 15 * MINUTE, MAX_ATTEMPTS = 5;
export const SESSION_DAYS = 30;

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
  const hash = await hashPassword(secret, account?.salt ?? 'no-such-account', password); // same work either way, so a stranger cannot tell which names exist
  if (!account || !sameHash(hash, account.hash)) return { ok: false, error: 'wrong-login' };
  if (account.status !== 'active') return { ok: false, error: 'account-locked' };
  const token = randomCode();
  await db.batch([
    db.prepare('INSERT INTO sessions (token_hash, role, user_id, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)').bind(await sha256(token), role, account.id, now, now + SESSION_DAYS * 24 * 60 * MINUTE),
    db.prepare('DELETE FROM login_attempts WHERE (role = ?1 AND username = ?2) OR at < ?3').bind(role, username, now - 24 * 60 * MINUTE),
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?1').bind(now),
  ]);
  return { ok: true, token };
}

/** A locked student or a deleted account loses access at once, because the account is checked on every request. */
export async function whoIs(db: Database, token: string | undefined, now = Date.now()): Promise<Who | null> {
  if (!token) return null;
  return db.prepare(`SELECT 'parent' AS role, p.id, p.family_id AS familyId, p.display_name AS name, NULL AS avatar
      FROM sessions s JOIN parents p ON p.id = s.user_id WHERE s.token_hash = ?1 AND s.role = 'parent' AND s.expires_at > ?2
    UNION ALL SELECT 'student', t.id, t.family_id, t.name, t.avatar
      FROM sessions s JOIN students t ON t.id = s.user_id WHERE s.token_hash = ?1 AND s.role = 'student' AND s.expires_at > ?2 AND t.status = 'active'`)
    .bind(await sha256(token), now).first<Who>();
}

export async function logout(db: Database, token: string | undefined): Promise<void> {
  if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?1').bind(await sha256(token)).run();
}
