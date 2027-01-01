/* The three new kinds of exercise: two columns, missing letters, one part changed. A misspelt word never appears, not even after a wrong try. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { partsOf, type Tone } from '#content/rhymes';
import { Icon, Svg } from '../../apps/web/src/Svg.tsx';
import { Art } from '../../apps/web/src/art/index.js';
import { usePlay } from '../../apps/web/src/learn/activities/play.ts';
import { Piece } from '../../apps/web/src/learn/activities/practice.tsx';
import { Pics } from '../../apps/web/src/learn/parts.tsx';
import { hintFor, mix } from '../../apps/web/src/learn/steps.ts';
import type { ColumnsTask, FillTask, SwapTask } from './sheets.ts';

type Side = 'a' | 'b';
interface Card { side: Side; i: number }
type Spot = [x: number, y: number];
const other = (side: Side): Side => (side === 'a' ? 'b' : 'a');
/** The right column: no card stands next to its partner, so lines that go straight across are never the answer. */
const apart = (n: number): number[] => { for (;;) { const row = mix(Array.from({ length: n }, (_, i) => i)); if (row.every((x, i) => x !== i)) return row; } };
const curve = ([x1, y1]: Spot, [x2, y2]: Spot) => { const bend = (x2 - x1) * .45; return `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`; };

/** Tap one card on each side, or draw a line from one to the other. */
export function Columns({ a }: { a: ColumnsTask }) {
  const play = usePlay(), box = useRef<HTMLDivElement>(null), start = useRef<{ card: Card; x: number; y: number; moved: boolean } | null>(null), dragged = useRef(false);
  const [order] = useState(() => apart(a.items.length)), [picked, setPicked] = useState<Card | null>(null), [joined, setJoined] = useState<number[]>([]), [wrong, setWrong] = useState<[number, number] | null>(null), [pull, setPull] = useState<{ card: Card; to: Spot } | null>(null), [missed, setMissed] = useState<Record<number, number>>({});
  /* Where the lines begin and end: the middle of the inner edge of every card. */
  const [spots, setSpots] = useState<Record<string, Spot>>({});
  const measure = useCallback(() => {
    const at = box.current!.getBoundingClientRect(), all: Record<string, Spot> = {};
    for (const el of box.current!.querySelectorAll<HTMLElement>('[data-card]')) { const r = el.getBoundingClientRect(), name = el.dataset.card!; all[name] = [(name[0] === 'a' ? r.right : r.left) - at.left, r.top + r.height / 2 - at.top]; }
    setSpots(all);
  }, []);
  useLayoutEffect(() => { measure(); const watch = new ResizeObserver(measure); watch.observe(box.current!); void document.fonts.ready.then(() => { if (box.current) measure(); }); return () => watch.disconnect(); }, [measure]);
  useEffect(() => { if (!wrong) return; const wait = setTimeout(() => setWrong(null), 900); return () => clearTimeout(wait); }, [wrong]);

  const connect = (from: Card, to: Card) => {
    const left = from.side === 'a' ? from.i : to.i, right = from.side === 'a' ? to.i : from.i, item = a.items[left]!;
    setPicked(null);
    if (left !== right) {
      const n = (missed[left] ?? 0) + 1; setMissed({ ...missed, [left]: n }); setWrong([left, right]); play.miss(item.id);
      play.hint(n > 1 ? 'Con nhìn hình vừa hiện ra ở dưới nhé.' : hintFor(a.hints, 0)); return;
    }
    const all = [...joined, left]; setJoined(all); play.solve(item.id);
    void play.praise(a.look === 'words' ? `Đúng rồi, ${item.whole}!` : `Đúng rồi! ${item.whole}`, item.whole);
    if (all.length === a.items.length) play.ready();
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
    return <button key={i} type="button" data-card={`${side}${i}`} data-ink={on ? i : undefined} style={{ gridRow: row + 2 }} className={`half of-${side} ${on ? 'on' : ''} ${sel ? 'sel' : ''} ${off ? 'off' : ''}`} disabled={on} aria-pressed={sel}
      onPointerDown={e => { start.current = { card: { side, i }, x: e.clientX, y: e.clientY, moved: false }; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { const s = start.current; if (!s) return; if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 10) s.moved = true; if (s.moved) setPull({ card: s.card, to: local(e) }); }}
      onPointerUp={drop} onPointerCancel={() => { start.current = null; setPull(null); }} onClick={() => { if (!dragged.current) tap({ side, i }); dragged.current = false; }}><span>{a.items[i]![side]}</span></button>;
  };
  const at = (name: string) => spots[name];
  return (
    <div className={`columns of-${a.look}`}>
      <div className="two" ref={box}>
        <b className="col-head of-a">Cột A</b><b className="col-head of-b">Cột B</b>
        {a.items.map((_, i) => card('a', i, i))}{order.map((i, row) => card('b', i, row))}
        <svg className="lines" aria-hidden="true">
          {joined.map(i => at(`a${i}`) && <path key={i} data-ink={i} pathLength={1} className="ink" d={curve(at(`a${i}`)!, at(`b${i}`)!)} />)}
          {wrong && <path className="ink slip" d={curve(at(`a${wrong[0]}`)!, at(`b${wrong[1]}`)!)} />}
          {pull && <path className="ink live" d={curve(at(`${pull.card.side}${pull.card.i}`)!, pull.to)} />}
        </svg>
      </div>
      <ul className="found">{a.items.map((item, i) => { const on = joined.includes(i), peek = !on && (missed[i] ?? 0) > 1; return <li key={item.id} data-ink={on ? i : undefined} className={on ? 'on' : peek ? 'peek' : ''}>{on || peek ? <><Pics names={item.images} />{on && a.look === 'words' && <span>{item.whole}</span>}</> : <Svg draw={Art.clover(30, 0)} />}</li>; })}</ul>
    </div>
  );
}

