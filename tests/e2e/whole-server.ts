/* A second site for whole.spec.ts, with its own database and its own library folder under .wrangler/whole. The pages were already built by server.ts. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { randomCode } from '../../apps/api/src/passwords.ts';
import { SAMPLES } from '../helpers/samples.ts';
import { WHOLE, WHOLE_HOME } from './accounts.ts';

const secret = randomCode();
process.env.LOCAL_STATE = WHOLE.state;
rmSync(WHOLE.state, { recursive: true, force: true });
mkdirSync(WHOLE.state, { recursive: true });
writeFileSync(`${WHOLE.state}/vars`, `AUTH_SECRET="${secret}"\n`);
cpSync(SAMPLES, WHOLE.library, { recursive: true });

const { openLocal, runTogether, WRANGLER } = await import('../../scripts/local.ts');
const { createFamily, createParent, createStudent } = await import('../../apps/api/src/accounts.ts');
const { syncLocal } = await import('../../scripts/library/report.ts');
const { db, close } = await openLocal(), { parent, kids } = WHOLE_HOME, familyId = await createFamily(db, 'Nhà Sen');
await syncLocal(db, WHOLE.library);
await createParent(db, secret, { familyId, username: parent.username, displayName: parent.name, password: parent.password });
for (const k of kids) await createStudent(db, secret, { familyId, ...k });
await close();
runTogether({ script: WRANGLER, args: ['dev', '--port', String(WHOLE.port), '--persist-to', WHOLE.state, '--env-file', `${WHOLE.state}/vars`, '--show-interactive-dev-session=false', '--log-level', 'error'] });
