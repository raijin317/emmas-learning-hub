/* The recorded voice: which lines are recorded, and the commands, against a server that answers the way the documentation of Vbee says. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { lineId, rhymeAlone, rhymeWhole, sentencesOf, spokenForm } from '../apps/web/src/learn/spoken.ts';
import { stepsOf } from '../apps/web/src/learn/steps.ts';
import { SAMPLES as SETTINGS } from '../apps/web/src/parent/samples.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { linesOf } from '../scripts/voice/lines.ts';
import { framesOf, hzOf, lastPart, louder } from '../scripts/voice/mp3.ts';
import { holds, written } from '../scripts/voice/store.ts';
import { askFor, kindOf, takeFor, VOICES } from '../scripts/voice/vbee.ts';
import { SAMPLES } from './helpers/samples.ts';
import { reviewLesson, testLesson } from './helpers/sheets.ts';

describe('what is said', () => {
  test('signs become words, every word is read whole, and "iê" is written the way voices know', () => {
    for (const [text, said] of [['3 + 2 = 5', '3 cộng 2 bằng 5'], ['ở', 'ở'], ['ổ', 'ổ'], ['i, ê, mờ, iêm', 'i, ê, mờ, yêm'], ['Con đã học xong vần "iết"!', 'Con đã học xong vần "yết"!'], ['kiếm, tiên', 'kiếm, tiên'], ['Bà ở nhà.', 'Bà ở nhà.'], ['máy bay', 'máy bay']]) expect(spokenForm(text!, 'vi-VN')).toBe(said);
    expect(spokenForm({ text: '5', speech: 'số năm' }, 'vi-VN')).toBe('số năm'); expect(spokenForm('3 + 2', 'en-US')).toBe('3 plus 2');
  });
  test('a rhyme without its tone and the name of a letter are written the way voices read them right', () => {
    for (const [text, said] of [['Từ này có vần âp.', 'Từ này có vần ấp.'], ['Từ nào có vần oach?', 'Từ nào có vần oách?'], ['Từ này có vần iêc.', 'Từ này có vần yếc.'], ['Vần ac có chữ a đứng trước chữ c.', 'Vần ác có chữ a đứng trước chữ cờ.'], ['Vần êch có chữ ê đứng trước hai chữ ch.', 'Vần ếch có chữ ê đứng trước hai chữ cờ hờ.'], ['Vần oanh có chữ n và chữ h đứng cuối.', 'Vần oanh có chữ n và chữ hờ đứng cuối.'], ['Vần anh có chữ a đứng trước hai chữ nh.', 'Vần anh có chữ a đứng trước hai chữ nờ hờ.']]) expect(spokenForm(text!, 'vi-VN')).toBe(said);
    for (const text of ['Từ này có vần an.', 'Con đọc thật chậm: cốc.', 'Con nhìn kỹ từng chữ trong câu nhé.', 'Chữ hoa, chữ thường, chữ to.']) expect(spokenForm(text, 'vi-VN')).toBe(text); expect(spokenForm('at, up', 'en-US')).toBe('at, up');
    expect(linesOf(loadLibrary()).map(l => l.text).filter(t => /(?<![\p{L}\p{M}])[aăâeêioôơuưy]+(ch|[cpt])(?![\p{L}\p{M}])|chữ ([cpth]|[cn]h)(?!\p{L})/u.test(t))).toEqual([]);
  });
  test('a line is cut into its sentences', () => {
    expect(sentencesOf('Bé thổi còi. Đúng rồi! Con xếp "Bài 1: ia" nhé.', 'vi-VN')).toEqual(['Bé thổi còi.', 'Đúng rồi!', 'Con xếp "Bài 1: ia" nhé.']); expect(sentencesOf('Bé có cá... nhỏ.', 'vi-VN')).toEqual(['Bé có cá... nhỏ.']); expect(sentencesOf('ở', 'vi-VN')).toEqual(['ở']);
  });
  test('the name of a recording forgives capitals, spaces and a last full stop, but not a question or another mark', () => {
    expect(new Set(['Bà ở nhà.', 'bà  ở nhà', ' Bà ở nhà'].map(lineId)).size).toBe(1); expect(new Set(['đúng rồi', 'Đúng rồi!', 'Đúng rồi?', 'ma', 'má', 'mà', 'mả', 'mã', 'mạ'].map(lineId)).size).toBe(9);
  });
  test('every line of the library has a name of its own', () => {
    const lines = linesOf(loadLibrary()), texts = lines.map(l => l.text); expect(lines.length).toBeGreaterThan(1000); expect(new Set(lines.map(l => l.id)).size).toBe(lines.length);
    for (const line of ['Đúng rồi!', 'ở', 'máy bay', 'i, ê, mờ, yêm']) expect(texts.map(t => t.toLowerCase()), line).toContain(line.toLowerCase());
    expect(texts.filter(t => /undefined|null|NaN|\[object/.test(t))).toEqual([]);
  });
  test('praise is marked, unless a lesson also says it in another place; one lesson can be asked for', () => {
    const library = loadLibrary(), all = linesOf(library), of = (text: string) => all.find(l => l.id === lineId(text)); for (const text of ['Đúng rồi!', 'Con đã về đích rồi!', 'Con đã học xong vần ia và vần oa!']) expect(of(text), text).toMatchObject({ praise: true });
    for (const text of ['Con nghe vần mới.', 'mía', 'i, a, ia', 'Bé vẽ tòa nhà.', 'Từ này có vần ia.', 'Nhà bà có gì?', 'Con chạm vào chỗ sáng để nghe tên nhé.']) expect(of(text), text).toMatchObject({ praise: false });
    const one = linesOf(library, 'vi-pre-book2-01'); expect(one.length).toBeGreaterThan(60); expect(one.length).toBeLessThan(120); expect(one.every(l => l.lesson === 'vi-pre-book2-01' && all.some(x => x.id === l.id))).toBe(true); expect(linesOf(library, 'nothing')).toEqual([]); expect(linesOf(library, '').map(l => l.text)).toEqual(SETTINGS.map(([text]) => text)); expect(linesOf(library, '').length).toBeLessThan(15);
  });
  test('only the card of a rhyme is spelt: the same rhyme in an exercise, and every word, is read whole', () => {
    expect(spokenForm(rhymeAlone({ text: 'ua' }), 'vi-VN')).toBe('u, a, ua'); expect(['ua', 'iêm', 'iêt', 'ach'].map(r => spokenForm(rhymeWhole(r), 'vi-VN'))).toEqual(['ua', 'yêm', 'yết', 'ách']);
    const library = loadLibrary(), cards = new Set(library.lessons.flatMap(l => l.lesson!.stops.flatMap(s => s.activities.flatMap(a => (a.type === 'rhyme-cards' ? a.rhymes.map(r => lineId(spokenForm(rhymeAlone(r), 'vi-VN'))) : [])))));
    const spelt = linesOf(library).filter(l => kindOf(l.text) === 'spelt'); expect(spelt.length).toBeGreaterThan(100); expect(spelt.filter(l => !cards.has(l.id)).map(l => l.text)).toEqual([]);
  });
  test('greetings, titles and introductions are only written', () => {
    const library = loadLibrary(), lines = linesOf(library).filter(l => !l.praise).map(l => l.text), never = /^(xin chào|chào (con|bé|các)|hôm nay (mình|con)|mình (đi|học|dừng)|đường này|tiếp theo|sắp về|bài \d+)/i; expect(lines.filter(t => never.test(t))).toEqual([]);
    const first = library.lessons.find(l => l.id === 'vi-pre-book2-02')!.lesson!, [step] = stepsOf(first.stops[0]!); expect(step!.ask).toBe('Hôm nay mình học vần ua và vần ưa. Con chạm vào chỗ sáng để nghe tên nhé.'); expect(step!.say.map(x => spokenForm(x, 'vi-VN'))).toEqual(['Con chạm vào chỗ sáng để nghe tên nhé.']); // seen whole, read in part
  });
  test('what a child reads is told apart from what tells the child what to do', () => {
    const all = linesOf(loadLibrary()), of = (text: string) => all.find(l => l.id === lineId(text));
    for (const text of ['mía', 'chìa khóa', 'i, a, ia', 'ở', 'Bà chia mía cho bé.', 'Bé vẽ tòa nhà.', 'Nhà bà có lọ hoa to.', 'bốn quả ổi']) expect(of(text), text).toMatchObject({ reading: true });
    for (const text of ['Con nghe vần mới.', 'Từ này có vần ia.', 'Nhà bà có gì?', 'Con kéo vần để có từ đĩa nhé.', 'Con đọc thật chậm: cua.', 'gh đứng trước i, e, ê.']) expect(of(text), text).toMatchObject({ reading: false }); // the rule begins with a small letter and still is no sentence to read along with
    expect(linesOf(loadLibrary(SAMPLES)).find(l => l.text.startsWith('đi: '))).toMatchObject({ reading: false }); // what a new word means
    for (const l of linesOf(loadLibrary(), 'vi-pre-book2-01')) expect(l.reading, l.text).toBe(of(l.text)!.reading);
  });
  test('worksheets: every word that can be made is read, and a test only says that there is one more try', () => {
    const library = loadLibrary(SAMPLES), ferry = library.lessons.find(l => l.id === 'vi-pre-ferry')!, of = (lesson: typeof ferry.lesson) => linesOf({ ...library, lessons: [{ ...ferry, id: lesson!.id, lesson }] }, lesson!.id), review = of(reviewLesson(ferry.lesson!)), exam = of(testLesson(ferry.lesson!)).map(l => l.text);
    for (const text of ['gà', 'mái', 'gà mái', 'ghế', 'báo', 'dẫu', 'Gấu to', 'hái táo.', 'Gấu to hái táo.', 'Con nhìn hình vừa hiện ra ở dưới nhé.', 'Con nhìn lại hình thứ hai nhé.', 'Con xem chữ ngay sau ô trống nhé.']) expect(review.find(l => l.id === lineId(text)), text).toMatchObject({ praise: false });
    for (const text of ['Gấu to hái táo.', 'Gấu to', 'gà mái']) expect(review.find(l => l.id === lineId(text))!.reading, text).toBe(true); expect(review.find(l => l.text.startsWith('Con nối'))!.reading).toBe(false);
    expect(exam).toContain('Chưa đúng.'); expect(exam).toContain('Con thử lại một lần nữa nhé.'); expect(exam).toContain('Đây là đáp án đúng.'); expect(exam.filter(t => /vừa hiện ra|hình thứ hai|ngay sau ô trống/.test(t))).toEqual([]); expect(review.map(l => l.text)).not.toContain('Chưa đúng.');
  });
  test('a word is replaced only where it stands alone', () => {
    expect(written('Máy bay, bay cao, bays.', { bay: 'bây' })).toBe('Máy bây, bây cao, bays.'); expect(holds('Bé đi máy bay.', 'máy bay')).toBe(true); expect(holds('Bé có bánh', 'bán')).toBe(false); expect(written('a $& b', { a: '$&' })).toBe('$& $& b');
  });
});

/** Frames of 24 ms the way an mp3 of 64 kbps, 48 kHz and one channel has them. '#' is a sound, '.' is silence; the byte 10 of a frame tells them apart. */
const mp3 = (plan: string) => Buffer.concat([...plan].map((c, i) => { const f = Buffer.alloc(192); f.set([0xff, 0xfb, 0x54, 0xc0]); f[191] = i; if (c === '#') for (const g of [32 + 18, 32 + 18 + 59]) { f[(g + 11) >> 3]! |= 1 << (7 - ((g + 11) & 7)); for (const k of [0, 2]) f[(g + 21 + k) >> 3]! |= 1 << (7 - ((g + 21 + k) & 7)); } return f; }));
const planOf = (b: Uint8Array) => framesOf(b)!.map(f => (f.silent ? '.' : '#')).join(''), gainOf = (b: Uint8Array, g = 32 + 18 + 21) => Array.from({ length: 8 }, (_, k) => (b[(g + k) >> 3]! >> (7 - ((g + k) & 7))) & 1).reduce((x, y) => x * 2 + y, 0);
const TWICE = `...##########${'.'.repeat(30)}########${'.'.repeat(20)}`;
/** The same with one second of sound in 24 000 samples, as the better voice has it. */
const mp3Of24 = Buffer.concat(Array.from({ length: 20 }, () => { const f = Buffer.alloc(192); f.set([0xff, 0xf3, 0x84, 0xc0]); f[6] = 0xff; return f; }));
describe('how a line is recorded', () => {
  test('the better voice reads only when it is asked for, only what a child reads, and only where there is one', () => {
    expect(takeFor(VOICES['mai-phuong']!, true)).toMatchObject({ code: 'hn_female_maiphuong_vdts_48k-fhg', cost: 1, better: false });
    expect(takeFor(VOICES['mai-phuong']!, true, true)).toMatchObject({ name: 'Mai Phương', code: 'hn_female_maiphuong_full_24k-pre', hz: 24000, cost: 3, better: true }); expect(takeFor(VOICES['mai-phuong']!, false, true)).toMatchObject({ code: 'hn_female_maiphuong_vdts_48k-fhg', hz: 22050, cost: 1, better: false });
    expect(takeFor(VOICES['ngoc-huyen']!, true, true)).toMatchObject({ code: VOICES['ngoc-huyen']!.code, cost: 1, better: false }); for (const v of Object.values(VOICES)) expect(v.pro?.hz).not.toBe(v.hz); expect([hzOf(mp3('.#.')), hzOf(mp3Of24), hzOf(Buffer.from('<html>'))]).toEqual([48000, 24000, null]);
  });
  test('nothing on the website asks the browser to read', () => {
    const files = readdirSync('apps/web/src', { recursive: true, encoding: 'utf8' }).filter(f => /\.(tsx?|js)$/.test(f)); expect(files.length).toBeGreaterThan(20); expect(files.filter(f => /speechSynthesis|SpeechSynthesis/.test(readFileSync(join('apps/web/src', f), 'utf8')))).toEqual([]);
  });
  test('everything is read at 0.8, the speed the parents chose; only the sentences a child reads are slower', () => {
    for (const reading of [true, false]) { expect(askFor('có', { reading })).toMatchObject({ text: 'có.', speed: .8, second: false, alone: true }); expect(askFor('chìa khóa', { reading })).toMatchObject({ text: 'chìa khóa.', speed: .8 }); expect(askFor('ơ, hỏi, ở', { reading })).toMatchObject({ text: 'ơ, hỏi, ở.', speed: .8, alone: false }); }
    expect(askFor('tổ.', { reading: true })).toMatchObject({ text: 'tổ.', speed: .8, alone: true }); expect(askFor('Bé hát.', { reading: true })).toMatchObject({ text: 'Bé hát.', speed: .65, alone: false }); // the last piece of a sentence, and a sentence
    for (const text of ['Bà chia mía cho bé.', 'bốn quả ổi']) expect(askFor(text, takeFor(VOICES['mai-phuong']!, true))).toMatchObject({ text, speed: .65 });
    for (const text of ['Bé hát.', 'Bà chia mía cho bé.', 'Bài 1: ia, oa', 'con chuồn chuồn']) expect(askFor(text)).toMatchObject({ text, speed: .8, second: false, alone: false });
    expect(askFor('có', VOICES['ngoc-lan'])).toMatchObject({ text: 'có, có.', second: true }); expect(askFor('Bé hát.', VOICES['ngoc-lan'])).toMatchObject({ text: 'Bé hát.', second: false }); // a voice that clips single words
  });
  test('only the second time is kept, with a little silence around it', () => {
    const b = mp3(TWICE); expect(planOf(b)).toBe(TWICE); const kept = lastPart(b)!; expect(planOf(kept)).toBe(`....########${'.'.repeat(10)}`); expect(kept[4 * 192 + 191]).toBe(43); // the frames of the second time, not of the first
    expect(lastPart(mp3('..####...####...'))).toBeNull(); expect(lastPart(mp3(`${'.'.repeat(30)}####...`))).toBeNull(); expect(lastPart(Buffer.from('<html>'.repeat(200)))).toBeNull();
    const label = Buffer.concat([Buffer.from([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 5, 1, 2, 3, 4, 5]), b]); expect(planOf(label)).toBe(TWICE);
  });
  test('louder changes the loudness of sounds and nothing else', () => {
    const b = mp3('.#.'), out = louder(b, 2); expect(gainOf(b, 192 * 8 + 32 + 18 + 21)).toBe(160); for (const g of [0, 59]) expect(gainOf(out, 192 * 8 + 32 + 18 + 21 + g)).toBe(162); expect(planOf(out)).toBe('.#.'); expect([...out].filter((x, i) => x !== b[i])).toHaveLength(2); expect(gainOf(louder(b, 200), 192 * 8 + 32 + 18 + 21)).toBe(255);
  });
});

