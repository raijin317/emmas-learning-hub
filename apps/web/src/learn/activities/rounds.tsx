/* What every game in rounds has: one round after another, the question of the round, and the things to tap. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Block } from '#content';
import { ListenButton, Pics } from '../parts.tsx';
import { strong } from '../steps.ts';
import type { Spoken } from '../voice.ts';
import { usePlay } from './play.ts';

/** Without movement there is nothing to wait for but a short look. */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The next round waits until the praise has been read and the animation is over. */
export function useRounds(prompts: Spoken[], instruction: Spoken, pause = 2100) {
  const play = usePlay(), [round, setRound] = useState(0), live = useRef(true), lines = useRef({ prompts, instruction });
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => {
    if (!round) return;
    const { prompts, instruction } = lines.current;
    play.task([instruction, prompts[round]!]); void play.speak(prompts[round]!);
  }, [round, play]);
  const next = useCallback(async (said: Promise<boolean>) => {
    await Promise.all([said, new Promise(ok => setTimeout(ok, calm() ? Math.min(pause, 700) : pause))]);
    if (!live.current) return;
    if (round + 1 < lines.current.prompts.length) { play.clear(); setRound(round + 1); } else play.ready();
  }, [round, play, pause]);
  return { round, next };
}
/** After an answer the buttons rest for a moment: a child who taps twice means one answer, and has not seen the next thing yet. */
export function useRest(): [resting: boolean, rest: () => void] {
  const [resting, setResting] = useState(false), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [resting, () => { clearTimeout(timer.current); setResting(true); timer.current = window.setTimeout(() => setResting(false), 600); }];
}
export function Goal({ what, big }: { what: { text: string; speech?: string | null; audio?: string | null }; big: readonly string[] }) {
  const play = usePlay();
  return <div className="goal"><ListenButton label={play.t.listen} onClick={() => void play.speak(what)} /><span>{strong(what.text, big).map(([part, bold], i) => (bold ? <b key={i}>{part}</b> : part))}</span></div>;
}
/** What stands on a tile: the picture when there is one, otherwise the words. games.css makes long words smaller, so they never leave their tile. */
export const Face = ({ of }: { of: Block }) => (of.image ? <Pics names={[of.image]} /> : <span className={of.text.length > 6 ? 'words long' : 'words'} style={{ '--len': Math.max(...of.text.split(/\s+/).map(w => w.length)) } as CSSProperties}>{of.text}</span>);
/** A picture has no words on it, so a screen reader gets them here. */
export const named = (b: Block) => (b.image ? { 'aria-label': b.text } : {});
