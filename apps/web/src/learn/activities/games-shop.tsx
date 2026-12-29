/* Games of counting and sorting: the market stall, the baskets and the scale. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Art } from '../../art/index.js';
import { Svg } from '../../Svg.tsx';
import { picture, Pics } from '../parts.tsx';
import { hintFor, mix } from '../steps.ts';
import { usePlay, type GameOf } from './play.ts';
import { Piece } from './practice.tsx';
import { Face, Goal, named, useRest, useRounds } from './rounds.tsx';

interface Round<G> { a: G; round: number; onRight: (said: Promise<boolean>) => void }

/* ---------- market stall: exactly what the customer asked for, and as many of it ---------- */
type Market = GameOf<'market-stall'>;
/** A child who taps on and on still sees the whole basket. */
const FULL = 12;
export function MarketStall({ a }: { a: Market }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <StallRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function StallRound({ a, round, onRight }: Round<Market>) {
  const play = usePlay(), { t } = play, q = a.items[round]!, [basket, setBasket] = useState<number[]>([]), [sold, setSold] = useState(false), [resting, rest] = useRest(), tries = useRef(0), last = round === a.items.length - 1;
  const add = (g: number) => { if (basket.length >= FULL) { play.hint(t.basketFull); return; } play.clear(); void play.name(q.goods[g]!.text); setBasket([...basket, g]); };
  const give = () => {
    if (resting) return;
    if (!basket.length) { play.hint(t.emptyBasket); return; }
    if (q.goods.every((g, i) => basket.filter(x => x === i).length === g.want)) { setSold(true); play.solve(q.id); onRight(play.praise(last && a.praise ? `${t.sold} ${a.praise}` : t.sold)); return; }
    rest(); play.miss(q.id); play.hint(`${t.notSold} ${hintFor(q.hints ?? a.hints, tries.current++)}`);
  };
  return (
    <div className="shop">
      <div className="caller"><Svg className={sold ? 'customer yay' : 'customer'} draw={picture(q.customer ?? 'mum')} /><Goal what={q.prompt} big={[]} /></div>
      <div className="stage stall">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        <div className="counter">{q.goods.map((g, i) => <button key={i} type="button" className="ware" aria-label={g.text} disabled={sold} onClick={() => add(i)}><Pics names={[g.image]} /></button>)}</div>
      </div>
      <div className="shop-basket" role="group" aria-label={t.myBasket}>{basket.map((g, i) => <button key={i} type="button" className="in-basket" aria-label={q.goods[g]!.text} disabled={sold} onClick={() => { play.clear(); setBasket(basket.toSpliced(i, 1)); }}><Pics names={[q.goods[g]!.image]} /></button>)}{!basket.length && <span className="empty-basket">{t.myBasket}</span>}</div>
      <button className="toy grass run" type="button" disabled={sold} aria-disabled={resting} onClick={give}>{t.give}</button>
    </div>
  );
}

/* ---------- sort into baskets: one thing after another, dragged or sent there with a tap ---------- */
export function SortBaskets({ a }: { a: GameOf<'sort-baskets'> }) {
  const play = usePlay(), { t } = play, [things] = useState(() => mix(a.items)), [at, setAt] = useState(0), [resting, rest] = useRest(), tries = useRef(0), baskets = useRef<(HTMLButtonElement | null)[]>([]), q = things[at], instruction = useRef(a.instruction);
  useEffect(() => { if (q) play.task([instruction.current, q.thing]); }, [play, q]);
  const drop = (b: number) => {
    if (!q) return;
    rest();
    if (a.baskets[b]!.id !== q.basket) { play.miss(q.id); play.hint(q.hint ?? hintFor(a.hints, tries.current++)); return; }
    play.solve(q.id); tries.current = 0; setAt(at + 1);
    const next = things[at + 1];
    if (next) void play.praise(t.right).then(heard => { if (heard) void play.speak(next.thing); });
    else { void play.praise(a.praise ?? t.great); play.ready(); }
  };
  return (
    <div className="sorting">
      <div className="stage yard sort-yard"><p className="count">{q ? t.toSort(things.length - at) : t.allSorted}</p>
        {q && <Piece key={q.id} look={`sort-card ${q.thing.text.length > 8 ? 'small' : ''}`} {...named(q.thing)} targets={() => baskets.current} onPlace={drop} onTap={() => void play.name(q.thing)}><Face of={q.thing} /></Piece>}{!q && <Pics names={['star']} className="yay sorted" />}
      </div>
      <div className="sort-baskets" style={{ '--n': a.baskets.length } as CSSProperties}>{a.baskets.map((b, i) => (
        <button key={b.id} ref={el => { baskets.current[i] = el; }} type="button" className="sort-basket" disabled={!q} aria-disabled={resting} onClick={() => { if (!resting) drop(i); }}>
          <span className="inside" aria-hidden="true">{things.slice(0, at).filter(x => x.basket === b.id).map(x => <i key={x.id}><Face of={x.thing} /></i>)}</span>
          <Svg className="wicker" draw={Art.emptyBasket()} /><b>{b.image && <Pics names={[b.image]} />}{b.text}</b>
        </button>))}
      </div>
    </div>
  );
}

/* ---------- balance scale: put on or take off until both sides are the same ---------- */
type Scale = GameOf<'balance-scale'>;
export function BalanceScale({ a }: { a: Scale }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <ScaleRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function ScaleRound({ a, round, onRight }: Round<Scale>) {
  const play = usePlay(), { t } = play, q = a.items[round]!, [n, setN] = useState(q.right), [weighed, setWeighed] = useState(false), [resting, rest] = useRest(), tries = useRef(0), last = round === a.items.length - 1;
  const total = q.left.reduce((sum, x) => sum + x, 0), level = weighed && n === total;
  const change = (by: number) => { play.clear(); setWeighed(false); setN(n + by); };
  /* The scale only moves when it is asked, so the child counts instead of watching it. */
  const weigh = () => {
    if (resting) return;
    setWeighed(true);
    if (n === total) { play.solve(q.id); const said = `${q.left.length > 1 ? `${q.left.join(' + ')} = ${total}.` : t.bothHave(n, q.unit)} ${t.level}`; onRight(play.praise(last && a.praise ? `${said} ${a.praise}` : said)); return; }
    const far = n < total ? t.leftHeavy : t.rightHeavy; rest(); play.miss(q.id);
    play.hint(tries.current ? `${far} ${hintFor(q.hints ?? a.hints, tries.current - 1)}` : far); tries.current++;
  };
  const load = (count: number, key: number) => <span key={key} className="weight"><Svg draw={Art.basketOf(count, q.image)} /><b>{count}</b></span>;
  return (
    <div className="weighing">
      <Goal what={q.prompt} big={[]} />
      <div className={`stage yard scales ${level ? 'level' : ''}`} style={{ '--tilt': weighed ? Math.max(-3, Math.min(3, n - total)) : 0 } as CSSProperties}>
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        <Svg className="scale-post" draw={Art.scalePost()} /><i className="beam" />
        <div className="pan left">{q.left.map(load)}</div><div className="pan right">{load(n, 0)}</div>
      </div>
      <div className="hands">
        <button className="toy sun" type="button" aria-label={t.takeOne(q.unit)} disabled={level || n <= 0} onClick={() => change(-1)}>− 1</button>
        <button className="toy grass run" type="button" disabled={level} aria-disabled={resting} onClick={weigh}>{t.weigh}</button>
        <button className="toy sun" type="button" aria-label={t.addOne(q.unit)} disabled={level || n >= 10} onClick={() => change(1)}>+ 1</button>
      </div>
    </div>
  );
}
