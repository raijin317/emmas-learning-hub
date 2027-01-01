/* The exercises of the worksheets: two columns, missing letters, one part changed. A word with a slip in it is never shown, not even after a wrong try. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { partsOf } from '#content/rhymes';
import { Art } from '../../art/index.js';
import { Icon, Svg } from '../../Svg.tsx';
import { Pics } from '../parts.tsx';
import { crossed, hintFor, mix } from '../steps.ts';
import { usePlay, type Of } from './play.ts';
import { Piece } from './practice.tsx';
import { Sign } from './rhymes.tsx';

type Side = 'a' | 'b';
interface Card { side: Side; i: number }
type Spot = [x: number, y: number];
const other = (side: Side): Side => (side === 'a' ? 'b' : 'a');
const curve = ([x1, y1]: Spot, [x2, y2]: Spot) => { const bend = (x2 - x1) * .45; return `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`; };

/** Tap one card on each side, or draw a line from one to the other. */
export function Columns({ a }: { a: Of<'columns'> }) {
  const play = usePlay(), t = play.t.paper, box = useRef<HTMLDivElement>(null), start = useRef<{ card: Card; x: number; y: number; moved: boolean } | null>(null), dragged = useRef(false);
  const [order] = useState(() => crossed(a.items.length)), [picked, setPicked] = useState<Card | null>(null), [joined, setJoined] = useState<number[]>([]), [shown, setShown] = useState<number[]>([]), [wrong, setWrong] = useState<[left: number, right: number] | null>(null), [pull, setPull] = useState<{ card: Card; to: Spot } | null>(null), [missed, setMissed] = useState<Record<number, number>>({});
  /* Where the lines begin and end: the middle of the inner edge of every card. */
  const [spots, setSpots] = useState<Record<string, Spot>>({});
  const measure = useCallback(() => {
    const at = box.current!.getBoundingClientRect(), all: Record<string, Spot> = {};
    for (const el of box.current!.querySelectorAll<HTMLElement>('[data-card]')) { const r = el.getBoundingClientRect(), name = el.dataset.card!; all[name] = [(name[0] === 'a' ? r.right : r.left) - at.left, r.top + r.height / 2 - at.top]; }
    setSpots(all);
  }, []);
  useLayoutEffect(() => { measure(); const watch = new ResizeObserver(measure); for (const el of [box.current!, ...box.current!.querySelectorAll('[data-card]')]) watch.observe(el); /* the cards too: on a turned tablet the gap can change while the whole stays as wide */ void document.fonts.ready.then(() => { if (box.current) measure(); }); return () => watch.disconnect(); }, [measure]);
  useEffect(() => { if (!wrong) return; const wait = setTimeout(() => setWrong(null), 900); return () => clearTimeout(wait); }, [wrong]);

  const connect = (from: Card, to: Card) => {
    const left = from.side === 'a' ? from.i : to.i, right = from.side === 'a' ? to.i : from.i, item = a.items[left]!, whole = `${item.a} ${item.b}`, all = [...joined, left];
    setPicked(null);
    if (left !== right) {
      const n = (missed[left] ?? 0) + 1; setMissed({ ...missed, [left]: n }); setWrong([left, right]); play.miss(item.id);
      if (!play.over(n)) { play.hint(n > 1 ? t.lookBelow : hintFor(a.hints, 0)); return; }
      setShown([...shown, left]); play.reveal(item.id);
    } else { play.solve(item.id); void play.praise(a.look === 'words' ? t.word(whole) : t.sentence(whole), whole); }
    setJoined(all); if (all.length === a.items.length) play.ready();
  };
  const tap = (card: Card) => {
    if (picked && picked.side !== card.side) { connect(picked, card); return; }
    void play.name(a.items[card.i]![card.side]); setPicked(picked?.i === card.i ? null : card);
  };
  const local = (e: PointerEvent): Spot => { const at = box.current!.getBoundingClientRect(); return [e.clientX - at.left, e.clientY - at.top]; };
  const drop = (e: PointerEvent) => {
    const s = start.current; start.current = null; setPull(null); dragged.current = !!s?.moved; if (!s?.moved) return;
    const near = 26, hit = [...box.current!.querySelectorAll<HTMLElement>(`[data-card^="${other(s.card.side)}"]:enabled`)].find(el => { const r = el.getBoundingClientRect(); return e.clientX > r.left - near && e.clientX < r.right + near && e.clientY > r.top - 4 && e.clientY < r.bottom + 4; });
    if (hit) connect(s.card, { side: other(s.card.side), i: Number(hit.dataset.card!.slice(1)) });
  };
  const card = (side: Side, i: number, row: number) => {
    const on = joined.includes(i), sel = (picked?.side === side && picked.i === i) || (pull?.card.side === side && pull.card.i === i), off = wrong?.[side === 'a' ? 0 : 1] === i;
    return <button key={`${side}${i}`} type="button" data-card={`${side}${i}`} data-ink={on ? i : undefined} style={{ gridRow: row + 2 }} className={`half of-${side} ${on ? 'on' : ''} ${sel ? 'sel' : ''} ${off ? 'off' : ''}`} disabled={on} aria-pressed={sel}
      onPointerDown={e => { start.current = { card: { side, i }, x: e.clientX, y: e.clientY, moved: false }; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { const s = start.current; if (!s) return; if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) s.moved = true; if (s.moved) setPull({ card: s.card, to: local(e) }); }}
      onPointerUp={drop} onPointerCancel={() => { start.current = null; setPull(null); }} onClick={() => { if (!dragged.current) tap({ side, i }); dragged.current = false; }}><span>{a.items[i]![side]}</span></button>;
  };
  const at = (name: string) => spots[name];
  return (
    <div className={`columns of-${a.look}`}>
      <div className="pair-cols" ref={box}>
        <b className="col-head of-a">{t.left}</b><b className="col-head of-b">{t.right}</b>
        {a.items.map((_, i) => card('a', i, i))}{order.map((i, row) => card('b', i, row))}
        <svg className="inks" aria-hidden="true">
          {joined.map(i => at(`a${i}`) && <path key={i} data-ink={i} pathLength={1} className={shown.includes(i) ? 'ink shown' : 'ink'} d={curve(at(`a${i}`)!, at(`b${i}`)!)} />)}
          {wrong && <path className="ink slip" d={curve(at(`a${wrong[0]}`)!, at(`b${wrong[1]}`)!)} />}
          {pull && <path className="ink live" d={curve(at(`${pull.card.side}${pull.card.i}`)!, pull.to)} />}
        </svg>
      </div>
      <ul className="finds">{a.items.map((item, i) => { const on = joined.includes(i), peek = !on && !play.test && (missed[i] ?? 0) > 1; return <li key={item.id} data-ink={on ? i : undefined} className={on ? 'on' : peek ? 'peek' : ''}>{on || peek ? <><Pics names={item.images} />{on && a.look === 'words' && <span>{item.a} {item.b}</span>}</> : <Svg draw={Art.clover(30, 0)} />}</li>; })}</ul>
    </div>
  );
}

