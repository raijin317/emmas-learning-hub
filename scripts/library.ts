/* npm run library:validate: checks library/ and changes nothing.
   npm run library:sync: checks, then brings the lessons that pass into the database on this computer.
   npm run library:sync -- --empty: the same, and takes every lesson off when the library has none left.
   Tests give the folder of their own library as the last word. */
import { loadLibrary } from './library/load.ts';
import { isClean, printChecks, syncLocal } from './library/report.ts';
import { openLocal } from './local.ts';

const args = process.argv.slice(2), empty = args.includes('--empty'), [command, folder] = args.filter(a => a !== '--empty');
try {
  if (command === 'validate') {
    const library = loadLibrary(folder);
    printChecks(library, { words: true });
    if (!isClean(library)) process.exitCode = 1;
  } else if (command === 'sync') {
    const { db, close } = await openLocal();
    try { if (!isClean(await syncLocal(db, folder, { empty }))) process.exitCode = 1; } finally { await close(); }
  } else { console.error('Dùng: npm run library:validate hoặc npm run library:sync'); process.exitCode = 1; }
} catch (error) { console.error((error as Error).message); process.exitCode = 1; }
