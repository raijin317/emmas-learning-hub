/* The voices of Vbee AIVoice (vbee.vn). Documentation: https://api-docs.vbee.vn. Only the words of the lessons are sent, never anything about a child. */

/** Northern women, the accent in which "ay" and "ai", "n" and "ng" sound different. The first one is used unless another is chosen. */
export const VOICES: Record<string, { name: string; code: string }> = {
  'ngoc-huyen': { name: 'Ngọc Huyền', code: 'hn_female_ngochuyen_full_48k-fhg' },
  'mai-phuong': { name: 'Mai Phương', code: 'hn_female_maiphuong_vdts_48k-fhg' },
  'ngoc-lan': { name: 'Ngọc Lan', code: 'hn_female_hermer_stor_48k-fhg' },
  'nguyet-duong': { name: 'Nguyệt Dương', code: 'hn_female_lenka_stor_48k-phg' },
  'ha-chi': { name: 'Hà Chi', code: 'hn_female_hachi_book_22k-vc' },
};
/** Calm enough for a child who learns to read: a little slower than usual, with real pauses at commas and between sentences, in seconds. */
const MANNER = { outputFormat: 'mp3', bitrate: 64, speed: 0.9, clientPause: { mediumBreak: 0.35, majorBreak: 0.5, sentenceBreak: 0.6, paragraphBreak: 0.8 } };
/** Requests that may run at the same time in the smallest plan with an API. */
export const AT_ONCE = 2;

export interface Key { appId: string; token: string; /** Vbee insists on an address to report to. The answer is asked for here, so nobody has to listen there. */ webhook: string; api: string }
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
    if (status === 401 || status === 403) throw new VoiceError(`Vbee không nhận khóa: ${said}. Hãy xem lại VBEE_APP_ID và VBEE_TOKEN trong file .dev.vars, và hạn dùng của token.`, true);
    if (/credit|quota|balance|điểm|số dư/i.test(said) || answer.error?.code === 'TTS_SPEND_CREDITS_FAILED') throw new VoiceError(`Vbee báo hết điểm: ${said}.`, true);
    if (status >= 400 && status < 500 && status !== 429) throw new VoiceError(`Vbee từ chối: ${said}`);
    if (tries === 5) throw new VoiceError(`Vbee chưa trả lời được: ${said}`);
    await pause(PACE.retry * tries);
  }
}
/** Milliseconds between two questions. Tests make it shorter. */
export const PACE = { poll: 1000, retry: 3000, patience: 180_000 };

/** The recording of one line, as an mp3. */
export async function record(key: Key, code: string, text: string, speed = MANNER.speed): Promise<Uint8Array> {
  const { requestId } = await ask(key, '', { text, voiceCode: code, mode: 'async', webhookUrl: key.webhook, ...MANNER, speed });
  if (!requestId) throw new VoiceError('Vbee không gửi mã yêu cầu');
  for (let early = 5, until = Date.now() + PACE.patience; Date.now() < until;) {
    await pause(PACE.poll);
    /* A request may not be known everywhere in its first moments. */
    const { status, audioLink } = await ask(key, `/requests/${encodeURIComponent(requestId)}`).catch((error: VoiceError): Answer => { if (!error.stop && /not found/i.test(error.message) && early-- > 0) return {}; throw error; });
    if (status === 'COMPLETED' && audioLink) {
      const r = await fetch(audioLink, { signal: AbortSignal.timeout(60_000) }), bytes = new Uint8Array(await r.arrayBuffer());
      /* An mp3 begins with ID3 or with a frame, whose first eleven bits are ones. */
      if (r.ok && bytes.length > 400 && (String.fromCharCode(...bytes.subarray(0, 3)) === 'ID3' || (bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0))) return bytes;
      throw new VoiceError('File tải về không phải âm thanh mp3');
    }
    if (status && !/PROCESSING|PENDING|QUEUED|IN_PROGRESS|COMPLETED/i.test(status)) throw new VoiceError(`Vbee không đọc được câu này (${status})`);
  }
  throw new VoiceError('Chờ Vbee quá lâu');
}
