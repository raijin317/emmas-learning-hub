/* Games of patterns and listening: the way to the treasure, the one that got lost, the train, and the bubbles. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Block } from '#content';
import { Art } from '../../art/index.js';
import { Svg } from '../../Svg.tsx';
import { ListenButton, picture, Pics } from '../parts.tsx';
import { hintFor, mix } from '../steps.ts';
import { usePlay, type GameOf } from './play.ts';
import { Face, Goal, named, useRest, useRounds } from './rounds.tsx';

interface Round<G> { a: G; round: number; onRight: (said: Promise<boolean>) => void }

/* ---------- treasure path: one right tile in every row ---------- */
type Path = GameOf<'treasure-path'>;
export function TreasurePath({ a }: { a: Path }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <PathRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function PathRound({ a, round, onRight }: Round<Path>) {
  const play = usePlay(), { t } = play, q = a.items[round]!, [rows] = useState(() => q.steps.map(s => mix([s.right, ...s.wrong]))), [at, setAt] = useState(0), [tried, setTried] = useState<Block[]>([]), tries = useRef(0), last = round === a.items.length - 1, there = at === rows.length;
  const step = (tile: Block) => {
    void play.name(tile);
    if (tile !== q.steps[at]!.right) { setTried([...tried, tile]); play.miss(q.id); play.hint(hintFor(q.hints ?? a.hints, tries.current++)); return; }
    setTried([]); setAt(at + 1);
    if (at + 1 < rows.length) { play.clear(); return; }
    play.solve(q.id); onRight(play.praise(last && a.praise ? `${t.treasure} ${a.praise}` : t.treasure));
  };
  const hero = <Svg className="hero" draw={picture('kidhat')} />;
  return (
    <div className="hunt">
      <Goal what={q.prompt} big={[]} />
      <div className="stage trailmap">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        <div className="steps">
          <span className="stone first">{q.start && <Face of={q.start} />}{at === 0 && hero}</span>
          {rows.map((row, r) => <div key={r} className={`step-row ${r === at ? 'now' : r < at ? 'past' : 'later'}`}>{row.map((tile, i) => { const here = r < at && tile === q.steps[r]!.right; return <button key={i} type="button" className={`stone ${here ? 'right' : ''} ${r === at && tried.includes(tile) ? 'tried' : ''}`} disabled={r !== at || tried.includes(tile)} {...named(tile)} onClick={() => step(tile)}><Face of={tile} />{here && r === at - 1 && !there && hero}</button>; })}</div>)}
          <span className={`stone chest ${there ? 'yay' : ''}`}><Svg draw={picture('chest')} />{there && hero}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- odd one out: find it, then say why ---------- */
type Odd = GameOf<'odd-one-out'>;
export function OddOneOut({ a }: { a: Odd }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <OddRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function OddRound({ a, round, onRight }: Round<Odd>) {
  const play = usePlay(), { t } = play, q = a.items[round]!, [things] = useState(() => mix(q.things)), [reasons] = useState(() => mix(q.reasons)), [found, setFound] = useState(false), [solved, setSolved] = useState(false), [tried, setTried] = useState<string[]>([]), tries = useRef(0), last = round === a.items.length - 1;
  const miss = (what: string) => { setTried([...tried, what]); play.miss(q.id); play.hint(hintFor(q.hints ?? a.hints, tries.current++)); };
  const find = (thing: Block) => {
    const read = play.name(thing);
    if (thing.text !== q.odd) { miss(thing.text); return; }
    play.clear(); setFound(true); setTried([]); play.task([t.why]);
    void read.then(heard => { if (heard) void play.speak(t.why); });
  };
  const because = (reason: string) => {
    void play.name(reason);
    if (reason !== q.reason) { miss(reason); return; }
    setSolved(true); play.solve(q.id); onRight(play.praise(last && a.praise ? `${t.right} ${a.praise}` : t.right));
  };
  return (
    <div className="lost">
      <Goal what={found ? { text: t.why } : q.prompt} big={[]} />
      <div className={found ? 'stage yard flock found' : 'stage yard flock'}>
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        <div className="things" style={{ '--n': things.length } as CSSProperties}>{things.map((x, i) => <button key={i} type="button" className={`odd-card ${found && x.text === q.odd ? 'right' : ''} ${x.text.length > 8 ? 'small' : ''} ${found && x.text !== q.odd || tried.includes(x.text) ? 'tried' : ''}`} disabled={found || tried.includes(x.text)} {...named(x)} onClick={() => find(x)}><Face of={x} /></button>)}</div>
      </div>
      {found && <ul className="reasons">{reasons.map(r => <li key={r}><button type="button" className={`reason ${solved && r === q.reason ? 'right' : ''} ${tried.includes(r) ? 'tried' : ''}`} disabled={solved || tried.includes(r)} onClick={() => because(r)}>{r}</button><ListenButton label={`${t.listen}: ${r}`} onClick={() => void play.name(r)} /></li>)}</ul>}
    </div>
  );
}

/* ---------- missing piece: a train that waits for one wagon ---------- */
type Train = GameOf<'missing-piece'>;
export function MissingPiece({ a }: { a: Train }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction);
  return <TrainRound key={round} a={a} round={round} onRight={said => void next(said)} />;
}
function TrainRound({ a, round, onRight }: Round<Train>) {
  const play = usePlay(), { t } = play, q = a.items[round]!, right = q.cells[q.gap]!, [pieces] = useState(() => mix([right, ...q.others])), [solved, setSolved] = useState(false), [tried, setTried] = useState<Block[]>([]), tries = useRef(0), last = round === a.items.length - 1;
  const put = (piece: Block) => {
    void play.name(piece);
    if (piece !== right) { setTried([...tried, piece]); play.miss(q.id); play.hint(hintFor(q.hints ?? a.hints, tries.current++)); return; }
    setSolved(true); play.solve(q.id); onRight(play.praise(last && a.praise ? `${t.trainGoes} ${a.praise}` : t.trainGoes));
  };
  return (
    <div className="railway">
      <Goal what={q.prompt} big={[]} />
      <div className="stage yard track">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        {q.image && <Pics className="train-says" names={[q.image]} />}
        <div className={`train ${solved ? 'off' : ''}`}><Svg className="engine" draw={Art.engine()} />{q.cells.map((c, i) => (i === q.gap && !solved ? <span key={i} className="wagon waiting" role="img" aria-label={t.emptySlot}>?</span> : <span key={i} className={`wagon ${i === q.gap ? 'new' : ''}`} {...c.image ? { role: 'img', 'aria-label': c.text } : {}}><Face of={c} /></span>))}</div>
      </div>
      <div className="tray">{pieces.map((p, i) => <button key={i} type="button" className={`word-tile ${solved && p === right ? 'gone' : ''} ${tried.includes(p) ? 'tried' : ''}`} disabled={solved || tried.includes(p)} {...named(p)} onClick={() => put(p)}><Face of={p} /></button>)}</div>
    </div>
  );
}

/* ---------- catch by ear: listen, then tap the right bubble ---------- */
export function CatchByEar({ a }: { a: GameOf<'catch-by-ear'> }) {
  const { round, next } = useRounds(a.items.map(i => i.prompt), a.instruction, 900), play = usePlay(), { t } = play, q = a.items[round]!, [things] = useState(() => mix(a.things)), [caught, setCaught] = useState(-1), [resting, rest] = useRest(), tries = useRef(0), done = caught === round;
  useEffect(() => { tries.current = 0; }, [round]);
  const tap = (thing: Block) => {
    if (resting) return;
    void play.name(thing);
    if (thing.text !== q.answer) { rest(); play.miss(q.id); play.hint(q.hint ?? hintFor(a.hints, tries.current++)); return; }
    setCaught(round); play.solve(q.id); void next(play.praise(a.praise && round === a.items.length - 1 ? a.praise : t.right));
  };
  return (
    <div className="hearing">
      <button className="toy sun hear" type="button" onClick={() => void play.speak(q.prompt)}><Pics names={['ear']} />{t.again}</button>
      <div className="stage airy">
        <p className="count">{t.roundOf(round + 1, a.items.length)}</p>
        <div className="bubbles">{things.map((x, i) => <span key={i} className="bubble-place"><button type="button" className={`floating ${done && x.text === q.answer ? 'right' : ''}`} style={{ '--i': i } as CSSProperties} disabled={done} aria-disabled={resting} {...named(x)} onClick={() => tap(x)}><Face of={x} /></button></span>)}</div>
      </div>
    </div>
  );
}
