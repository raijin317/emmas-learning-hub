/* Builds the site and serves it like Cloudflare does, with its own empty database and secret under .wrangler/e2e. */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { randomCode } from '../../apps/api/src/passwords.ts';

const STATE = '.wrangler/e2e', secret = randomCode();
process.env.LOCAL_STATE = STATE;
rmSync(STATE, { recursive: true, force: true });
mkdirSync(STATE, { recursive: true });
writeFileSync(`${STATE}/vars`, `AUTH_SECRET="${secret}"\n`);

const { build, openLocal, runTogether, WRANGLER } = await import('../../scripts/local.ts');
const { createFamily, createParent, createStudent } = await import('../../apps/api/src/accounts.ts');
const { GUESSED_KID, KID, LOCKED_KID, PARENT } = await import('./accounts.ts');
build();
const { db, close } = await openLocal(), familyId = await createFamily(db, 'Nhà Thử');
await createParent(db, secret, { familyId, username: PARENT.username, displayName: PARENT.name, password: PARENT.password });
for (const [i, k] of [KID, LOCKED_KID, GUESSED_KID].entries()) await createStudent(db, secret, { familyId, username: k.username, name: k.name, age: 6, avatar: ['turtle', 'rabbit', 'shrimp'][i]!, password: k.password });
await db.prepare(`UPDATE students SET status = 'locked' WHERE username = ?1`).bind(LOCKED_KID.username).run();
await close();

runTogether({ script: WRANGLER, args: ['dev', '--port', '8788', '--persist-to', STATE, '--env-file', `${STATE}/vars`, '--show-interactive-dev-session=false', '--log-level', 'error'] });
