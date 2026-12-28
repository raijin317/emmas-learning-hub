/* npm run dev: prepares the local database, brings the lessons of library/ into it, then serves the site at http://localhost:8787 the way Cloudflare does.
   Saved changes to the pages are rebuilt; reload to see them. After changing a lesson, run npm run library:sync in another window. */
import { syncLocal } from './library/report.ts';
import { build, openLocal, runTogether, STATE, VITE, VITE_CONFIG, WRANGLER } from './local.ts';

const PORT = process.env.PORT ?? '8787';
build();
const { db, close } = await openLocal();
try { await syncLocal(db); } catch (error) { console.error(`Chưa đồng bộ được bài học: ${(error as Error).message}`); } finally { await close(); }
runTogether(
  { script: VITE, args: ['build', '--watch', '--config', VITE_CONFIG], quiet: true },
  { script: WRANGLER, args: ['dev', '--port', PORT, '--persist-to', STATE, '--show-interactive-dev-session=false'] },
);
console.log(`\nEmma's Learning Hub: http://localhost:${PORT}   (Ctrl+C để dừng)\n`);
