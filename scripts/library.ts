/* npm run library:validate: checks library/ and changes nothing.
   npm run library:sync: checks, then brings the lessons that pass into the database on this computer.
   npm run library:sync -- --empty: the same, and takes every lesson off when the library has none left.
   npm run library:pack: checks, then puts the lessons that pass in dist/library.txt, which goes to Cloudflare with the next deploy. npm run build does this too.
   Tests give the folder of their own library as the last word. */
import { wrap } from '../apps/api/src/deliver.ts';
import { loadLibrary } from './library/load.ts';
import { isClean, printChecks, syncLocal } from './library/report.ts';
import { parcelOf, readMigrations } from './library/sync.ts';
import { openLocal, writeParcel } from './local.ts';

const args = process.argv.slice(2), empty = args.includes('--empty'), [command, folder] = args.filter(a => a !== '--empty');
try {
  if (command === 'validate') {
    const library = loadLibrary(folder);
    printChecks(library, { words: true });
    if (!isClean(library)) process.exitCode = 1;
  } else if (command === 'sync') {
    const { db, close } = await openLocal();
    try { if (!isClean(await syncLocal(db, folder, { empty }))) process.exitCode = 1; } finally { await close(); }
  } else if (command === 'pack') {
    /* A lesson with a problem does not stop a deploy: the website keeps its last good version. */
    const library = loadLibrary(folder), parcel = parcelOf(library);
    printChecks(library);
    if (!parcel.lessons.length) throw new Error('Không có bài nào đạt nên không đóng gói, để không gỡ nhầm bài đang có trên website.');
    writeParcel(wrap(parcel, Date.now(), readMigrations()));
    console.log(`Đã gói ${parcel.lessons.length} bài để đưa lên website cùng lần deploy này.`);
  } else { console.error('Dùng: npm run library:validate, library:sync hoặc library:pack'); process.exitCode = 1; }
} catch (error) { console.error((error as Error).message); process.exitCode = 1; }