/** Tap a letter for the word that is waiting, or drag it into any word. A wrong letter goes back: it is never written into the word. */
export function FillLetters({ a }: { a: FillTask }) {
  const play = usePlay(), slots = useRef<(HTMLElement | null)[]>([]), tries = useRef<Record<number, number>>({}), [full, setFull] = useState<number[]>([]), [at, setAt] = useState(0), [no, setNo] = useState<{ i: number; n: number } | null>(null), done = full.length === a.items.length;
  const put = (letter: string, i: number) => {
    const item = a.items[i]!; if (full.includes(i)) return;
    setAt(i);
    if (partsOf(item.word)!.onset !== letter) { const n = tries.current[i] = (tries.current[i] ?? 0) + 1; setNo({ i, n }); play.miss(item.id); play.hint(hintFor(item.hints, n - 1)); return; }
    const all = [...full, i], next = a.items.findIndex((_, k) => !all.includes(k)); setFull(all); setNo(null); play.solve(item.id);
    void play.praise(next < 0 ? 'Con điền đúng hết rồi!' : `Đúng rồi, ${item.word}!`, item.word);
    if (next < 0) play.ready(); else setAt(next);
  };
  return (
    <div className="fill">
      <p className="memo"><b>Nhớ nhé</b> {a.rule}</p>
      <div className="blanks">{a.items.map((item, i) => {
        const p = partsOf(item.word)!, on = full.includes(i);
        return (
          <button key={item.id} type="button" className={`blank ${on ? 'on' : at === i ? 'now' : ''} ${no?.i === i ? `no n${no.n % 2}` : ''}`} aria-pressed={at === i && !on} aria-label={on ? item.word : `Hình ${i + 1}, còn thiếu chữ đầu`} onClick={() => { if (!on) setAt(i); void play.name(item.word); }}>
            <Pics names={[item.image]} /><span className="word"><i className="hole" ref={el => { slots.current[i] = el; }}>{on ? p.onset : ''}</i>{item.word.slice(p.onset.length)}</span>
          </button>
        );
      })}</div>
      {!done && <div className="tray">{a.letters.map(l => <Piece key={l} targets={() => slots.current.map((el, i) => (full.includes(i) ? null : el?.closest('.blank')))} onPlace={i => put(l, i)} onTap={() => put(l, at)}>{l}</Piece>)}</div>}
    </div>
  );
}

