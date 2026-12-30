/* Creating accounts. Used by the scripts now and by the parent pages in Phase 4. */
import { z } from 'zod';
import type { Database } from './db.ts';
import { hashPassword, randomCode } from './passwords.ts';

export const cleanUsername = (text: string) => text.normalize('NFC').trim().toLowerCase();

const username = z.string().transform(cleanUsername).pipe(z.string().regex(/^[a-z0-9._-]{2,30}$/, 'Tên đăng nhập gồm 2–30 chữ không dấu, số, dấu chấm hoặc gạch ngang'));
const name = z.string().trim().min(1, 'Chưa có tên').max(40, 'Tên dài quá 40 chữ');
export const NewParent = z.object({ familyId: z.string().min(1), username, displayName: name, password: z.string().min(6, 'Mật khẩu phụ huynh cần ít nhất 6 ký tự').max(100) });
export const NewStudent = z.object({ familyId: z.string().min(1), username, name, age: z.number('Chưa chọn tuổi').int().min(3).max(15), avatar: z.string().min(1).max(30), password: z.string().min(4, 'Mật khẩu của bé cần ít nhất 4 ký tự').max(100) });

const familyRow = (db: Database, id: string, familyName: string) => db.prepare('INSERT INTO families (id, name, created_at) VALUES (?1, ?2, ?3)').bind(id, name.parse(familyName), Date.now());
const parentRow = (db: Database, id: string, p: { familyId: string; username: string; displayName: string }, salt: string, hash: string) =>
  db.prepare('INSERT INTO parents (id, family_id, username, display_name, password_salt, password_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(id, p.familyId, p.username, p.displayName, salt, hash, Date.now());

export async function createFamily(db: Database, familyName: string): Promise<string> {
  const id = crypto.randomUUID();
  await familyRow(db, id, familyName).run();
  return id;
}

export async function createParent(db: Database, secret: string | undefined, input: z.input<typeof NewParent>): Promise<string> {
  const p = NewParent.parse(input), id = crypto.randomUUID(), salt = randomCode(16);
  await parentRow(db, id, p, salt, await hashPassword(secret, salt, p.password)).run();
  return id;
}

/** The parent account every copy of the site starts with, on this computer and online, without anything to set up. It manages its own family, like any parent.
    The owner asked for the password to be written here (2026-12-30). It counts until another one is chosen on the website. */
export const ADMIN = { username: 'emma.admin', password: 'Abcd1234$', displayName: 'Admin', family: 'Gia đình' };
/** Marks a password that was chosen on the website. */
const CHOSEN = 'chosen-';
export const hasDefaultPassword = (role: 'parent' | 'student', username: string, salt: string) => role === 'parent' && username === ADMIN.username && !salt.startsWith(CHOSEN);
/** Makes that account when it is missing. */
export async function ensureAdmin(db: Database): Promise<void> {
  if (await db.prepare('SELECT 1 FROM parents WHERE username = ?1').bind(ADMIN.username).first()) return;
  const familyId = crypto.randomUUID();
  try { await db.batch([familyRow(db, familyId, ADMIN.family), parentRow(db, crypto.randomUUID(), { ...ADMIN, familyId }, 'default', 'default')]); }
  catch (error) { if (!/UNIQUE/.test(String(error))) throw error; } // another request made it a moment ago, and this one was undone as a whole
}

export class FamilyFull extends Error {}
/** most: how many children the family may have. The database counts while it writes, so many requests at once cannot get past it. */
export async function createStudent(db: Database, secret: string | undefined, input: z.input<typeof NewStudent>, most = 1000): Promise<string> {
  const s = NewStudent.parse(input), id = crypto.randomUUID(), salt = randomCode(16), now = Date.now();
  const r = await db.prepare(`INSERT INTO students (id, family_id, name, age, age_updated_at, avatar, username, password_salt, password_hash, created_at)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?5 WHERE (SELECT count(*) FROM students WHERE family_id = ?2) < ?10`).bind(id, s.familyId, s.name, s.age, now, s.avatar, s.username, salt, await hashPassword(secret, salt, s.password), most).run();
  if (!r.meta.changes) throw new FamilyFull();
  return id;
}

/** Sets a new password and signs the account out everywhere. Returns false when the family has no such account. */
export async function setPassword(db: Database, secret: string | undefined, who: { role: 'parent' | 'student'; id: string; familyId: string }, password: string): Promise<boolean> {
  const { role, id, familyId } = who, table = role === 'parent' ? 'parents' : 'students', clean = (role === 'parent' ? NewParent : NewStudent).shape.password.parse(password), salt = CHOSEN + randomCode(16);
  const [updated] = await db.batch([
    db.prepare(`UPDATE ${table} SET password_salt = ?1, password_hash = ?2 WHERE id = ?3 AND family_id = ?4`).bind(salt, await hashPassword(secret, salt, clean), id, familyId),
    db.prepare(`DELETE FROM sessions WHERE role = ?1 AND user_id IN (SELECT id FROM ${table} WHERE id = ?2 AND family_id = ?3)`).bind(role, id, familyId),
  ]);
  return updated!.meta.changes > 0;
}
