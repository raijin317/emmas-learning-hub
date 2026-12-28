/* npm run create-parent: adds a family and a parent account to the copy on this computer. The password is typed, never passed as an argument. */
import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { ZodError } from 'zod';
import { createFamily, createParent } from '../apps/api/src/accounts.ts';
import { openLocal } from './local.ts';

let hidden = false;
const output = new Writable({ write(chunk, _encoding, done) { if (!hidden) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator]();
async function ask(question: string, secret = false): Promise<string> {
  process.stdout.write(question);
  hidden = secret;
  const { value, done } = await lines.next();
  hidden = false;
  if (secret || !process.stdin.isTTY) process.stdout.write('\n');
  if (done) throw new Error('Đã dừng, chưa tạo gì.');
  return secret ? value : value.trim(); // a password is kept exactly as typed, the same as when signing in
}

const { db, secret, close } = await openLocal();
try {
  const { results: families } = await db.prepare('SELECT id, name FROM families ORDER BY created_at').all<{ id: string; name: string }>();
  families.forEach((f, i) => console.log(`  ${i + 1}. ${f.name}`));
  const answer = await ask(families.length ? 'Số của gia đình có sẵn, hoặc tên gia đình mới: ' : 'Tên gia đình: ');
  const existing = /^\d+$/.test(answer) ? families[Number(answer) - 1] : families.find(f => f.name.toLowerCase() === answer.toLowerCase());
  if (/^\d+$/.test(answer) && !existing) throw new Error('Không có gia đình số này.');
  const displayName = await ask('Tên hiển thị của phụ huynh (ví dụ Mẹ Lan): ');
  const username = await ask('Tên đăng nhập (chữ không dấu, số): ');
  const password = await ask('Mật khẩu, ít nhất 6 ký tự (không hiện khi gõ): ', true);
  if (password !== await ask('Gõ lại mật khẩu: ', true)) throw new Error('Hai lần gõ không giống nhau.');
  const familyId = existing?.id ?? await createFamily(db, answer);
  try { await createParent(db, secret, { familyId, displayName, username, password }); }
  catch (error) { if (!existing) await db.prepare('DELETE FROM families WHERE id = ?1').bind(familyId).run(); throw error; }
  console.log(`Đã tạo tài khoản phụ huynh "${username.toLowerCase()}" trong gia đình "${existing?.name ?? answer}".`);
} catch (error) {
  const text = error instanceof ZodError ? error.issues.map(i => i.message).join('. ') : String((error as Error).message);
  console.error(`Chưa tạo được: ${/UNIQUE/.test(text) ? 'tên đăng nhập này đã có người dùng.' : text}`);
  process.exitCode = 1;
} finally { rl.close(); await close(); }
