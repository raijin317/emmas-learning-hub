/* Small changes to an mp3 without decoding it, so no other program is needed: take one part out of it, and make it louder. */
interface Frame { at: number; length: number; seconds: number; /** Where the loudness of each granule is written, in bits. */ gains: number[]; silent: boolean }
const RATES = [[22050, 24000, 16000], [44100, 48000, 32000]] as const, KBPS = [[0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160], [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]] as const;

/** The frames of a mono mp3 (layer 3); null when it is something else. */
export function framesOf(b: Uint8Array): Frame[] | null {
  let at = b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33 ? 10 + ((b[6]! << 21) | (b[7]! << 14) | (b[8]! << 7) | b[9]!) : 0; // "ID3": a label in front
  const out: Frame[] = [], bits = (from: number, n: number) => { let x = 0; for (let i = from; i < from + n; i++) x = x * 2 + ((b[i >> 3]! >> (7 - (i & 7))) & 1); return x; };
  while (at + 4 <= b.length && b[at] === 0xff && (b[at + 1]! & 0xf6) === 0xf2) {
    const version = (b[at + 1]! >> 3) & 3, one = version === 3 ? 1 : 0, rate = RATES[one][((b[at + 2]! >> 2) & 3) as 0], kbps = KBPS[one][b[at + 2]! >> 4], checked = !(b[at + 1]! & 1);
    if (version < 2 || !rate || !kbps || b[at + 3]! >> 6 !== 3 || checked) return null;
    const length = Math.floor((one ? 144 : 72) * kbps * 1000 / rate) + ((b[at + 2]! >> 1) & 1); if (at + length > b.length) break;
    const first = (at + 4) * 8 + (one ? 18 : 9), granules = one ? [first, first + 59] : [first];
    out.push({ at, length, seconds: (one ? 1152 : 576) / rate, gains: granules.map(g => g + 21), silent: granules.every(g => bits(g, 12) === 0) }); at += length;
  }
  return out.length ? out : null;
}
/** How many samples a second the recording has; null when it is no mp3. */
export function hzOf(b: Uint8Array): number | null { const f = framesOf(b)?.[0]; return f ? RATES[((b[f.at + 1]! >> 3) & 3) === 3 ? 1 : 0][((b[f.at + 2]! >> 2) & 3) as 0] : null; }
const join = (b: Uint8Array, frames: readonly Frame[]) => Uint8Array.from(frames.flatMap(f => [...b.subarray(f.at, f.at + f.length)]));

/** What is said after the last long silence; null when there is no such silence. A little silence stays around it: a frame may use bytes of the three before it. */
export function lastPart(b: Uint8Array, silence = 0.4): Uint8Array | null {
  const frames = framesOf(b); if (!frames) return null;
  let end = frames.length; while (end && frames[end - 1]!.silent) end--;
  for (let i = end - 1, quiet = 0; i >= 0; i--) {
    quiet = frames[i]!.silent ? quiet + frames[i]!.seconds : 0; if (quiet < silence || !frames.slice(0, i).some(f => !f.silent)) continue;
    let start = i; while (frames[start]!.silent) start++;
    return join(b, frames.slice(start - 4, end + 10));
  }
  return null;
}
/** Louder by steps of 1.5 decibels, which is how an mp3 writes its loudness. */
export function louder(b: Uint8Array, steps: number): Uint8Array {
  const out = Uint8Array.from(b); // a real copy, also of a Buffer
  for (const f of framesOf(b) ?? []) if (!f.silent) for (const g of f.gains) { let gain = 0; for (let i = 0; i < 8; i++) gain = gain * 2 + ((out[(g + i) >> 3]! >> (7 - ((g + i) & 7))) & 1); gain = gain ? Math.min(255, gain + steps) : 0; for (let i = 0; i < 8; i++) { const at = (g + i) >> 3, bit = 1 << (7 - ((g + i) & 7)); out[at] = (gain >> (7 - i)) & 1 ? out[at]! | bit : out[at]! & ~bit; } }
  return out;
}
