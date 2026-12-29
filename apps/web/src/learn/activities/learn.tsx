/* Learning by doing: counting, putting together, jumping along a line, exploring a picture. */
import { useRef, useState } from 'react';
import { Art } from '../../art/index.js';
import { Svg } from '../../Svg.tsx';
import { inWords } from '../numbers.ts';
import { greet, picture, replay } from '../parts.tsx';
import { usePlay, type Of } from './play.ts';
import { Marked, useRhymes } from './rhymes.tsx';

/** A basket holds at most 10 things; more go into a second basket. */
const baskets = (n: number, image: string) => (n > 10 ? Art.basketOf(10, image) + Art.basketOf(n - 10, image) : Art.basketOf(n, image));

const ON_TREE = [[35, 36], [48, 15], [59, 42], [73, 26], [47, 46], [62, 14]];
export function TapCount({ a }: { a: Of<'tap-count'> }) {
  const play = usePlay(), { t } = play, [taken, setTaken] = useState<number[]>([]), n = taken.length, tree = a.image === 'orange' && a.count <= ON_TREE.length;
  const take = (i: number) => {
    if (taken.includes(i)) return;
    setTaken([...taken, i]); void play.name(inWords(n + 1, play.lang));
    if (n + 1 === a.count) { void play.praise(a.praise ?? t.counted); play.ready(); }
  };
  const things = Array.from({ length: a.count }, (_, i) => ({ i, turn: taken.indexOf(i) }));
  if (!tree) return (
    <div className="stage yard tank">{things.map(({ i, turn }) => <button key={i} type="button" className={turn < 0 ? 'thing' : 'thing on'} disabled={turn >= 0} aria-label={t.thing(i + 1)} onClick={() => take(i)}><Svg draw={picture(a.image)} />{turn >= 0 && <b>{turn + 1}</b>}</button>)}</div>
  );
  return (
    <div className="stage orchard"><Svg draw={Art.scene('market')} />
      {things.map(({ i, turn }) => <button key={i} type="button" className={turn < 0 ? 'fruit' : 'fruit on'} disabled={turn >= 0} aria-label={t.thing(i + 1)} onClick={() => take(i)}
        style={turn < 0 ? { left: `${ON_TREE[i]![0]}%`, top: `${ON_TREE[i]![1]}%` } : { left: `${50 + (turn - (a.count - 1) / 2) * 6}%`, top: '71%' }}><Svg draw={picture(a.image)} /></button>)}
      <div key={n} className={n ? 'big-basket bump' : 'big-basket'} aria-hidden="true"><Svg draw={Art.svg(200, 92, Art.wicker())} /><b>{n || ''}</b></div>
    </div>
  );
}

export function MergeGroups({ a }: { a: Of<'merge-groups'> }) {
  const play = usePlay(), { t } = play, [state, setState] = useState<'apart' | 'joining' | 'one'>('apart'), sum = a.a + a.b;
  const pile = (n: number, side: string) => <div className={`pile ${side}`}><Svg draw={baskets(n, a.image)} /><strong>{n}</strong></div>;
  const buddy = (i: 0 | 1, side: string) => a.owners && <Svg className={`buddy ${side} ${state === 'one' ? 'yay' : ''}`} draw={picture(a.owners[i])} />;
  const merge = () => { setState('joining'); setTimeout(() => setState('one'), 520); void play.praise(a.praise ?? `${a.a} + ${a.b} = ${sum}`); play.ready(); };
  return (
    <>
      <div className="stage yard">{buddy(0, 'l')}
        <div className={`merge ${state === 'joining' ? 'joined' : ''}`}>{state === 'one' ? pile(sum, sum > 10 ? 'sum two' : 'sum') : <>{pile(a.a, 'l')}<span className="op">+</span>{pile(a.b, 'r')}</>}</div>{buddy(1, 'r')}
      </div>
      {state === 'apart' ? <button className="toy sun" type="button" onClick={merge}>{t.merge}</button> : <p className="equation">{a.a} + {a.b} = <b>{sum}</b></p>}
    </>
  );
}

export function NumberLine({ a }: { a: Of<'number-line'> }) {
  const play = usePlay(), { t } = play, [at, setAt] = useState(a.from), end = a.from + a.by, frog = useRef<HTMLElement>(null);
  /* Eleven lily pads fit on a phone. A longer line starts near the frog. */
  const pads = Math.min(a.max, 10) + 1, first = Math.max(0, Math.min(a.from, a.max - pads + 1)), put = (n: number) => `${(n - first + .5) / pads * 100}%`;
  const jump = () => {
    if (at >= end) return;
    setAt(at + 1); replay(frog.current, 'jump'); void play.name(inWords(at + 1, play.lang));
    if (at + 1 === end) { void play.praise(a.praise ?? `${a.from} + ${a.by} = ${end}`); play.ready(); }
  };
  return (
    <div className="line-wrap">
      <div className="stage pond"><Svg className="pond-duck" draw={picture('duck')} /><Svg className="pond-lotus" draw={picture('lotus')} />
        <div className="line" style={{ gridTemplateColumns: `repeat(${pads}, minmax(0, 1fr))` }}>
          {Array.from({ length: pads }, (_, i) => first + i).map(n => <span key={n} className={`pad ${n === a.from ? 'start-pad' : ''} ${n > a.from && n <= at ? 'on' : ''}`}>{n}</span>)}
          <i ref={frog} className="frog" aria-hidden="true" style={{ left: put(at) }}><Svg draw={picture('frog')} /></i>
        </div>
      </div>
      <p className="equation"><span>{a.from} + {a.by} = </span><b>{at === end ? end : '?'}</b></p>
      <button className="toy grass" type="button" disabled={at === end} onClick={jump}>{t.jump}</button>
    </div>
  );
}

export function PictureExplore({ a }: { a: Of<'picture-explore'> }) {
  const play = usePlay(), { t } = play, [found, setFound] = useState<number[]>([]), stage = useRef<HTMLDivElement>(null), rhymes = useRhymes();
  const tap = (i: number) => {
    const word = a.spots[i]!.word;
    greet(stage.current, word); void play.name(word);
    if (found.includes(i)) return;
    setFound([...found, i]);
    if (found.length + 1 === a.spots.length) { void play.praise(a.praise ?? t.spots(0)); play.ready(); }
  };
  return (
    <>
      <div className="stage find" ref={stage}><Svg draw={Art.scene(a.scene)} />{a.spots.map((s, i) => <button key={i} type="button" className={found.includes(i) ? 'spot on' : 'spot'} style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-label={found.includes(i) ? s.word : t.find} onClick={() => tap(i)}><span><Marked text={s.word} rhymes={rhymes} /></span></button>)}</div>
      <p className="count">{t.spots(a.spots.length - found.length)}</p>
    </>
  );
}
