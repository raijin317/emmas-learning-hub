/* Small pieces every student screen uses. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Art } from '../art/index.js';
import { Icon, Svg } from '../Svg.tsx';
import { sayAll, setMuted, stop, useMuted, type Spoken } from './voice.ts';
import type { Words } from './words.ts';

export const picture = (name: string, cls = '') => (Object.hasOwn(Art.book, name) ? Art.pic(name, cls) : Art.clover(60));
export const cover = (name: string) => (Art.covers.includes(name) ? Art.cover(name) : Art.clover(60));
/** Several pictures in a row. */
export const Pics = ({ names, className = '' }: { names: readonly string[]; className?: string }) => <Svg className={`pics ${className}`} draw={names.map(n => picture(n)).join('')} />;
export const Medal = ({ name }: { name: string }) => <Svg className="medal" draw={cover(name)} />;

export function ListenButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="round listen" type="button" aria-label={label} onClick={onClick}><Icon name="sound" /></button>;
}
export function MuteButton({ t }: { t: Words }) {
  const muted = useMuted();
  return <button className="round mute" type="button" aria-label={muted ? t.soundOn : t.soundOff} onClick={() => setMuted(!muted)}><Icon name={muted ? 'mute' : 'sound'} /></button>;
}
/** The heading of a screen. It takes the focus, so a screen reader starts at the top of the new screen. */
export function Heading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>;
}
/** Reads the lines when the screen opens or the words change, and falls silent when the screen closes. */
export function useGreeting(lines: readonly Spoken[], lang: string) {
  const words = JSON.stringify(lines);
  useEffect(() => { void sayAll(JSON.parse(words) as Spoken[], lang); return stop; }, [words, lang]);
}
/** The language of the open subject, for screen readers. */
export function usePageLanguage(lang: string) { useEffect(() => { document.documentElement.lang = lang; return () => { document.documentElement.lang = 'vi'; }; }, [lang]); }
/** True on screens where a road has room for four stops next to each other. */
export function useWide() {
  const read = () => window.innerWidth >= 760, [wide, setWide] = useState(read);
  useEffect(() => { const on = () => setWide(read()); addEventListener('resize', on); return () => removeEventListener('resize', on); }, []);
  return wide;
}

export const Confetti = ({ n }: { n: number }) => <Svg className="confetti" draw={Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 24 + (i % 2) * 74}%;animation-delay:${(i % 8) * .32}s">${i % 3 === 1 ? Art.pic('star') : i % 3 === 2 ? Art.pic('flower') : Art.clover(38)}</i>`).join('')} />;
/** Plays an animation class from the start, also when the element already has it. */
export function replay(el: Element | null | undefined, name: string) { if (!el) return; el.classList.remove(name); void el.getBoundingClientRect(); el.classList.add(name); }
/** Makes the thing that belongs to a word jump inside a scene. */
export const greet = (root: Element | null, word: string) => replay(root && [...root.querySelectorAll('[data-who]')].find(g => g.getAttribute('data-who') === word.toLowerCase()), 'hello');
