/* Where the recordings live: one mp3 for every line in apps/web/public/voice/<voice>, and apps/web/public/voice.json, which tells the website what there is. */
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hzOf } from './mp3.ts';

export interface Shelf { name: string; folder: string; version: number; lines: string[] }
const readJson = <T>(file: string): T | null => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as T : null);

export function openStore(root: string, sayAsFile: string) {
  const index = join(root, 'voice.json'), folderOf = (voice: string) => join(root, 'voice', voice), fileOf = (voice: string, id: string) => join(folderOf(voice), `${id}.mp3`);
  const have = (voice: string) => new Set(existsSync(folderOf(voice)) ? readdirSync(folderOf(voice)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)) : []);
  return {
    have, shelf: () => readJson<Shelf>(index),
    /** Samples a second of a recording, which tells the better voice from the ordinary one. */
    hz: (voice: string, id: string) => (existsSync(fileOf(voice, id)) ? hzOf(readFileSync(fileOf(voice, id))) : null),
    keep(voice: string, id: string, bytes: Uint8Array) { mkdirSync(folderOf(voice), { recursive: true }); const file = fileOf(voice, id); writeFileSync(`${file}.part`, bytes); renameSync(`${file}.part`, file); }, // never half a file
    /** The website uses this voice from now on. again: something was recorded anew, so browsers must fetch it again. */
    publish(voice: string, name: string, again = false) { const old = readJson<Shelf>(index); mkdirSync(root, { recursive: true }); writeFileSync(index, `${JSON.stringify({ name, folder: voice, version: (old?.version ?? 1) + (again ? 1 : 0), lines: [...have(voice)].sort() } satisfies Shelf)}\n`); },
    /** Words that the voice gets wrong, and how to write them so that it reads them right. */
    sayAs: () => readJson<Record<string, string>>(sayAsFile) ?? {},
    setSayAs(word: string, as: string) { writeFileSync(sayAsFile, `${JSON.stringify({ ...this.sayAs(), [word]: as }, null, 2)}\n`); },
  };
}
export type Store = ReturnType<typeof openStore>;

const whole = (word: string) => new RegExp(`(?<![\\p{L}\\p{M}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{M}])`, 'giu');
/** True when a line holds the word, not just a part of a longer one. */
export const holds = (text: string, word: string) => whole(word.normalize('NFC')).test(text.normalize('NFC'));
/** The line as it is sent to the voice. */
export const written = (text: string, sayAs: Record<string, string>) => Object.entries(sayAs).reduce((t, [word, as]) => t.replace(whole(word.normalize('NFC')), () => as), text.normalize('NFC'));
