/* The voice. Only recordings are played: that of a lesson, or that of the website, which npm run voice:make makes with Vbee. The voice of the browser is never used,
   because it sounds different on every device. A line without a recording stays silent; highlighting still runs on a timer. */
import { useSyncExternalStore } from 'react';
import { lineId, sentencesOf, spokenForm, type Spoken } from './spoken.ts';

export type { Spoken };
interface Say { lang: string; /** The thing the child just touched. */ tapped?: boolean; /** Wait until that thing has been read to the end. */ after?: boolean }

const MUTED = 'emma-muted', NORMAL = 0.9;
/** How fast the lessons are read to one child. */
export interface VoiceChoice { rate: number }
export const NO_CHOICE: VoiceChoice = { rate: NORMAL };
let choice = NO_CHOICE;
/** Whoever is learning now. */
export const speakFor = (c: VoiceChoice): void => { choice = c; };
let run = 0, quit = () => {};
let muted = (() => { try { return localStorage.getItem(MUTED) === '1'; } catch { return false; } })();
const listeners = new Set<() => void>(), tell = () => listeners.forEach(l => l()), subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/* ---------- recordings of the website ---------- */
interface Recorded { /** What parents see. */ name: string; folder: string; /** Goes up when a line is recorded again, so no browser keeps the old one. */ version: number; lines: ReadonlySet<string> }
let recorded: Recorded | null = null, looked = false;
const list = fetch('/voice.json').then(r => r.json()).then((r: Omit<Recorded, 'lines'> & { lines: string[] }) => { if (r.lines.length) recorded = { ...r, lines: new Set(r.lines) }; tell(); }).catch(() => { /* none were made yet */ });
const settled = Promise.race([list, new Promise(r => setTimeout(r, 3000))]).then(() => { looked = true; tell(); });
/** "to" is a word in two languages, so other languages than Vietnamese have a mark in front. */
const recordingOf = (text: string, lang: string): string | null => { const id = (lang.startsWith('vi') ? '' : `${lang.slice(0, 2)}-`) + lineId(text); return recorded?.lines.has(id) ? `/voice/${recorded.folder}/${id}.mp3?v=${recorded.version}` : null; };
const ownAudio = (what: Spoken) => (typeof what === 'string' ? null : what.audio);
/** A line is put together from the recordings of its sentences. Half a line would only confuse, so without one of them it stays silent. */
const canRead = (what: Spoken, lang: string) => !!ownAudio(what) || sentencesOf(what, lang).every(p => recordingOf(p, lang));
const piecesOf = (what: Spoken, lang: string): Spoken[] => (muted || ownAudio(what) || !canRead(what, lang) ? [what] : sentencesOf(what, lang));
/** Fetches the recording that comes next while this one is read, so there is no gap in between. */
const warm = (what: Spoken | undefined, lang: string) => { const next = what === undefined || muted ? null : recordingOf(spokenForm(piecesOf(what, lang)[0]!, lang), lang); if (next) void fetch(next).catch(() => {}); };

/* One player for every recording: an iPad only lets a player go on by itself after a finger has started it once. */
const player = new Audio();
const wake = () => { if (player.paused) { player.src = '/silence.wav'; player.play().catch(() => {}); } };
addEventListener('click', wake, { capture: true, once: true });

const talk = (on: boolean) => { document.body.classList.toggle('speaking', on); }; // moves the mouth of bạn Cỏ
export const isSpeaking = () => document.body.classList.contains('speaking');
export function stop(): void { run++; talk(false); quit(); quit = () => {}; player.pause(); }

function one(what: Spoken, lang: string, id: number): Promise<void> {
  const text = spokenForm(what, lang), audio = ownAudio(what), source = id !== run || muted ? null : audio ? `/api/audio/${audio}` : canRead(what, lang) ? recordingOf(text, lang) : null;
  return new Promise(resolve => {
    let ended = false, guard: ReturnType<typeof setTimeout> | undefined;
    const end = () => { if (ended) return; ended = true; clearTimeout(guard); if (id === run) talk(false); resolve(); };
    if (id !== run) { end(); return; }
    quit = end;
    /* Nothing to hear: the time it would take to read, for whatever is highlighted meanwhile. */
    const silently = () => { if (id !== run) end(); else { talk(false); guard = setTimeout(end, Math.max(450, text.length * 75 / choice.rate)); } };
    if (!source) { silently(); return; }
    /* A recording that is missing or does not start: silence takes over, once, because a browser may report one failure in two ways. One that gets stuck is ended. */
    let replaced = false;
    const instead = () => { if (ended || replaced) return; replaced = true; clearTimeout(guard); player.onplaying = player.onended = player.onpause = player.onerror = null; player.removeAttribute('src'); player.load(); silently(); };
    guard = setTimeout(instead, 4000); player.defaultPlaybackRate = choice.rate / NORMAL; player.title = text; player.lang = lang;
    player.onplaying = () => { clearTimeout(guard); guard = setTimeout(() => player.pause(), ((Number.isFinite(player.duration) ? player.duration : 60) / player.playbackRate + 4) * 1000); if (id === run) talk(true); };
    player.onended = end; player.onpause = () => { if (player.paused && !player.ended) end(); }; player.onerror = instead; // a pause that belongs to the line before arrives late
    player.src = source; player.play().catch(instead);
  });
}

