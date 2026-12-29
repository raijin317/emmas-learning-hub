/* npm run demo: a made-up family on this computer, with every lesson added, to try the site with. Lessons it has removed on the website stay removed.
   The passwords are random, shown once and stored nowhere. Running it again gives new ones. */
import { demoFamily } from './demo-family.ts';
import { syncLocal } from './library/report.ts';
import { openLocal } from './local.ts';

const { db, secret, close } = await openLocal();
try {
  await syncLocal(db);
  const shown = await demoFamily(db, secret!);
  console.log('\nGia đình mẫu, chỉ có trên máy này. Mật khẩu chỉ hiện một lần; chạy lại lệnh này để có mật khẩu mới.');
  for (const [who, username, code] of shown) console.log(`  ${who!.padEnd(10)} tên đăng nhập ${username!.padEnd(8)} mật khẩu ${code}`);
} catch (error) { console.error((error as Error).message); process.exitCode = 1; } finally { await close(); }
