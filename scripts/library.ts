/* npm run library:validate: checks library/ and changes nothing.
   npm run library:sync: checks, then brings the lessons that pass into the database on this computer.
   Tests give the folder of their own library as the last word. */
import { loadLibrary } from './library/load.ts';
import { isClean, printChecks, syncLocal } from './library/report.ts';
import { openLocal } from './local.ts';

const [command, folder] = process.argv.slice(2);
try {
  if (command === 'validate') {
    const library = loadLibrary(folder);
    printChecks(library, { words: true });
    if (!isClean(library)) process.exitCode = 1;
  } else if (command === 'sync') {
    const { db, close } = await openLocal();
    try { if (!isClean(await syncLocal(db, folder))) process.exitCode = 1; } finally { await close(); }
  } else { console.error('Dùng: npm run library:validate hoặc npm run library:sync'); process.exitCode = 1; }
} catch (error) { console.error((error as Error).message); process.exitCode = 1; }