async function read(what: Spoken, lang: string, id: number, next?: Spoken): Promise<void> {
  if (!looked) await settled;
  const pieces = piecesOf(what, lang);
  for (const [i, piece] of pieces.entries()) { warm(pieces[i + 1] ?? next, lang); await one(piece, lang, id); if (id !== run) return; }
}

/* tapped and after work together: praise and hints wait for the name of the last thing, so it is never cut off.
   Resolves true when the text was read to the end, false when something else took over. */
let tapped: { id: number; done: Promise<boolean> } | null = null;
export async function say(what: Spoken | readonly Spoken[], { lang, tapped: isTapped, after }: Say): Promise<boolean> {
  if (after && tapped?.id === run && !(await tapped.done)) return false;
  stop();
  const id = run, done = (async () => { const parts = [what].flat() as Spoken[]; for (const [i, part] of parts.entries()) { await read(part, lang, id, parts[i + 1]); if (id !== run) return false; } return true; })();
  tapped = isTapped ? { id, done } : null;
  return done;
}
/** Reads the parts one by one; each part is told when it starts and ends, so highlighting is exact. */
export async function sayInTurn(parts: { what: Spoken; on: () => void; off: () => void }[], lang: string, gap = 180): Promise<boolean> {
  stop();
  const id = run;
  for (const [i, part] of parts.entries()) {
    part.on(); await read(part.what, lang, id, parts[i + 1]?.what); part.off();
    if (id !== run) return false;
    await new Promise(r => setTimeout(r, gap));
    if (id !== run) return false;
  }
  return true;
}
/** Reads several lines after each other. */
export const sayAll = (lines: readonly Spoken[], lang: string) => sayInTurn(lines.map(what => ({ what, on() {}, off() {} })), lang, 220);
/** Milliseconds one syllable takes in the recordings, for highlighting inside a sentence that is read as a whole. */
export const syllableTime = () => 290 * NORMAL / choice.rate;

/** A short happy tune. Returns false when nothing can be heard. */
let sounds: AudioContext | null = null;
export function fanfare(): boolean {
  if (muted) return false;
  try {
    sounds ??= new AudioContext(); void sounds.resume();
    for (const [pitch, at, length] of [[523, 0, .16], [659, .14, .16], [784, .28, .16], [1047, .42, .6], [784, .42, .6]] as const) {
      const tone = sounds.createOscillator(), volume = sounds.createGain(), start = sounds.currentTime + at;
      tone.type = 'triangle'; tone.frequency.value = pitch; volume.gain.setValueAtTime(.16, start); volume.gain.exponentialRampToValueAtTime(.001, start + length);
      tone.connect(volume).connect(sounds.destination); tone.start(start); tone.stop(start + length);
    }
    return true;
  } catch { return false; /* no sound device: the picture and the voice still tell the story */ }
}

export function setMuted(on: boolean): void { muted = on; try { localStorage.setItem(MUTED, on ? '1' : '0'); } catch { /* private browsing */ } stop(); tell(); }
export const useMuted = () => useSyncExternalStore(subscribe, () => muted);
/** True once it is certain that some of these lines cannot be heard. */
export const useSilent = (lines: readonly Spoken[], lang: string) => useSyncExternalStore(subscribe, () => looked && !lines.every(l => canRead(l, lang)));
/** Whose voice the recordings have; null when there are none. */
export const useVoiceName = () => useSyncExternalStore(subscribe, () => recorded?.name ?? null);
/** The lines that can be heard, out of these. */
export const useAudible = (lines: readonly string[], lang: string): string[] => { const list = useSyncExternalStore(subscribe, () => lines.filter(l => canRead(l, lang)).join('\n')); return list ? list.split('\n') : []; };
