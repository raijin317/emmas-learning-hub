/* The recorded voice: which lines are recorded, and the commands, against a server that answers the way the documentation of Vbee says. */
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { lineId, sentencesOf, spokenForm } from '../apps/web/src/learn/spoken.ts';
import { loadLibrary } from '../scripts/library/load.ts';
import { linesOf } from '../scripts/voice/lines.ts';
import { framesOf, lastPart, louder } from '../scripts/voice/mp3.ts';
import { holds, written } from '../scripts/voice/store.ts';
import { askFor } from '../scripts/voice/vbee.ts';
import { SAMPLES } from './helpers/samples.ts';

describe('what is said', () => {
  test('signs become words, a letter with a mark is spelt, and "iê" is written the way voices know', () => {
    for (const [text, said] of [['3 + 2 = 5', '3 cộng 2 bằng 5'], ['ở', 'ơ, hỏi, ở'], ['i, ê, mờ, iêm', 'i, ê, mờ, yêm'], ['Con đã học xong vần "iết"!', 'Con đã học xong vần "yết"!'], ['kiếm, tiên', 'kiếm, tiên'], ['Bà ở nhà.', 'Bà ở nhà.'], ['máy bay', 'máy bay']]) expect(spokenForm(text!, 'vi-VN')).toBe(said);
    expect(spokenForm({ text: '5', speech: 'số năm' }, 'vi-VN')).toBe('số năm'); expect(spokenForm('3 + 2', 'en-US')).toBe('3 plus 2');
  });
  test('a line is cut into its sentences', () => {
    expect(sentencesOf('Bé thổi còi. Đúng rồi! Con xếp "Bài 1: ia" nhé.', 'vi-VN')).toEqual(['Bé thổi còi.', 'Đúng rồi!', 'Con xếp "Bài 1: ia" nhé.']); expect(sentencesOf('Bé có cá... nhỏ.', 'vi-VN')).toEqual(['Bé có cá... nhỏ.']); expect(sentencesOf('ở', 'vi-VN')).toEqual(['ơ, hỏi, ở']);
  });
  test('the name of a recording forgives capitals, spaces and a last full stop, but not a question or another mark', () => {
    expect(new Set(['Bà ở nhà.', 'bà  ở nhà', ' Bà ở nhà'].map(lineId)).size).toBe(1); expect(new Set(['đúng rồi', 'Đúng rồi!', 'Đúng rồi?', 'ma', 'má', 'mà', 'mả', 'mã', 'mạ'].map(lineId)).size).toBe(9);
  });
  test('every line of the library has a name of its own', () => {
    const lines = linesOf(loadLibrary()), texts = lines.map(l => l.text); expect(lines.length).toBeGreaterThan(1000); expect(new Set(lines.map(l => l.id)).size).toBe(lines.length);
    for (const line of ['Đúng rồi!', 'ơ, hỏi, ở', 'máy bay', 'i, ê, mờ, yêm']) expect(texts.map(t => t.toLowerCase()), line).toContain(line.toLowerCase());
    expect(texts.filter(t => /undefined|null|NaN|\[object/.test(t))).toEqual([]);
  });
  test('praise is marked, unless a lesson also says it in another place; one lesson can be asked for', () => {
    const library = loadLibrary(), all = linesOf(library), of = (text: string) => all.find(l => l.id === lineId(text)); for (const text of ['Đúng rồi!', 'Con đã về đích rồi!', 'Con đã học xong vần ia và vần oa!', 'Con đã đi hết đường này rồi!']) expect(of(text), text).toMatchObject({ praise: true });
    for (const text of ['Con nghe vần mới.', 'mía', 'i, a, ia', 'Bé vẽ tòa nhà.', 'Từ này có vần ia.', 'Nhà bà có gì?', 'Mình dừng lại luyện tập một chút nhé!']) expect(of(text), text).toMatchObject({ praise: false });
    const one = linesOf(library, 'vi-pre-book2-01'); expect(one.length).toBeGreaterThan(80); expect(one.length).toBeLessThan(140); expect(one.every(l => l.lesson === 'vi-pre-book2-01' && all.some(x => x.id === l.id))).toBe(true); expect(linesOf(library, 'nothing')).toEqual([]);
  });
  test('a word is replaced only where it stands alone', () => {
    expect(written('Máy bay, bay cao, bays.', { bay: 'bây' })).toBe('Máy bây, bây cao, bays.'); expect(holds('Bé đi máy bay.', 'máy bay')).toBe(true); expect(holds('Bé có bánh', 'bán')).toBe(false); expect(written('a $& b', { a: '$&' })).toBe('$& $& b');
  });
});

/** Frames of 24 ms the way an mp3 of 64 kbps, 48 kHz and one channel has them. '#' is a sound, '.' is silence; the byte 10 of a frame tells them apart. */
const mp3 = (plan: string) => Buffer.concat([...plan].map((c, i) => { const f = Buffer.alloc(192); f.set([0xff, 0xfb, 0x54, 0xc0]); f[191] = i; if (c === '#') for (const g of [32 + 18, 32 + 18 + 59]) { f[(g + 11) >> 3]! |= 1 << (7 - ((g + 11) & 7)); for (const k of [0, 2]) f[(g + 21 + k) >> 3]! |= 1 << (7 - ((g + 21 + k) & 7)); } return f; }));
const planOf = (b: Uint8Array) => framesOf(b)!.map(f => (f.silent ? '.' : '#')).join(''), gainOf = (b: Uint8Array, g = 32 + 18 + 21) => Array.from({ length: 8 }, (_, k) => (b[(g + k) >> 3]! >> (7 - ((g + k) & 7))) & 1).reduce((x, y) => x * 2 + y, 0);
const TWICE = `...##########${'.'.repeat(30)}########${'.'.repeat(20)}`;
describe('how a line is recorded', () => {
  test('a word by itself is said twice, slowly; a rhyme is spelt slowly; a sentence stays as it is', () => {
    expect(askFor('có')).toMatchObject({ text: 'có, có.', speed: .4, second: true }); expect(askFor('chìa khóa')).toMatchObject({ text: 'chìa khóa, chìa khóa.', second: true });
    expect(askFor('ơ, hỏi, ở')).toMatchObject({ text: 'ơ, hỏi, ở.', speed: .4, second: false }); for (const text of ['Bé hát.', 'Bà chia mía cho bé.', 'Bài 1: ia, oa', 'con chuồn chuồn']) expect(askFor(text)).toMatchObject({ text, speed: .65, second: false });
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
  let server: Server, api: string, root: string, asked: { text: string; voiceCode: string; mode: string; webhookUrl: string; speed: number; sampleRate: number }[] = [], answer: (n: number) => { status: number; json: object } | null = () => null, sound: Buffer = MP3, atOnce = 0, most = 0;
  beforeAll(async () => {
    const polls = new Map<string, number>();
    server = createServer((q, r) => {
      const send = (status: number, json: object) => { r.writeHead(status, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(json)); };
      if (q.url!.startsWith('/sound/')) { r.writeHead(200); r.end(sound); return; }
      if (q.headers.authorization !== 'Bearer secret' || q.headers['app-id'] !== 'app') { send(401, { error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } }); return; }
      if (q.method === 'GET') { const id = q.url!.split('/').at(-1)!, n = (polls.get(id) ?? 0) + 1; polls.set(id, n); if (n === 1) send(400, { error: { code: 'BAD_REQUEST', message: 'Request is not found' } }); else if (n === 2) send(200, { requestId: id, status: 'PROCESSING' }); else { atOnce--; send(200, { requestId: id, status: 'COMPLETED', audioLink: `${api}/sound/${id}` }); } return; }
      let body = ''; q.on('data', d => { body += d; }); q.on('end', () => {
        const wrong = answer(asked.length); if (wrong) { send(wrong.status, wrong.json); return; }
        asked.push(JSON.parse(body)); most = Math.max(most, ++atOnce); send(200, { requestId: `r${Math.random().toString(36).slice(2)}`, status: 'PROCESSING' });
      });
    });
    await new Promise<void>(ok => { server.listen(0, '127.0.0.1', ok); }); api = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });
  afterAll(() => { server.close(); });
  beforeEach(() => { root = mkdtempSync(join(tmpdir(), 'emma-voice-')); asked = []; answer = () => null; sound = MP3; atOnce = most = 0; return () => { rmSync(root, { recursive: true, force: true }); }; });
  const run = (args: string[], more: Record<string, string> = {}) => new Promise<{ code: number | null; out: string }>(ok => {
    const p = spawn(process.execPath, ['scripts/voice.ts', ...args], { env: { ...process.env, VOICE_ROOT: root, VOICE_CHECK: join(root, 'check'), VOICE_SAY_AS: join(root, 'say-as.json'), VOICE_LIBRARY: SAMPLES, VOICE_PACE: '1', VBEE_APP_ID: 'app', VBEE_TOKEN: 'secret', VBEE_API: api, ...more } });
    let out = ''; p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; }); p.on('close', code => { ok({ code, out }); });
  });
  const sent = (l: { text: string }) => askFor(l.text).text, samples = loadLibrary(SAMPLES), lines = linesOf(samples).filter(l => !l.praise), shelf = () => JSON.parse(readFileSync(join(root, 'voice.json'), 'utf8')) as { name: string; folder: string; version: number; lines: string[] };

  test('records everything once, two at a time, and tells the website', async () => {
    const r = await run(['make']); expect(r).toMatchObject({ code: 0 }); expect(r.out).toContain('Xong. Website dùng giọng Ngọc Huyền.'); expect(r.out).not.toContain('secret');
    expect(asked.map(a => a.text).sort()).toEqual(lines.map(sent).sort()); expect(asked.find(a => a.text === 'Bà và bé đi đò.')).toMatchObject({ voiceCode: 'hn_female_ngochuyen_full_48k-fhg', mode: 'async', speed: .65, sampleRate: 44100, outputFormat: 'mp3' }); expect(asked.every(a => !('second' in a))).toBe(true);
    const word = lines.find(l => askFor(l.text).second)!; expect(planOf(readFileSync(join(root, `voice/ngoc-huyen/${word.id}.mp3`)))).toBe(`....########${'.'.repeat(10)}`); expect(most).toBeLessThanOrEqual(2);
    expect(shelf()).toEqual({ name: 'Ngọc Huyền', folder: 'ngoc-huyen', version: 1, lines: lines.map(l => l.id).sort() }); expect(readdirSync(join(root, 'voice/ngoc-huyen'))).toHaveLength(lines.length);
    /* Nothing is missing now, so nothing is paid for. Another voice costs as much again, so it has to be meant. */
    asked = []; expect((await run(['make'])).out).toContain('Đủ rồi'); expect((await run(['make', '--voice', 'ngoc-lan']))).toMatchObject({ code: 1, out: expect.stringContaining('thêm --all') }); expect(asked).toEqual([]); expect(shelf().folder).toBe('ngoc-huyen');
    /* The whole again, after the way of recording has changed: browsers must fetch it anew. */
    expect((await run(['make', '--again', '--lesson', 'vi-pre-ferry'])).code).toBe(0); expect(asked.length).toBeGreaterThan(20); expect(shelf().version).toBe(2); expect(shelf().lines).toHaveLength(lines.length); asked = [];
    /* A word that sounds wrong is recorded again, written another way. */
    expect((await run(['fix', 'bà', 'bà à'])).code).toBe(0); expect(asked.length).toBeGreaterThan(0); expect(asked.every(a => /bà à/i.test(a.text))).toBe(true); expect(shelf().version).toBe(3);
    asked = []; expect((await run(['make', '--voice', 'ngoc-lan', '--all'])).code).toBe(0); expect(asked).toHaveLength(lines.length); expect(shelf()).toMatchObject({ name: 'Ngọc Lan', folder: 'ngoc-lan' }); expect(asked.some(a => /bà à/i.test(a.text))).toBe(true);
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
    sound = mp3('...####...####....'); expect((await run(['make', '--lesson', 'vi-pre-ferry'])).code).toBe(0); const some = linesOf(samples, 'vi-pre-ferry').filter(l => !l.praise), words = some.filter(l => askFor(l.text).second);
    expect(words.length).toBeGreaterThan(3); expect(asked).toHaveLength(some.length + words.length); expect(asked.map(a => a.text)).toContain(`${words[0]!.text}.`); expect(shelf().lines).toHaveLength(some.length);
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
