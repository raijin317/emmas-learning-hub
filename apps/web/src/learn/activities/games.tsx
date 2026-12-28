/* Games. The move that wins the game is the skill of the lesson; nobody loses, a wrong try gives a hint. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Art } from '../../art/index.js';
import { Svg } from '../../Svg.tsx';
import { ListenButton, picture } from '../parts.tsx';
import { hintFor, strong } from '../steps.ts';
import type { Spoken } from '../voice.ts';
import { usePlay, type GameOf } from './play.ts';
import { useOrder } from './practice.tsx';

/** The next round waits until the praise has been read and the animation is over. */
function useRounds(prompts: Spoken[], instruction: Spoken) {
  const play = usePlay(), [round, setRound] = useState(0), live = useRef(true), lines = useRef({ prompts, instruction });
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => {
    if (!round) return;
    const { prompts, instruction } = lines.current;
    play.task([instruction, prompts[round]!]); void play.speak(prompts[round]!);
  }, [round, play]);
  const next = useCallback(async (said: Promise<boolean>) => {
    await Promise.all([said, new Promise(ok => setTimeout(ok, 2100))]);
    if (!live.current) return;
    if (round + 1 < lines.current.prompts.length) { play.clear(); setRound(round + 1); } else play.ready();
  }, [round, play]);
  return { round, next };
}
function Goal({ what, big }: { what: { text: string; speech?: string | null; audio?: string | null }; big: readonly string[] }) {
  const play = usePlay();
  return <div className="goal"><ListenButton label={play.t.listen} onClick={() => void play.speak(what)} /><span>{strong(what.text, big).map(([part, bold], i) => (bold ? <b key={i}>{part}</b> : part))}</span></div>;
}

/* ---------- load the boat: baskets that add up to the goal, or exactly the things that were asked for ---------- */
type Boat = GameOf<'load-the-boat'>;
export function LoadTheBoat({ a }: { a: Boat }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <BoatRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function BoatRound({ a, round, onRight }: { a: Boat; round: number; onRight: (said: Promise<boolean>) => void }) {
  const play = usePlay(), { t } = play, q = a.items[round]!, [load, setLoad] = useState<number[]>([]), [sails, setSails] = useState(false), tries = useRef(0), last = round === a.items.length - 1;
  const crates = q.mode === 'sum' ? q.choices.map(n => ({ n, label: t.basket(n, q.unit), draw: Art.basketOf(n, q.image) })) : q.choices.map(c => ({ n: 0, label: c.text, draw: picture(c.image) }));
  const sum = load.reduce((n, i) => n + crates[i]!.n, 0), names = load.map(i => crates[i]!.label);
  const sink = q.mode === 'sum' ? Math.max(-8, Math.min(18, (sum - q.goal) * 3)) : load.length * 3;
  const move = (i: number) => { play.clear(); setLoad(load.includes(i) ? load.filter(x => x !== i) : [...load, i]); };
  const go = () => {
    const right = q.mode === 'sum' ? sum === q.goal : names.length === q.goal.length && q.goal.every(g => names.includes(g));
    if (right) {
      setSails(true); play.solve(q.id);
      const good = q.mode === 'sum' ? t.full(`${load.map(i => crates[i]!.n).join(' + ')} = ${q.goal}`) : a.praise ?? t.sailed;
      onRight(play.praise(q.mode === 'sum' && last && a.praise ? `${good} ${a.praise}` : good)); return;
    }
    const nudge = hintFor(a.hints, Math.max(0, tries.current - (q.mode === 'sum' ? 2 : 0)));
    play.miss(q.id);
    if (!load.length) play.hint(t.emptyBoat);
    else if (q.mode === 'pick') play.hint(`${nudge} ${q.prompt.text}`);
    else { const far = sum < q.goal ? t.less(sum, q.goal - sum, q.unit) : t.more(sum, q.unit); play.hint(tries.current < 2 ? far : `${far} ${nudge}`); }
    tries.current++;
  };
  const crate = (i: number) => <button key={i} className="crate" type="button" aria-label={crates[i]!.label} disabled={sails} onClick={() => move(i)}><Svg draw={crates[i]!.draw} />{q.mode === 'sum' && <b>{crates[i]!.n}</b>}</button>;
  return (
    <div className={q.mode === 'pick' ? 'river animals' : 'river'}>
      <Goal what={q.prompt} big={q.mode === 'sum' ? [String(q.goal)] : q.goal} />
      <div className="stage water">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p><Svg className="bank" draw={picture('bamboo') + picture('house')} /><Svg className="river-sun" draw={picture('sun')} />
        <div className={sails ? 'boat sail' : 'boat'} style={{ '--sink': `${sink}px` } as object}>
          <div className="load">{load.map(crate)}</div><Svg className="rower" draw={picture(a.rower ?? 'kidhat')} /><Svg draw={Art.svg(226, 78, Art.book.boat![2](), 'hull')} />
        </div>
        <Svg className="wave" draw={Art.wave()} />
      </div>
      <div className="tray crates">{crates.map((_, i) => i).filter(i => !load.includes(i)).map(crate)}</div>
      <button className="toy grass run" type="button" disabled={sails} onClick={go}>{t.sail}</button>
    </div>
  );
}

/* ---------- build the bridge: planks in the right order ---------- */
type Bridge = GameOf<'bridge-builder'>;
export function BridgeBuilder({ a }: { a: Bridge }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <BridgeRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function BridgeRound({ a, round, onRight }: { a: Bridge; round: number; onRight: (said: Promise<boolean>) => void }) {
  const play = usePlay(), { t } = play, q = a.items[round]!, tries = useRef(0), last = round === a.items.length - 1;
  const { row, solved, left, put, back } = useOrder(q.pieces, {
    put: piece => void play.name(piece),
    wrong() { play.miss(q.id); play.hint(tries.current ? hintFor(q.hints ?? a.hints, tries.current - 1) : t.plankBack); tries.current++; },
    right() { play.solve(q.id); onRight(play.praise(last && a.praise ? `${t.crossed} ${a.praise}` : t.crossed)); },
  });
  const long = q.pieces.join('').length > 18 && q.pieces.length > 3;
  return (
    <div className={`crossing ${solved ? 'ok' : ''} ${long ? 'long' : ''}`} style={{ '--n': q.pieces.length } as CSSProperties}>
      <Goal what={q.prompt} big={[]} />
      <div className="stage gorge">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p><Svg className="river-sun" draw={picture('sun')} /><Svg className="far-side" draw={picture('house')} /><Svg className="crosser" draw={picture('kidhat')} />
        <div className="planks" role="group" aria-label={t.bridge}>{row.map((i, at) => (i === null ? <span key={at} className="plank hole" /> : <button key={at} type="button" className="plank" disabled={solved} onClick={() => back(at)}>{q.pieces[i]}</button>))}</div>
        <Svg className="wave" draw={Art.wave()} />
      </div>
      <div className="tray">{left.map(i => <button key={i} type="button" className="word-tile" onClick={() => put(i)}>{q.pieces[i]}</button>)}</div>
    </div>
  );
}
