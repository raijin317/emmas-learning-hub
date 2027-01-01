/* The voices of Vbee AIVoice (vbee.vn). Documentation: https://api-docs.vbee.vn. Only the words of the lessons are sent, never anything about a child. */
import { hzOf, lastPart, louder } from './mp3.ts';

/** Northern women, the accent in which "ay" and "ai", "n" and "ng" sound different. The first one is used unless another is chosen. hz: the best quality Vbee gives for that voice; the higher, the clearer s, x, th and kh. */
export interface Take { name: string; code: string; hz: number; /** This voice clips single words: see askFor. */ twice?: boolean; /** Points Vbee takes for one character. */ cost: number; /** What a child reads, so its sentences are slower: see askFor. */ reading?: boolean }
export interface Voice extends Omit<Take, 'cost'> { /** A better voice of the same person, for what a child listens to closely: see takeFor. hz has to differ: it is how the two are told apart in a file. */ pro?: Omit<Take, 'name'> }
export const VOICES: Record<string, Voice> = {
  'ngoc-huyen': { name: 'Ngọc Huyền', code: 'hn_female_ngochuyen_full_48k-fhg', hz: 44100 },
  'mai-phuong': { name: 'Mai Phương', code: 'hn_female_maiphuong_vdts_48k-fhg', hz: 22050, pro: { code: 'hn_female_maiphuong_full_24k-pre', hz: 24000, cost: 3 } },
  'ngoc-lan': { name: 'Ngọc Lan', code: 'hn_female_hermer_stor_48k-fhg', hz: 22050, twice: true },
  'nguyet-duong': { name: 'Nguyệt Dương', code: 'hn_female_lenka_stor_48k-phg', hz: 22050 },
  'ha-chi': { name: 'Hà Chi', code: 'hn_female_hachi_book_22k-vc', hz: 22050 },
};
/** Which voice reads a line: the ordinary one, unless the better one is asked for. Even then it reads only words, rhymes that are spelt, and the sentences a child reads. */
export const takeFor = ({ pro, ...voice }: Voice, reading: boolean, askPro = false): Take & { better: boolean } => (askPro && reading && pro ? { ...pro, name: voice.name, better: true, reading } : { ...voice, cost: 1, better: false, reading });
/** The last piece of a sentence to put in order ends with a full stop, "tổ.", and is still a word; "Bé hát." is a sentence. */
const bare = (text: string) => (/^\p{Ll}/u.test(text) ? text.replace(/\.$/, '') : text);
/** One or two syllables by themselves, a rhyme that is spelt ("i, a, ia"), or anything longer. */
export const kindOf = (line: string, text = bare(line)): 'word' | 'spelt' | 'line' => (text.split(/[\s,]+/).filter(Boolean).length <= 2 && !/[.,:;!?…]/.test(text) ? 'word' : /^\p{L}+(, \p{L}+)+$/u.test(text) ? 'spelt' : 'line');
/** The speed the parents chose by ear for children of five who learn to read, with real pauses at commas and between sentences, in seconds. Slower words are longer, but the hiss after them is longer too. */
const MANNER = { outputFormat: 'mp3', bitrate: 64, speed: 0.8, clientPause: { mediumBreak: 0.5, majorBreak: 0.6, sentenceBreak: 0.7, paragraphBreak: 0.8 } };
/** The sentences and passages a child reads along with are a little slower than the rest. */
const READ_ALONG = 0.65;
/** How a line is asked for. Some voices clip a single word however slow it is. Said twice, "có, có.", the second one is drawn out, and only that one is kept. */
export function askFor(text: string, voice: Pick<Take, 'twice' | 'reading'> = {}): { text: string; speed: number; clientPause: object; second: boolean; alone: boolean } {
  const { speed, clientPause } = MANNER, kind = kindOf(text), alone = kind === 'word', spelt = kind === 'spelt';
  if (alone && voice.twice) return { text: `${bare(text)}, ${bare(text)}.`, speed: 0.4, clientPause: { ...clientPause, mediumBreak: 0.8 }, second: true, alone };
  return { text: alone || spelt ? `${bare(text)}.` : text, speed: voice.reading && kind === 'line' ? READ_ALONG : speed, clientPause: spelt ? { ...clientPause, mediumBreak: 0.6 } : clientPause, second: false, alone };
}
/** Requests that may run at the same time in the smallest plan with an API. */
export const AT_ONCE = 2;