/** Tap a letter for the word that is waiting, or drag it into any word. A wrong letter goes back: it is never written into the word. */
export function FillLetters({ a }: { a: Of<'fill-letters'> }) {
  const play = usePlay(), t = play.t.paper, slots = useRef<(HTMLElement | null)[]>([]), tries = useRef<Record<number, number>>({}), [full, setFull] = useState<number[]>([]), [shown, setShown] = useState<number[]>([]), [at, setAt] = useState(0), [no, setNo] = useState<{ i: number; n: number } | null>(null), done = full.length === a.items.length;
  const put = (letter: string, i: number) => {
    const item = a.items[i]!; if (full.includes(i)) return;
    const all = [...full, i], next = a.items.findIndex((_, k) => !all.includes(k));
    setAt(i);
    if (partsOf(item.word)!.onset !== letter) {
      const n = tries.current[i] = (tries.current[i] ?? 0) + 1; setNo({ i, n }); play.miss(item.id);
      if (!play.over(n)) { play.hint(hintFor(item.hints, n - 1)); return; }
      setShown([...shown, i]); play.reveal(item.id);
    } else { play.solve(item.id); void play.praise(next < 0 ? t.filled : t.word(item.word), item.word); }
    setFull(all); setNo(null); if (next < 0) play.ready(); else setAt(next);
  };
  return (
    <div className="fill">
      {a.rule && <p className="memo"><b>{t.memo}</b> {a.rule}</p>}
      <div className={`blanks n${a.items.length}`}>{a.items.map((item, i) => {
        const p = partsOf(item.word)!, on = full.includes(i);
        return (
          <button key={item.id} type="button" className={`blank ${on ? (shown.includes(i) ? 'on shown' : 'on') : at === i ? 'now' : ''} ${no?.i === i ? `no n${no.n % 2}` : ''}`} aria-pressed={at === i && !on} aria-label={on ? item.word : t.blank(i + 1)} onClick={() => { if (!on) setAt(i); void play.name(item.word); }}>
            <Pics names={[item.image]} /><span className="word"><i className="hole" ref={el => { slots.current[i] = el; }}>{on ? p.onset : ''}</i>{item.word.slice(p.onset.length)}</span>
          </button>
        );
      })}</div>
      {!done && <div className="tray">{a.letters.map(l => <Piece key={l} targets={() => slots.current.map((el, i) => (full.includes(i) ? null : el?.closest('.blank')))} onPlace={i => put(l, i)} onTap={() => put(l, at)}>{l}</Piece>)}</div>}
    </div>
  );
}

