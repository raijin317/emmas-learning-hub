/* The voice. A recording comes first, then the voice of the device; without either, highlighting still runs on a timer. */
import { useSyncExternalStore } from 'react';
import { aloud } from './numbers.ts';

/** What to say: plain text, or a block of a lesson whose spoken form or recording may differ from what is written. */
export type Spoken = string | { text: string; speech?: string | null; audio?: string | null };
interface Say { lang: string; /** The thing the child just touched. */ tapped?: boolean; /** Wait until that thing has been read to the end. */ after?: boolean }

const synth = window.speechSynthesis as SpeechSynthesis | undefined, MUTED = 'emma-muted', NORMAL = 0.9;
const isAndroid = /Android/i.test(navigator.userAgent);
/** Each kind of device has its own voices, so a voice is chosen for each of them. An iPad says it is a Mac, but no Mac has a touch screen. */
export const platform = isAndroid ? 'android' : /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'ios' : /Mac/.test(navigator.userAgent) ? 'mac' : /Windows/.test(navigator.userAgent) ? 'windows' : 'other';
/** How the lessons sound for one child: a speed, and names of voices by kind of device and language. */
export interface VoiceChoice { rate: number; voices: Record<string, Record<string, string>> }
export const NO_CHOICE: VoiceChoice = { rate: NORMAL, voices: {} };
let choice = NO_CHOICE;
/** Whoever is learning now. The name of a voice this device does not have is simply not used. */
export const speakFor = (c: VoiceChoice): void => { choice = c; };
let run = 0, voices: SpeechSynthesisVoice[] = [], playing: HTMLAudioElement | null = null, searched = !synth;
let muted = (() => { try { return localStorage.getItem(MUTED) === '1'; } catch { return false; } })();
const listeners = new Set<() => void>(), tell = () => listeners.forEach(l => l()), subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

if (synth) {
  const refresh = () => { voices = synth.getVoices(); if (voices.length) searched = true; tell(); };
  refresh(); synth.addEventListener?.('voiceschanged', refresh);
  setTimeout(() => { searched = true; refresh(); }, 2500); // some browsers never report that they have no voices
}

/* Best voices first: the exact accent, then natural-sounding ones. */
const rank = (v: SpeechSynthesisVoice, lang: string) => (v.lang.replace('_', '-') === lang ? 2 : 0) + (/natural|google|enhanced|premium/i.test(v.name) ? 1 : 0);
const fitting = (lang: string) => voices.filter(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2))).sort((a, b) => rank(b, lang) - rank(a, lang));
const pick = (lang: string) => { const list = fitting(lang), wanted = choice.voices[platform]?.[lang]; return list.find(v => v.name === wanted) ?? list[0]; };
/** Android does not say which voices it has, but it usually has one. */
const available = (lang: string) => !!synth && (!!pick(lang) || isAndroid);

const talk = (on: boolean) => { document.body.classList.toggle('speaking', on); }; // moves the mouth of bạn Cỏ
export const isSpeaking = () => document.body.classList.contains('speaking');
export function stop(): void { run++; talk(false); synth?.cancel(); playing?.pause(); playing = null; }

const textOf = (what: Spoken) => (typeof what === 'string' ? what : what.speech ?? what.text);

function one(what: Spoken, lang: string, id: number): Promise<void> {
  const text = aloud(textOf(what), lang), wait = Math.max(450, text.length * 75 / choice.rate), audio = typeof what === 'string' ? null : what.audio;
  return new Promise(resolve => {
    let ended = false, guard: ReturnType<typeof setTimeout> | undefined;
    const end = () => { if (ended) return; ended = true; clearTimeout(guard); if (id === run) talk(false); resolve(); };
    if (id !== run) { end(); return; }
    const byVoice = () => {
      if (id !== run) { end(); return; }
      if (muted || !available(lang)) { talk(!muted); guard = setTimeout(end, wait); return; }
      const u = new SpeechSynthesisUtterance(text), v = pick(lang);
      if (v) u.voice = v;
      u.lang = v?.lang.replace('_', '-') ?? lang; u.rate = choice.rate;
      u.onstart = () => { if (id === run) talk(true); }; u.onend = end; u.onerror = end;
      guard = setTimeout(end, wait * 2.5 + 2000); // a voice that never reports back must not block the lesson
      synth!.speak(u);
    };
    if (!audio || muted) { byVoice(); return; }
    const sound = playing = new Audio(`/api/audio/${audio}`);
    /* A recording that is missing or does not start: the voice takes over, once, because a browser may report one failure in two ways. One that gets stuck is ended. */
    let replaced = false;
    const instead = () => { if (ended || replaced) return; replaced = true; clearTimeout(guard); sound.onplaying = sound.onended = sound.onpause = sound.onerror = null; sound.pause(); if (playing === sound) playing = null; byVoice(); };
    guard = setTimeout(instead, 4000); sound.playbackRate = choice.rate / NORMAL;
    sound.onplaying = () => { clearTimeout(guard); guard = setTimeout(() => sound.pause(), ((Number.isFinite(sound.duration) ? sound.duration : 60) / sound.playbackRate + 4) * 1000); if (id === run) talk(true); };
    sound.onended = end; sound.onpause = () => { if (!sound.ended) end(); }; sound.onerror = instead;
    sound.play().catch(instead);
  });
}

/* tapped and after work together: praise and hints wait for the name of the last thing, so it is never cut off.
   Resolves true when the text was read to the end, false when something else took over. */
let tapped: { id: number; done: Promise<boolean> } | null = null;
export async function say(what: Spoken | readonly Spoken[], { lang, tapped: isTapped, after }: Say): Promise<boolean> {
  if (after && tapped?.id === run && !(await tapped.done)) return false;
  stop();
  const id = run, done = (async () => { for (const part of [what].flat() as Spoken[]) { await one(part, lang, id); if (id !== run) return false; } return true; })();
  tapped = isTapped ? { id, done } : null;
  return done;
}
/** Reads the parts one by one; each part is told when it starts and ends, so highlighting is exact. */
export async function sayInTurn(parts: { what: Spoken; on: () => void; off: () => void }[], lang: string, gap = 180): Promise<boolean> {
  stop();
  const id = run;
  for (const part of parts) {
    part.on(); await one(part.what, lang, id); part.off();
    if (id !== run) return false;
    await new Promise(r => setTimeout(r, gap));
    if (id !== run) return false;
  }
  return true;
}
/** Reads several lines after each other. */
export const sayAll = (lines: readonly Spoken[], lang: string) => sayInTurn(lines.map(what => ({ what, on() {}, off() {} })), lang, 220);
/** Milliseconds one syllable takes, for highlighting inside a sentence that is read as a whole. */
export const syllableTime = () => 330 / choice.rate;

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
/** The names of the voices this device has for a language, best first. The list is the same text as long as nothing changed. */
export const useVoiceNames = (lang: string): string[] => { const list = useSyncExternalStore(subscribe, () => [...new Set(fitting(lang).map(v => v.name))].join('\n')); return list ? list.split('\n') : []; };
/** True once it is certain that this device cannot read the language out loud. */
export const useSilent = (lang: string) => useSyncExternalStore(subscribe, () => searched && !available(lang));