describe('the commands', () => {
  const MP3 = mp3(TWICE);
  let server: Server, api: string, root: string, asked: { text: string; app: string; voiceCode: string; mode: string; webhookUrl: string; speed: number; sampleRate: number }[] = [], answer: (n: number, voiceCode: string) => { status: number; json: object } | null = () => null, sound: Buffer = MP3, better: Buffer = mp3Of24, atOnce = 0, most = 0;
  beforeAll(async () => {
    const polls = new Map<string, number>(), KEYS: Record<string, string> = { app: 'Bearer secret', 'pro-app': 'Bearer pro-secret' };
    server = createServer((q, r) => {
      const send = (status: number, json: object) => { r.writeHead(status, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(json)); };
      if (q.url!.startsWith('/sound/')) { r.writeHead(200); r.end(q.url!.endsWith('pro') ? better : sound); return; }
      const app = String(q.headers['app-id']); if (!KEYS[app] || q.headers.authorization !== KEYS[app]) { send(401, { error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }); return; }
      if (q.method === 'GET') { const id = q.url!.split('/').at(-1)!, n = (polls.get(id) ?? 0) + 1; polls.set(id, n); if (n === 1) send(400, { error: { code: 'BAD_REQUEST', message: 'Request is not found' } }); else if (n === 2) send(200, { requestId: id, status: 'PROCESSING' }); else { atOnce--; send(200, { requestId: id, status: 'COMPLETED', audioLink: `${api}/sound/${id}` }); } return; }
      let body = ''; q.on('data', d => { body += d; }); q.on('end', () => {
        const wanted = JSON.parse(body) as (typeof asked)[number], wrong = answer(asked.length, wanted.voiceCode); if (wrong) { send(wrong.status, wrong.json); return; }
        asked.push({ ...wanted, app }); most = Math.max(most, ++atOnce); send(200, { requestId: `r${Math.random().toString(36).slice(2)}${/-pre$/.test(wanted.voiceCode) ? '-pro' : ''}`, status: 'PROCESSING' });
      });
    });
    await new Promise<void>(ok => { server.listen(0, '127.0.0.1', ok); }); api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => { server.close(); });
  beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'emma-voice-')); asked = []; answer = () => null; sound = MP3; better = mp3Of24; atOnce = most = 0; return () => { rmSync(root, { recursive: true, force: true }); }; });
  const run = (args: string[], more: Record<string, string> = {}) => new Promise<{ code: number | null; out: string }>(ok => {
    const p = spawn(process.execPath, ['scripts/voice.ts', ...args], { env: { ...process.env, VOICE_ROOT: root, VOICE_CHECK: join(root, 'check'), VOICE_SAY_AS: join(root, 'say-as.json'), VOICE_LIBRARY: SAMPLES, VOICE_PACE: '1', VBEE_APP_ID: 'app', VBEE_TOKEN: 'secret', VBEE_PRO_APP_ID: '', VBEE_PRO_TOKEN: '', VBEE_API: api, ...more } });
    let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('close', code => { ok({ code, out }); });
  });
  const sent = (l: { text: string }) => askFor(l.text).text, samples = loadLibrary(SAMPLES), lines = linesOf(samples).filter(l => !l.praise && l.lesson), shelf = () => JSON.parse(readFileSync(join(root, 'voice.json'), 'utf8')) as { name: string; folder: string; version: number; lines: string[] };

  test('records everything once, two at a time, and tells the website', async () => {
    const r = await run(['make']); expect(r).toMatchObject({ code: 0 }); expect(r.out).toContain('Xong. Website dùng giọng Ngọc Huyền.'); expect(r.out).not.toContain('secret');
    expect(asked.map(a => a.text).sort()).toEqual(lines.map(sent).sort()); expect(asked.find(a => a.text === 'Bà và bé đi đò.')).toMatchObject({ voiceCode: 'hn_female_ngochuyen_full_48k-fhg', mode: 'async', speed: .65, sampleRate: 44100, outputFormat: 'mp3' }); expect(asked.every(a => !('second' in a))).toBe(true);
    const word = lines.find(l => askFor(l.text).alone)!, kept = (voice: string) => planOf(readFileSync(join(root, `voice/${voice}/${word.id}.mp3`))); expect(kept('ngoc-huyen')).toBe(TWICE); expect(most).toBeLessThanOrEqual(2);
    expect(shelf()).toEqual({ name: 'Ngọc Huyền', folder: 'ngoc-huyen', version: 1, lines: lines.map(l => l.id).sort() }); expect(readdirSync(join(root, 'voice/ngoc-huyen'))).toHaveLength(lines.length);
    /* Nothing is missing now, so nothing is paid for. Another voice costs as much again, so it has to be meant. */
    asked = []; expect((await run(['make'])).out).toContain('Đủ rồi'); expect((await run(['make', '--voice', 'ngoc-lan']))).toMatchObject({ code: 1, out: expect.stringContaining('thêm --all') }); expect(asked).toEqual([]); expect(shelf().folder).toBe('ngoc-huyen');
    /* The whole again, after the way of recording has changed: browsers must fetch it anew. */
    expect((await run(['make', '--again', '--lesson', 'vi-pre-ferry'])).code).toBe(0); expect(asked.length).toBeGreaterThan(20); expect(shelf().version).toBe(2); expect(shelf().lines).toHaveLength(lines.length); asked = [];
    /* A word that sounds wrong is recorded again, written another way. */
    expect((await run(['fix', 'bà', 'bà à'])).code).toBe(0); expect(asked.length).toBeGreaterThan(0); expect(asked.every(a => /bà à/i.test(a.text))).toBe(true); expect(shelf().version).toBe(3);
    asked = []; expect((await run(['make', '--voice', 'ngoc-lan', '--all'])).code).toBe(0); expect(asked).toHaveLength(lines.length); expect(shelf()).toMatchObject({ name: 'Ngọc Lan', folder: 'ngoc-lan' }); expect(kept('ngoc-lan')).toBe(`....########${'.'.repeat(10)}`); expect(asked.some(a => /bà à/i.test(a.text))).toBe(true);
  });
  test('one lesson can be recorded first; the page to check it plays every line, and the rest comes later', async () => {
    const some = linesOf(samples, 'vi-pre-ferry').filter(l => !l.praise); expect(some.length).toBeGreaterThan(20); expect(some.length).toBeLessThan(lines.length);
    expect((await run(['make', '--lesson', 'vi-pre-ferry'])).code).toBe(0); expect(asked).toHaveLength(some.length); expect(asked.map(a => a.text)).not.toContain('Đúng rồi!');
    const files = [...readFileSync(join(root, 'check/index.html'), 'utf8').matchAll(/data-src="([^"?]+)/g)].map(m => m[1]!); expect(files).toHaveLength(some.length); expect(files.every(f => existsSync(join(root, 'check', f)))).toBe(true);
    expect(await run(['make', '--lesson', 'no-such'])).toMatchObject({ code: 1, out: expect.stringContaining('Không có bài "no-such"') }); expect(asked).toHaveLength(some.length);
    expect((await run(['make'])).code).toBe(0); expect(asked).toHaveLength(lines.length); expect(shelf().lines).toHaveLength(lines.length);
  });
  test('without points left it stops, keeps what is done, and goes on later', async () => {
    answer = n => (n >= 10 ? { status: 400, json: { error: { code: 'BAD_REQUEST', message: 'Không đủ credit' } } } : null);
    const r = await run(['make']); expect(r.code).toBe(1); expect(r.out).toContain('Vbee báo hết điểm'); expect(asked).toHaveLength(10); expect(shelf().lines).toHaveLength(10);
    answer = () => null; expect((await run(['make'])).code).toBe(0); expect(asked).toHaveLength(lines.length); expect(shelf().lines).toHaveLength(lines.length); expect((await run(['list'])).out).toContain('Còn thiếu: 0 câu');
  });
  test('a word that comes back without a pause is asked for once more, said one time', async () => {
    sound = mp3('...####...####....'); expect((await run(['make', '--lesson', 'vi-pre-ferry', '--voice', 'ngoc-lan'])).code).toBe(0); const some = linesOf(samples, 'vi-pre-ferry').filter(l => !l.praise), words = some.filter(l => askFor(l.text).alone);
    expect(words.length).toBeGreaterThan(3); expect(asked).toHaveLength(some.length + words.length); expect(asked.map(a => a.text)).toContain(`${words[0]!.text}.`); expect(shelf().lines).toHaveLength(some.length);
  });
  const PRO = 'hn_female_maiphuong_full_24k-pre', BASIC = 'hn_female_maiphuong_vdts_48k-fhg', ferry = linesOf(samples, 'vi-pre-ferry').filter(l => !l.praise), read = ferry.filter(l => l.reading), told = ferry.filter(l => !l.reading), mai = ['make', '--lesson', 'vi-pre-ferry', '--voice', 'mai-phuong', '--pro'];
  const texts = (voiceCode: string) => asked.filter(a => a.voiceCode === voiceCode).map(a => a.text).sort(), points = (some: typeof ferry) => some.reduce((n, l) => n + sent(l).length, 0), vi = (n: number) => n.toLocaleString('vi-VN');
  test('instructions go to the ordinary voice, words and sentences to the better one, and the price says so', async () => {
    const list = await run(['list', '--lesson', 'vi-pre-ferry', '--voice', 'mai-phuong', '--pro']); expect(list.out).toContain(`${vi(points(told) + 3 * points(read))} điểm (chỉ dẫn ${vi(points(told))} ký tự, đọc bài ${vi(points(read))} ký tự x 3)`); expect(asked).toEqual([]);
    expect((await run(mai)).code).toBe(0); expect(read.length).toBeGreaterThan(5); expect(told.length).toBeGreaterThan(5); expect(texts(PRO)).toEqual(read.map(sent).sort()); expect(texts(BASIC)).toEqual(told.map(sent).sort());
    expect(asked.filter(a => a.voiceCode === PRO).every(a => a.sampleRate === 24000 && a.app === 'app')).toBe(true); expect(asked.find(a => a.text === sent(read.find(l => askFor(l.text).alone)!))!.speed).toBe(.8); expect(shelf()).toMatchObject({ name: 'Mai Phương', folder: 'mai-phuong', version: 1 }); expect(shelf().lines).toHaveLength(ferry.length);
    asked = []; expect((await run(mai)).out).toContain('Đủ rồi'); expect(asked).toEqual([]);
  });
  test('words read by the ordinary voice before are read again by the better one; instructions are not paid for twice', async () => {
    better = sound; expect(await run(mai)).toMatchObject({ code: 1, out: expect.stringContaining('không được giữ') }); // the wrong kind of file stops the work at once
    expect(texts(PRO).length).toBeLessThanOrEqual(2); better = mp3Of24; expect((await run(mai)).code).toBe(0); const { version } = shelf(), dir = join(root, 'voice/mai-phuong');
    for (const l of read) writeFileSync(join(dir, `${l.id}.mp3`), MP3); asked = []; expect((await run(['list', '--lesson', 'vi-pre-ferry', '--pro'])).out).toContain(`Còn thiếu: ${read.length} câu`); expect((await run(['list', '--lesson', 'vi-pre-ferry'])).out).toContain('Còn thiếu: 0 câu');
    expect((await run(mai)).code).toBe(0); expect(texts(BASIC)).toEqual([]); expect(texts(PRO)).toEqual(read.map(sent).sort()); expect(shelf().version).toBe(version + 1); // browsers must fetch them anew
  });
  test('without asking for the better voice, one voice reads everything, and the sentences a child reads are slower', async () => {
    const plain = mai.filter(x => x !== '--pro'), speedOf = (l: (typeof ferry)[number]) => asked.find(a => a.text === sent(l))!.speed; expect((await run(plain)).code).toBe(0); expect(texts(PRO)).toEqual([]); expect(texts(BASIC)).toEqual(ferry.map(sent).sort());
    const along = read.filter(l => kindOf(l.text) === 'line'); expect(along.length).toBeGreaterThan(2); expect(new Set(along.map(speedOf))).toEqual(new Set([.65])); expect(new Set(ferry.filter(l => !along.includes(l)).map(speedOf))).toEqual(new Set([.8]));
    expect(await run(['make', '--voice', 'ngoc-huyen', '--pro'])).toMatchObject({ code: 1, out: expect.stringContaining('không có bản cao cấp') });
  });
  test('the better voice may have a key of its own', async () => {
    const own = { VBEE_PRO_APP_ID: 'pro-app', VBEE_PRO_TOKEN: 'pro-secret' }; expect((await run(mai, own)).code).toBe(0); expect(asked).toHaveLength(ferry.length); expect(asked.every(a => a.app === (a.voiceCode === PRO ? 'pro-app' : 'app'))).toBe(true);
    const wrong = await run([...mai, '--again'], { ...own, VBEE_PRO_TOKEN: 'old-token' }); expect(wrong).toMatchObject({ code: 1, out: expect.stringContaining('VBEE_PRO_APP_ID và VBEE_PRO_TOKEN') }); expect(wrong.out).not.toContain('old-token');
    asked = []; expect(await run([...mai, '--again'], { VBEE_PRO_APP_ID: 'pro-app' })).toMatchObject({ code: 1, out: expect.stringContaining('đủ hai dòng') }); expect(asked).toEqual([]);
  });
  test('a plan without the better voice is explained, and what there was stays', async () => {
    expect((await run(mai)).code).toBe(0); const before = shelf(); for (const l of read) writeFileSync(join(root, `voice/mai-phuong/${l.id}.mp3`), MP3);
    asked = []; answer = (_, code) => (code === PRO ? { status: 400, json: { error: { code: 'BAD_REQUEST', message: 'Bad Request' } } } : null);
    expect(await run(mai)).toMatchObject({ code: 1, out: expect.stringContaining('chưa cho dùng giọng cao cấp của Mai Phương') }); expect(asked).toEqual([]); expect(shelf()).toEqual(before);
  });
  test('what only the website says is left out until it is asked for', async () => {
    const own = linesOf(samples).filter(l => !l.praise && !l.lesson); expect(own.length).toBeGreaterThan(0); expect((await run(['make'])).code).toBe(0); expect(shelf().lines.filter(id => own.some(l => l.id === id))).toEqual([]);
    expect((await run(['make', '--lesson', 'website'])).code).toBe(0); expect(own.every(l => shelf().lines.includes(l.id))).toBe(true);
  });
  test('a busy server is asked again', async () => {
    let busy = 3; answer = () => (busy-- > 0 ? { status: 429, json: { error: { code: 'TTS_CCR_MAX_LIMIT_REACHED', message: 'Too many' } } } : null);
    expect((await run(['make'])).code).toBe(0); expect(busy).toBeLessThan(0); expect(asked).toHaveLength(lines.length);
  });
  test('a wrong key and no key are explained, and the key is not shown', async () => {
    const wrong = await run(['make'], { VBEE_TOKEN: 'old-token' }); expect(wrong).toMatchObject({ code: 1, out: expect.stringContaining('Vbee không nhận khóa') }); expect(wrong.out).not.toContain('old-token');
    expect(await run(['make'], { VBEE_TOKEN: '' })).toMatchObject({ code: 1, out: expect.stringContaining('Chưa có khóa Vbee') }); expect(asked).toEqual([]);
    expect(await run(['make', '--voice', 'ai-do'])).toMatchObject({ code: 1, out: expect.stringContaining('Không có giọng "ai-do"') });
  });
  test('a file that is no sound is not kept, and five in a row stop the work', async () => {
    sound = Buffer.from('<html>'.repeat(200)); expect(await run(['make'])).toMatchObject({ code: 1, out: expect.stringContaining('không phải âm thanh mp3') });
    expect(asked.length).toBeLessThanOrEqual(6); expect(existsSync(join(root, 'voice/ngoc-huyen')) ? readdirSync(join(root, 'voice/ngoc-huyen')) : []).toEqual([]);
  });
});
