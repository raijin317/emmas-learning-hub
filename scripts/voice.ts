/* The recorded voice of the website, made by Vbee AIVoice.
   npm run voice:list               what has been recorded and what is still missing. Asks nothing of Vbee.
   npm run voice:try                a few sentences in every voice, in dist/voice-try/index.html, to choose one by ear.
   npm run voice:make               records what is missing. It can be stopped and started again. -- --voice mai-phuong chooses a voice, --lesson <id> takes one lesson.
   npm run voice:fix -- "từ" "tu"   records every line with that word again, written the second way for the voice. Without the second word: the same way again.
   Praise is left out: see scripts/voice/lines.ts. What there is can be heard in dist/voice-check/index.html. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseArgs, parseEnv } from 'node:util';
import { loadLibrary } from './library/load.ts';
import { linesOf, type Line } from './voice/lines.ts';
import { holds, openStore, written } from './voice/store.ts';
import { AT_ONCE, PACE, record, VOICES, VoiceError, type Key } from './voice/vbee.ts';

const { positionals: [command, ...words], values } = parseArgs({ allowPositionals: true, options: { voice: { type: 'string' }, lesson: { type: 'string' }, all: { type: 'boolean' } } });
const { VOICE_ROOT = 'apps/web/public', VOICE_SAY_AS = 'scripts/voice/say-as.json', VOICE_CHECK = 'dist/voice-check', VOICE_LIBRARY, VOICE_PACE } = process.env; // tests use their own
if (VOICE_PACE) Object.assign(PACE, { poll: Number(VOICE_PACE), retry: Number(VOICE_PACE) });
const store = openStore(VOICE_ROOT, VOICE_SAY_AS), letters = (lines: readonly Line[]) => lines.reduce((n, l) => n + l.text.length, 0), count = (n: number) => n.toLocaleString('vi-VN');

function readKey(): Key {
  const own = { ...(existsSync('.dev.vars') ? parseEnv(readFileSync('.dev.vars', 'utf8')) : {}), ...process.env }, { VBEE_APP_ID: appId, VBEE_TOKEN: token } = own;
  if (!appId || !token) throw new Error(`Chưa có khóa Vbee. Mở file .dev.vars ở thư mục gốc và thêm hai dòng:\nVBEE_APP_ID="mã ứng dụng"\nVBEE_TOKEN="token"\nHai mã này lấy ở https://studio.vbee.vn/apps, mục Tích hợp API.`);
  return { appId, token, webhook: own.VBEE_WEBHOOK || 'https://example.com/', api: own.VBEE_API || 'https://api.vbee.vn' };
}
function chosen(): string {
  const id = values.voice ?? store.shelf()?.folder ?? Object.keys(VOICES)[0]!;
  if (!Object.hasOwn(VOICES, id)) throw new Error(`Không có giọng "${id}". Các giọng: ${Object.entries(VOICES).map(([k, v]) => `${k} (${v.name})`).join(', ')}.`);
  return id;
}

/** Records the lines, a few at a time. What is done stays, whatever happens to the rest. */
async function recordAll(voice: string, lines: readonly Line[], onKept: () => void): Promise<{ failed: { line: Line; why: string }[]; stopped: string | null }> {
  const key = readKey(), sayAs = store.sayAs(), waiting = [...lines], failed: { line: Line; why: string }[] = []; let stopped: string | null = null, done = 0, inRow = 0;
  const work = async () => {
    for (let line; !stopped && (line = waiting.shift());) {
      try { store.keep(voice, line.id, await record(key, VOICES[voice]!.code, written(line.text, sayAs))); inRow = 0; if (++done % 25 === 0) { onKept(); console.log(`  ${count(done)} trên ${count(lines.length)} câu`); } }
      catch (error) { failed.push({ line, why: (error as Error).message }); if (error instanceof VoiceError && error.stop) stopped = error.message; else if (++inRow === 5) stopped = `Năm câu liền không đọc được. Câu cuối: ${(error as Error).message}`; }
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work)); onKept();
  return { failed, stopped };
}
function report({ failed, stopped }: Awaited<ReturnType<typeof recordAll>>): void {
  if (stopped) console.error(`\nĐã dừng. ${stopped}\nCác câu đã đọc vẫn được giữ. Chạy lại lệnh này để làm tiếp phần còn thiếu.`);
  else for (const { line, why } of failed) console.error(`  Chưa đọc được "${line.text}": ${why}`);
  if (stopped || failed.length) process.exitCode = 1;
}

