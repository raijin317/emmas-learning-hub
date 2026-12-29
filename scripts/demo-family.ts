/* The made-up family of npm run demo: every lesson added, except those it has removed on the website. */
import { randomInt } from 'node:crypto';
import { createFamily, createParent, createStudent, setPassword } from '../apps/api/src/accounts.ts';
import type { Database } from '../apps/api/src/db.ts';
import { ON_SHELF } from '../apps/api/src/edits.ts';
import { randomCode } from '../apps/api/src/passwords.ts';

const PARENT = { username: 'me.mau', displayName: 'Mẹ Mẫu' };
const KIDS = [{ username: 'bi.mau', name: 'Bi', age: 6, avatar: 'turtle' }, { username: 'na.mau', name: 'Na', age: 5, avatar: 'rabbit' }];
const pin = () => String(randomInt(10_000)).padStart(4, '0');

/** Makes the family, or gives it new passwords. Returns who can sign in, and how. */
export async function demoFamily(db: Database, secret: string): Promise<string[][]> {
  const old = await db.prepare('SELECT id, family_id AS familyId FROM parents WHERE username = ?1').bind(PARENT.username).first<{ id: string; familyId: string }>();
  const familyId = old?.familyId ?? await createFamily(db, 'Nhà Mẫu'), password = randomCode(5), shown = [['Phụ huynh', PARENT.username, password]];
  if (old) await setPassword(db, secret, { role: 'parent', id: old.id, familyId }, password);
  const parentId = old?.id ?? await createParent(db, secret, { ...PARENT, familyId, password });
  for (const kid of KIDS) {
    const known = await db.prepare('SELECT id FROM students WHERE username = ?1 AND family_id = ?2').bind(kid.username, familyId).first<{ id: string }>(), code = pin();
    if (known) await setPassword(db, secret, { role: 'student', id: known.id, familyId }, code);
    const id = known?.id ?? await createStudent(db, secret, { ...kid, familyId, password: code });
    await db.prepare(`INSERT INTO assignments (student_id, lesson_id, assigned_by, assigned_at) SELECT ?2, l.id, ?3, ?4 FROM lessons l WHERE ${ON_SHELF} ON CONFLICT DO NOTHING`).bind(familyId, id, parentId, Date.now()).run();
    shown.push([`Bé ${kid.name}`, kid.username, code]);
  }
  await db.prepare('DELETE FROM login_attempts WHERE username IN (?1, ?2, ?3)').bind(PARENT.username, KIDS[0]!.username, KIDS[1]!.username).run();
  return shown;
}