const plain = (word: string) => word.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/gu, '').normalize('NFC');
/** A wrong tile still makes a real word; it is shown and read, so the child hears that it does not belong to the picture. */
export function SwapPart({ a, q }: { a: Of<'swap-part'>; q: Of<'swap-part'>['items'][number] }) {
  const play = usePlay(), { t } = play, slot = useRef<HTMLSpanElement>(null), [tiles] = useState(() => mix(q.choices)), [made, setMade] = useState<string | null>(null), [shown, setShown] = useState(false), solved = made === q.to.word, tries = useRef(0), timer = useRef<ReturnType<typeof setTimeout>>(undefined), tone = a.part === 'tone';
  useEffect(() => () => clearTimeout(timer.current), []);
  const split = (word: string): [onset: string, rest: string] => { const n = partsOf(word)!.onset.length; return [word.slice(0, n), word.slice(n)]; };
  const mark = (word: string): ReactNode => { const { tone } = partsOf(word)!; return tone === 'ngang' ? <small>{t.noTone}</small> : <><Sign tone={tone} /><small>{tone}</small></>; };
  const label = (word: string): ReactNode => (tone ? mark(word) : split(word)[a.part === 'onset' ? 0 : 1]);
  const pick = (word: string) => {
    clearTimeout(timer.current); setMade(word);
    if (word === q.to.word) { play.solve(q.id); void play.praise(t.paper.changed(q.from.word, word), word); play.ready(); return; }
    play.miss(q.id); tries.current++;
    if (play.over(tries.current)) { setMade(q.to.word); setShown(true); play.reveal(q.id); play.ready(); return; }
    void play.name(word); play.hint(`${t.paper.otherWord(word)} ${t.paper.lookAgain}`, null, t.paper.lookAgain);
    timer.current = setTimeout(() => setMade(null), 2200);
  };
  const [onset, rest] = split(q.from.word), now = made ? split(made) : null;
  const written = (word: [string, string] | null, hole: boolean) => {
    const piece = (k: 0 | 1, hot: boolean) => (hot ? <span ref={hole ? slot : undefined} className={`hot-part ${hole ? (word ? 'set' : 'hole') : ''}`}>{word?.[k] ?? ''}</span> : <span>{word?.[k] ?? [onset, rest][k]}</span>);
    return <span className="word">{piece(0, a.part === 'onset')}{piece(1, a.part === 'rhyme')}</span>;
  };
  return (
    <div className="swap">
      <div className="change">
        <button type="button" className="swap-side" aria-label={t.hearWord(q.from.word)} onClick={() => void play.speak(q.from.word)}><Pics names={[q.from.image]} />{tone ? <><span className="word">{q.from.word}</span><span className="mark-of hot-part">{mark(q.from.word)}</span></> : written([onset, rest], false)}</button>
        <span className="arrow" aria-hidden="true"><Icon name="next" /></span>
        <button type="button" className={`swap-side to ${solved ? (shown ? 'ok shown' : 'ok') : made ? 'try' : ''}`} aria-label={t.paper.second} onClick={() => void play.speak(q.to.word)}><Pics names={[q.to.image]} className={solved ? 'yay' : ''} />{tone ? <><span className="word">{made ?? plain(q.to.word)}</span><span ref={slot} className={`mark-of hot-part ${made ? 'set' : 'hole'}`}>{made && mark(made)}</span></> : written(now, true)}</button>
      </div>
      <div className="tray">{tiles.map(word => <Piece key={word} disabled={solved} look={tone ? 'of-tone' : ''} targets={() => [slot.current?.closest('.swap-side')]} onPlace={() => pick(word)} onTap={() => pick(word)} {...tone && partsOf(word)!.tone !== 'ngang' ? { 'aria-label': t.toneName(partsOf(word)!.tone) } : {}}>{label(word)}</Piece>)}</div>
    </div>
  );
}
