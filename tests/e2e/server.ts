/* Builds the site and serves it like Cloudflare does, with its own database, the sample lessons and its own secret under .wrangler/e2e. */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { randomCode } from '../../apps/api/src/passwords.ts';

const STATE = '.wrangler/e2e', secret = randomCode();
process.env.LOCAL_STATE = STATE;
rmSync(STATE, { recursive: true, force: true });
mkdirSync(STATE, { recursive: true });
writeFileSync(`${STATE}/vars`, `AUTH_SECRET="${secret}"\n`);

const { build, openLocal, runTogether, WRANGLER } = await import('../../scripts/local.ts');
const { createFamily, createParent, createStudent } = await import('../../apps/api/src/accounts.ts');
const { SAMPLES } = await import('../helpers/samples.ts');
const { loadLibrary } = await import('../../scripts/library/load.ts');
const { applySync, planSync } = await import('../../scripts/library/sync.ts');
const { GUESSED_KID, HOMES, KID, LEARNERS, LOCKED_KID, NEW_KID, PARENT } = await import('./accounts.ts');
build();
const { db, close } = await openLocal(), familyId = await createFamily(db, 'Nhà Thử');
await applySync(db, await planSync(db, loadLibrary(SAMPLES)));
await createParent(db, secret, { familyId, username: PARENT.username, displayName: PARENT.name, password: PARENT.password });
const ids: string[] = [];
for (const [i, k] of [KID, LOCKED_KID, GUESSED_KID, NEW_KID].entries()) ids.push(await createStudent(db, secret, { familyId, username: k.username, name: k.name, age: 6, avatar: ['turtle', 'rabbit', 'frog', 'duck'][i]!, password: k.password }));
const schoolId = await createFamily(db, 'Lớp Thử'); // nobody signs in as the parent here
await createParent(db, secret, { familyId: schoolId, username: 'lop.thu', displayName: 'Lớp Thử', password: randomCode() });
for (const k of LEARNERS) ids.push(await createStudent(db, secret, { familyId: schoolId, username: k.username, name: k.name, age: 6, avatar: 'turtle', password: k.password }));
await db.prepare(`INSERT INTO assignments (student_id, lesson_id, assigned_by, assigned_at) SELECT s.id, l.id, p.id, 1 FROM students s JOIN parents p ON p.family_id = s.family_id JOIN lessons l WHERE s.username NOT IN (?1, ?2, ?3)`).bind(NEW_KID.username, LOCKED_KID.username, GUESSED_KID.username).run();
await db.prepare(`UPDATE students SET status = 'locked' WHERE username = ?1`).bind(LOCKED_KID.username).run();
for (const { parent, kids } of HOMES) {
  const id = await createFamily(db, 'Nhà Sen');
  await createParent(db, secret, { familyId: id, username: parent.username, displayName: parent.name, password: parent.password });
  for (const k of kids) await createStudent(db, secret, { familyId: id, ...k });
}
await close();

runTogether({ script: WRANGLER, args: ['dev', '--port', '8788', '--persist-to', STATE, '--env-file', `${STATE}/vars`, '--show-interactive-dev-session=false', '--log-level', 'error'] });