const SIGNS: Partial<Record<Tone, ReactNode>> = { huyền: <path d="M11 13l18 13" />, sắc: <path d="M29 13L11 26" />, hỏi: <path d="M14 14q1-7 7-7t7 6q0 5-6 7-2 1-2 5" />, ngã: <path d="M7 24q5-11 13-4t13-4" />, nặng: <circle cx="20" cy="20" r="4.5" fill="currentColor" /> };
const Sign = ({ tone }: { tone: Tone }) => <svg className="sign" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">{SIGNS[tone]}</svg>;
const plain = (word: string) => word.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/gu, '').normalize('NFC');

/** A wrong tile still makes a real word; it is shown and read, so the child hears that it does not belong to the picture. */
export function SwapPart({ a }: { a: SwapTask }) {
  const play = usePlay(), slot = useRef<HTMLSpanElement>(null), [tiles] = useState(() => mix(a.choices)), [shown, setShown] = useState<string | null>(null), solved = shown === a.to.word, timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const split = (word: string): [onset: string, rest: string] => { const n = partsOf(word)!.onset.length; return [word.slice(0, n), word.slice(n)]; };
  const label = (word: string): ReactNode => (a.part === 'onset' ? split(word)[0] : a.part === 'rhyme' ? split(word)[1] : <><Sign tone={partsOf(word)!.tone} /><small>{partsOf(word)!.tone}</small></>);
  const pick = (word: string) => {
    clearTimeout(timer.current); setShown(word);
    if (word === a.to.word) { play.solve(a.to.word); void play.praise(`Đúng rồi, ${a.from.word} thành ${a.to.word}!`, word); play.ready(); return; }
    play.miss(a.to.word); void play.name(word); play.hint(`Con vừa ghép được từ "${word}". Con nhìn lại hình thứ hai nhé.`);
    timer.current = setTimeout(() => setShown(null), 2200);
  };
  const [onset, rest] = split(a.from.word), now = shown ? split(shown) : null;
  const written = (word: [string, string] | null, hole: boolean) => {
    const piece = (k: 0 | 1, hot: boolean) => (hot ? <span ref={hole ? slot : undefined} className={`hot ${hole ? (word ? 'set' : 'hole') : ''}`}>{word?.[k] ?? ''}</span> : <span>{word?.[k] ?? [onset, rest][k]}</span>);
    return <span className="word">{piece(0, a.part === 'onset')}{piece(1, a.part === 'rhyme')}</span>;
  };
  return (
    <div className="swap">
      <div className="change">
        <button type="button" className="side" aria-label={`Nghe từ ${a.from.word}`} onClick={() => void play.speak(a.from.word)}><Pics names={[a.from.image]} />{a.part === 'tone' ? <span className="word">{a.from.word}</span> : written([onset, rest], false)}{a.part === 'tone' && <span className="mark-of hot"><Sign tone={partsOf(a.from.word)!.tone} /><small>{partsOf(a.from.word)!.tone}</small></span>}</button>
        <span className="arrow" aria-hidden="true"><Icon name="next" /></span>
        <button type="button" className={`side to ${solved ? 'ok' : shown ? 'try' : ''}`} aria-label="Nghe từ của hình thứ hai" onClick={() => void play.speak(a.to.word)}><Pics names={[a.to.image]} className={solved ? 'yay' : ''} />{a.part === 'tone' ? <><span className="word">{shown ?? plain(a.to.word)}</span><span ref={slot} className={`mark-of hot ${shown ? 'set' : 'hole'}`}>{shown && <><Sign tone={partsOf(shown)!.tone} /><small>{partsOf(shown)!.tone}</small></>}</span></> : written(now, true)}</button>
      </div>
      <div className="tray">{tiles.map(word => <Piece key={word} disabled={solved} look={a.part === 'tone' ? 'of-tone' : ''} targets={() => [slot.current?.closest('.side')]} onPlace={() => pick(word)} onTap={() => pick(word)} {...a.part === 'tone' ? { 'aria-label': `dấu ${partsOf(word)!.tone}` } : {}}>{label(word)}</Piece>)}</div>
    </div>
  );
}
