/* npm run dev: prepares the local database, then serves the site at http://localhost:8787 the way Cloudflare does.
   Saved changes are rebuilt; reload the page to see them. */
import { build, ensureSecret, migrate, runTogether, STATE, VITE, VITE_CONFIG, WRANGLER } from './local.ts';

const PORT = process.env.PORT ?? '8787';
ensureSecret();
build();
migrate();
runTogether(
  { script: VITE, args: ['build', '--watch', '--config', VITE_CONFIG], quiet: true },
  { script: WRANGLER, args: ['dev', '--port', PORT, '--persist-to', STATE, '--show-interactive-dev-session=false'] },
);
console.log(`\nEmma's Learning Hub: http://localhost:${PORT}   (Ctrl+C để dừng)\n`);