export interface Key { /** Where the key is written, to tell who has to look at it. */ from: string; appId: string; token: string; /** Vbee insists on an address to report to. The answer is asked for here, so nobody has to listen there. */ webhook: string; api: string }
/** stop: every other line would fail for the same reason. */
export class VoiceError extends Error { readonly stop: boolean; constructor(message: string, stop = false) { super(message); this.stop = stop; } }

const pause = (ms: number) => new Promise(r => setTimeout(r, ms));
interface Answer { requestId?: string; status?: string; audioLink?: string; error?: { code?: string; message?: string } }

async function ask(key: Key, path: string, body?: object): Promise<Answer> {
  for (let tries = 1; ; tries++) {
    let status = 0, answer: Answer = {};
    try {
      const r = await fetch(`${key.api}/v1/tts${path}`, { method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(30_000), headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key.token}`, 'App-Id': key.appId }, body: body && JSON.stringify(body) });
      status = r.status; answer = await r.json().catch(() => ({})) as Answer;
      if (r.ok && !answer.error) return answer;
    } catch (error) { answer = { error: { message: (error as Error).message } }; }
    const said = answer.error?.message ?? `mã lỗi ${status}`;
    if (status === 401 || status === 403) throw new VoiceError(`Vbee không nhận khóa: ${said}. Hãy xem lại ${key.from} trong file .dev.vars, và hạn dùng của token.`, true);
    if (/credit|quota|balance|điểm|số dư/i.test(said) || answer.error?.code === 'TTS_SPEND_CREDITS_FAILED') throw new VoiceError(`Vbee báo hết điểm: ${said}.`, true);
    if (status >= 400 && status < 500 && status !== 429) throw new VoiceError(`Vbee từ chối: ${said}`);
    if (tries === 5) throw new VoiceError(`Vbee chưa trả lời được: ${said}`);
    await pause(PACE.retry * tries);
  }
}
/** Milliseconds between two questions. Tests make it shorter. */
export const PACE = { poll: 1000, retry: 3000, patience: 180_000 };

/** The recording of one line, as an mp3. once: the word was read twice without a pause in between, so now it is read once. */
export async function record(key: Key, voice: Omit<Take, 'cost'> & { better?: boolean }, line: string, once = false): Promise<Uint8Array> {
  const { code, hz } = voice, asked = askFor(line, once ? { reading: voice.reading } : voice), { second, alone, ...how } = asked, { requestId } = await ask(key, '', { voiceCode: code, mode: 'async', webhookUrl: key.webhook, sampleRate: hz, ...MANNER, ...how }).catch((error: VoiceError) => {
    /* Vbee gives no reason when a plan does not include a voice. */
    throw voice.better && /Bad Request$/.test(error.message) ? new VoiceError(`Vbee chưa cho dùng giọng cao cấp của ${voice.name}. Hãy xem gói của khóa này đã có giọng cao cấp chưa`, true) : error;
  });
  if (!requestId) throw new VoiceError('Vbee không gửi mã yêu cầu');
  for (let early = 5, until = Date.now() + PACE.patience; Date.now() < until;) {
    await pause(PACE.poll);
    /* A request may not be known everywhere in its first moments. */
    const { status, audioLink } = await ask(key, `/requests/${encodeURIComponent(requestId)}`).catch((error: VoiceError): Answer => { if (!error.stop && /not found/i.test(error.message) && early-- > 0) return {}; throw error; });
    if (status === 'COMPLETED' && audioLink) {
      const r = await fetch(audioLink, { signal: AbortSignal.timeout(60_000) }), bytes = new Uint8Array(await r.arrayBuffer());
      /* An mp3 begins with ID3 or with a frame, whose first eleven bits are ones. */
      if (r.ok && bytes.length > 400 && (String.fromCharCode(...bytes.subarray(0, 3)) === 'ID3' || (bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0))) {
        /* The better voice is known by this. With another rate every run would take it for missing, and pay for it again. */
        if (voice.better && hzOf(bytes) !== hz) throw new VoiceError(`Bản đọc cao cấp có tần số ${hzOf(bytes) ?? 'lạ'}, không phải ${hz}, nên không được giữ. Cần sửa scripts/voice/vbee.ts trước khi đọc tiếp`, true);
        const kept = second ? lastPart(bytes) : bytes; return kept ? louder(kept, alone ? 2 : 1) : await record(key, voice, line, true);
      }
      throw new VoiceError('File tải về không phải âm thanh mp3');
    }
    if (status && !/PROCESSING|PENDING|QUEUED|IN_PROGRESS|COMPLETED/i.test(status)) throw new VoiceError(`Vbee không đọc được câu này (${status})`);
  }
  throw new VoiceError('Chờ Vbee quá lâu');
}