/** A page to listen to what there is, in the order of the lesson. */
function writeCheck(voice: string): void {
  const have = store.have(voice), dir = VOICE_CHECK, from = relative(dir, join(VOICE_ROOT, 'voice', voice)).replaceAll('\\', '/'), safe = (x: string) => x.replaceAll('&', '&amp;').replaceAll('<', '&lt;'); mkdirSync(dir, { recursive: true });
  const rows = lines.filter(l => have.has(l.id)).map((l, i) => `<li><button data-src="${from}/${l.id}.mp3?${Date.now()}">${i + 1}. ${safe(l.text)}</button></li>`);
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Nghe kiểm tra giọng ${VOICES[voice]!.name}</title><style>body{font:18px system-ui;max-width:44em;margin:2em auto;padding:0 1em}ul{list-style:none;padding:0}button{font:inherit;width:100%;text-align:left;padding:.6em .8em;margin:.15em 0;border:1px solid #bcd;border-radius:.6em;background:#fff;cursor:pointer}.on{background:#d8f0d0}#all{background:#2f7d3b;color:#fff;width:auto}</style><h1>Giọng ${VOICES[voice]!.name}: ${count(rows.length)} câu</h1><p>Bấm vào một câu để nghe. Câu nào sai, hãy ghi lại số của câu đó.</p><button id="all">Nghe lần lượt từ câu đang chọn</button><ul>${rows.join('')}</ul><script>const p=new Audio(),b=[...document.querySelectorAll('li button')];let at=0,go=false;const play=i=>{if(!b[i])return;b[at].classList.remove('on');at=i;b[i].classList.add('on');b[i].scrollIntoView({block:'nearest'});p.src=b[i].dataset.src;p.play()};b.forEach((x,i)=>x.onclick=()=>{go=false;play(i)});document.getElementById('all').onclick=()=>{go=!go;if(go)play(at);else p.pause()};p.onended=()=>{if(go)setTimeout(()=>go&&play(at+1),500)}</script>`);
  console.log(`Nghe từng câu: mở file ${join(dir, 'index.html')}`);
}

const library = loadLibrary(VOICE_LIBRARY), lines = linesOf(library, values.lesson).filter(l => !l.praise);
try {
  if (values.lesson && !lines.length) throw new Error(`Không có bài "${values.lesson}", hoặc bài đó không đọc bằng tiếng Việt.`);
  if (command === 'list') {
    const voice = chosen(), have = store.have(voice), missing = lines.filter(l => !have.has(l.id)), known = new Set(linesOf(library).map(l => l.id));
    if (values.all) for (const l of missing) console.log(`${l.lesson || 'website'}\t${l.text}`);
    console.log(`Giọng ${VOICES[voice]!.name}: ${count(lines.length)} câu, ${count(letters(lines))} ký tự.\nĐã có bản đọc: ${count(lines.length - missing.length)} câu. Còn thiếu: ${count(missing.length)} câu, ${count(letters(missing))} ký tự.`);
    const old = [...have].filter(id => !known.has(id)).length; if (old) console.log(`Có ${count(old)} bản đọc không còn bài nào dùng.`);
  } else if (command === 'try') {
    const key = readKey(), sample = 'Con nghe vần mới nhé. i, ê, mờ, yêm. ơ, hỏi, ở. Bé đi máy bay. Bà và bé ở nhà, mẹ nấu cơm. Giỏi quá, con làm đúng rồi!', dir = 'dist/voice-try', made: string[] = []; mkdirSync(dir, { recursive: true });
    for (const [id, v] of Object.entries(VOICES)) { try { writeFileSync(`${dir}/${id}.mp3`, await record(key, v.code, sample)); made.push(`<h2>${v.name}</h2><audio controls src="${id}.mp3"></audio><p>Chọn giọng này: <code>npm.cmd run voice:make -- --voice ${id}</code></p>`); console.log(`  ${v.name}`); } catch (error) { if (error instanceof VoiceError && error.stop) throw error; console.error(`  ${v.name}: ${(error as Error).message}`); } }
    writeFileSync(`${dir}/index.html`, `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Nghe thử giọng đọc</title><body style="font:18px system-ui;max-width:40em;margin:2em auto"><h1>Nghe thử giọng đọc</h1><p>${sample}</p>${made.join('')}`);
    console.log(`Mở file ${dir}/index.html để nghe và chọn giọng.`);
  } else if (command === 'make') {
    const voice = chosen(), now = store.shelf(), have = store.have(voice), missing = lines.filter(l => !have.has(l.id)), { name } = VOICES[voice]!, change = !!now && now.folder !== voice;
    if (!missing.length) { store.publish(voice, name); writeCheck(voice); console.log(`Đủ rồi: cả ${count(lines.length)} câu đã có giọng ${name}.`); }
    else {
      if (change && !values.all) throw new Error(`Website đang dùng giọng ${now.name}. Đổi sang giọng ${name} phải đọc ${count(missing.length)} câu, tốn khoảng ${count(letters(missing))} ký tự của Vbee. Nếu đồng ý, thêm --all vào cuối lệnh.`);
      console.log(`Giọng ${name}: đọc ${count(missing.length)} câu, khoảng ${count(letters(missing))} ký tự.`);
      const result = await recordAll(voice, missing, () => { if (!change) store.publish(voice, name); });
      if (change && lines.every(l => store.have(voice).has(l.id))) store.publish(voice, name); // the old voice stays until the new one can say everything
      report(result); writeCheck(voice); if (!process.exitCode) console.log(`Xong. Website dùng giọng ${name}. Commit và push để đưa lên mạng.`);
    }
  } else if (command === 'fix' && words[0]) {
    const [word, as] = words, voice = chosen(), have = store.have(voice), wrong = lines.filter(l => have.has(l.id) && holds(l.text, word!));
    if (as) store.setSayAs(word!, as);
    if (!wrong.length) console.log(`Chưa có câu nào có "${word}" được đọc.${as ? ' Đã ghi cách viết để dùng cho lần đọc sau.' : ''}`);
    else { console.log(`Đọc lại ${count(wrong.length)} câu có "${word}", khoảng ${count(letters(wrong))} ký tự.`); report(await recordAll(voice, wrong, () => {})); store.publish(voice, VOICES[voice]!.name, true); }
  } else { console.error('Dùng: npm run voice:list, voice:try, voice:make, hoặc voice:fix -- "từ đọc sai" "cách viết để đọc đúng"'); process.exitCode = 1; }
} catch (error) { console.error((error as Error).message); process.exitCode = 1; }
