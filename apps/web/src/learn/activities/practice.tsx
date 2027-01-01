/* Practice: every wrong try gives a hint and the child tries again until it is right. */
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import type { Activity } from '#content';
import { Art } from '../../art/index.js';
import { Svg } from '../../Svg.tsx';
import { ListenButton, picture, Pics } from '../parts.tsx';
import { hasWords, hintFor, roomy, shuffle } from '../steps.ts';
import { usePlay, type GameOf, type Of } from './play.ts';

const TONES = ['sky', 'orange', 'grape', 'grass'];
type Asked = Of<'choose'> | Of<'listen-choose'>;
export function Choose({ a, q }: { a: Asked; q: Asked['items'][number] }) {
  const play = usePlay(), { t } = play, [tried, setTried] = useState<string[]>([]), [solved, setSolved] = useState(false), [shown, setShown] = useState(false), listening = a.type === 'listen-choose';
  const tap = (id: string) => {
    if (id !== q.answer) {
      play.miss(q.id); setTried([...tried, id]);
      if (play.over(tried.length + 1)) { setSolved(true); setShown(true); play.reveal(q.id); play.ready(); } else play.hint(hintFor(q.hints, tried.length), q.quote);
      return;
    }
    setSolved(true); play.solve(q.id); void play.praise(q.praise ?? a.praise ?? t.right); play.ready();
  };
  return (
    <>
      {q.groups && <div className={`stage yard ask-pic n${q.groups.counts.length}`}>{q.groups.counts.map((n, i) => <span key={i} className="svg">{i > 0 && q.prompt.text.includes('+') && <span className="op" aria-hidden="true">+</span>}<Svg draw={Art.basketOf(n, q.groups!.image)} /></span>)}</div>}
      {!listening && !hasWords(q.prompt.text) && <p className="equation">{q.prompt.text}</p>}
      {q.prompt.image && <div className="stage yard show-pics"><Pics names={[q.prompt.image]} /></div>}
      {listening && <button className="toy sun hear" type="button" onClick={() => void play.name(q.prompt)}><Pics names={['ear']} />{t.again}</button>}
      <div className={`options n${q.options.length} ${q.options.some(o => (o.text?.length ?? 0) > 14) ? 'wordy' : ''}`}>{q.options.map((o, i) => {
        const right = solved && o.id === q.answer;
        return (
          <div key={o.id} className="opt-wrap">
            <button type="button" className={`opt ${TONES[i]} ${right ? (shown ? 'right shown' : 'right') : ''} ${tried.includes(o.id) ? 'tried' : ''}`} disabled={solved || tried.includes(o.id)} aria-label={o.text ? undefined : o.label ?? undefined} onClick={() => tap(o.id)}>
              {right && q.reveal && <Pics names={[q.reveal]} />}{o.images && <Pics names={o.images} />}{o.text && <span>{o.text}</span>}{right && !shown && <Svg className="mark" draw={Art.clover(46)} />}
            </button>
            {/* In a listening question this button would give the answer away. */}
            {!listening && o.text && hasWords(o.text) && <ListenButton label={`${t.listen}: ${o.text}`} onClick={() => void play.name({ text: o.text!, speech: o.speech })} />}
          </div>
        );
      })}</div>
    </>
  );
}

/** Can be dragged onto one of the targets, or just tapped. */
export function Piece({ children, disabled = false, look = '', targets, onPlace, onTap, ...rest }: { children: ReactNode; disabled?: boolean; look?: string; targets: () => (Element | null | undefined)[]; onPlace: (target: number) => void; onTap: () => void; 'aria-label'?: string }) {
  const from = useRef<{ x: number; y: number; moved: boolean } | null>(null), [shift, setShift] = useState<[number, number] | null>(null), dragged = useRef(false);
  const end = (e: PointerEvent, drop: boolean) => {
    const start = from.current; from.current = null; setShift(null); dragged.current = !!start?.moved;
    if (!drop || !start?.moved) return;
    const near = 30, over = (box: DOMRect, room: number) => e.clientX > box.left - room && e.clientX < box.right + room && e.clientY > box.top - room && e.clientY < box.bottom + room, boxes = targets().map(x => x?.getBoundingClientRect());
    const exact = boxes.findIndex(b => b && over(b, 0)), at = exact >= 0 ? exact : boxes.findIndex(b => b && over(b, near)); if (at >= 0) onPlace(at);
  };
  return (
    <button {...rest} type="button" className={`piece ${look} ${shift ? 'drag' : ''}`} disabled={disabled} style={shift ? { transform: `translate(${shift[0]}px, ${shift[1]}px) scale(1.06)` } : undefined}
      onPointerDown={e => { if (disabled) return; from.current = { x: e.clientX, y: e.clientY, moved: false }; dragged.current = false; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { const s = from.current; if (!s) return; const x = e.clientX - s.x, y = e.clientY - s.y; if (Math.hypot(x, y) > 8) s.moved = true; if (s.moved) setShift([x, y]); }}
      onPointerUp={e => end(e, true)} onPointerCancel={e => end(e, false)} onClick={() => { if (!dragged.current) onTap(); dragged.current = false; }}>{children}</button>
  );
}
export function DragDrop({ a, q }: { a: Of<'drag-drop'>; q: Of<'drag-drop'>['items'][number] }) {
  const play = usePlay(), { t } = play, tries = useRef(0), slot = useRef<HTMLSpanElement>(null), [placed, setPlaced] = useState<number | null>(null), total = q.total ?? 0, have = q.have ?? 0, mark = /^[.,!?…]*/.exec(q.after)![0]; // a full stop stays right behind the word
  const place = (i: number) => {
    if (q.pieces[i] !== q.answer) { play.hint(hintFor(q.hints, tries.current++)); play.miss(q.id); return; }
    setPlaced(i); play.solve(q.id); void play.praise(q.praise ?? a.praise ?? t.right); play.ready();
  };
  return (
    <>
      {q.image && total > 0 && <div className="egg-tray" aria-hidden="true" style={{ '--n': Math.min(total, 10) } as object}>{Array.from({ length: total }, (_, i) => <span key={i} className={i < have ? '' : placed === null ? 'empty' : 'full'} style={i >= have && placed !== null ? { animationDelay: `${(i - have) * .16}s` } : undefined}><Svg draw={picture(q.image!)} /></span>)}</div>}
      {q.image && !total && <div className="stage yard show-pics"><Pics names={[q.image]} className={placed === null ? '' : 'yay'} /></div>}
      <p className={`equation ${hasWords(q.before + q.after) || roomy(q.pieces) ? 'long' : ''}`}>{q.before} <span className="held"><span ref={slot} className={placed === null ? 'slot' : 'slot filled'} aria-label={placed === null ? t.emptySlot : undefined}>{placed !== null && q.pieces[placed]}</span>{mark}</span> {q.after.slice(mark.length)}</p>
      <div className={`tray${roomy(q.pieces)}`}>{q.pieces.map((p, i) => <Piece key={i} disabled={placed !== null} look={placed === i ? 'gone' : ''} targets={() => [slot.current]} onPlace={() => place(i)} onTap={() => place(i)}>{p}</Piece>)}</div>
    </>
  );
}

/** The pieces a child has put down so far. Wrong ones go back to the tray, right ones stay. wrong: answers 'show' when the right order has to be shown now. */
export function useOrder(pieces: readonly string[], on: { put: (piece: string) => void; wrong: () => 'show' | undefined; right: () => void }) {
  const [tray] = useState(() => shuffle(pieces.map((_, i) => i), i => pieces[i]!)), [row, setRow] = useState<(number | null)[]>(() => pieces.map(() => null)), solved = row.every((r, i) => r !== null && pieces[r] === pieces[i]);
  return {
    row, solved, left: tray.filter(i => !row.includes(i)),
    put(i: number) {
      const at = row.indexOf(null); if (at < 0) return;
      const next = row.with(at, i); on.put(pieces[i]!);
      if (next.includes(null)) { setRow(next); return; }
      const kept = next.map((r, k) => (pieces[r!] === pieces[k] ? r : null)); setRow(kept);
      if (!kept.includes(null)) on.right(); else if (on.wrong() === 'show') setRow(pieces.map((_, k) => k));
    },
    back(at: number) { if (!solved) setRow(row.with(at, null)); },
  };
}
export function Order({ a, q }: { a: Of<'order'>; q: Of<'order'>['items'][number] }) {
  const play = usePlay(), { t } = play, tries = useRef(0);
  const { row, solved, left, put, back } = useOrder(q.pieces, {
    put: piece => void play.name(piece),
    wrong() {
      play.miss(q.id); tries.current++;
      if (play.over(tries.current)) { play.reveal(q.id); play.ready(); return 'show'; }
      play.hint(hintFor(q.hints, tries.current - 1)); return undefined;
    },
    right() { play.solve(q.id); void play.praise(q.praise ?? a.praise ?? t.right); play.ready(); },
  });
  return (
    <div className={solved ? 'order ok' : 'order'}>
      {q.images && q.images.length > 0 && <div className="stage yard show-pics"><Pics names={q.images} className={solved ? 'yay' : ''} /></div>}
      <div className={`slots${roomy(q.pieces)}`}>{row.map((i, at) => <span key={at} className="gap">{i !== null && <button type="button" className="word-tile" disabled={solved} onClick={() => back(at)}>{q.pieces[i]}</button>}</span>)}</div>
      <div className={`tray${roomy(q.pieces)}`}>{left.map(i => <button key={i} type="button" className="word-tile" onClick={() => put(i)}>{q.pieces[i]}</button>)}</div>
    </div>
  );
}

type Matching = Of<'match'> | GameOf<'lantern-pairs'>;
/** Tap one on each side. With lamps it is the game "light the lanterns". */
export function Pairs({ a, lamps = false }: { a: Matching; lamps?: boolean }) {
  const play = usePlay(), { t } = play, tries = useRef(0), [order] = useState(() => shuffle(a.items.map((_, i) => i))), [picked, setPicked] = useState<{ side: 'a' | 'b'; i: number } | null>(null), [lit, setLit] = useState<number[]>([]);
  const tap = (side: 'a' | 'b', i: number) => {
    if (lit.includes(i)) return;
    const block = a.items[i]![side], other = a.items[i]![side === 'a' ? 'b' : 'a'];
    if (!block.image && (block.speech || block.audio || other.image)) void play.name(block); // a picture is not read: that would give the answer away
    if (!picked || picked.side === side) { setPicked({ side, i }); return; }
    const asked = a.items[side === 'a' ? i : picked.i]!; setPicked(null);
    if (picked.i !== i) { play.miss(asked.id); play.hint(asked.hint ?? hintFor(a.hints, tries.current++)); return; }
    const good = asked.praise ?? t.pair; setLit([...lit, i]); play.solve(asked.id);
    if (lit.length + 1 < a.items.length) { void play.praise(good); return; }
    const all = a.praise ?? t.great; void play.praise(all, `${good} ${all}`); play.ready();
  };
  const row = (side: 'a' | 'b', list: number[]) => <div className="pair-row">{list.map(i => {
    const block = a.items[i]![side];
    return <button key={i} type="button" className={`${lamps ? 'lamp' : 'match'} ${lit.includes(i) ? 'lit' : ''} ${picked?.side === side && picked.i === i ? 'sel' : ''}`} data-pair={lit.includes(i) ? i % 4 : undefined} aria-label={block.image ? block.text : undefined} aria-pressed={picked?.side === side && picked.i === i} onClick={() => tap(side, i)}>
      {lamps && <Svg draw={Art.lamp()} />}{block.image ? <Pics names={[block.image]} /> : <span>{block.text}</span>}</button>;
  })}</div>;
  /* What does not fit in one row: pairs stand side by side on the left and the right, lanterns hang in more rows. */
  const chars = Math.max(1, ...a.items.flatMap(i => [i.a, i.b]).map(b => (b.image ? 1 : b.text.length))), n = a.items.length, crowded = n > 4 || n * chars > (lamps ? 24 : 15);
  return <div className={`pairs ${lamps ? 'stage lamps' : ''} ${crowded ? 'crowded' : ''}`} style={{ '--chars': chars, '--cols': n > 4 ? 3 : 2 } as CSSProperties}>{lamps && <Svg draw={Art.scene('night')} />}{row('a', a.items.map((_, i) => i))}{row('b', order)}</div>;
}

/** The child answers out loud; nobody marks it. */
export function OpenQuestion({ a }: { a: Extract<Activity, { type: 'open-question' }> }) {
  const play = usePlay(), { t } = play, [done, setDone] = useState(false);
  return (
    <div className="talk">
      <Svg draw={Art.pupils()} />
      {a.suggestions && a.suggestions.length > 0 && <><p className="count">{t.ideas}</p><ul className="ideas">{a.suggestions.map(s => <li key={s}><span>{s}</span><ListenButton label={`${t.listen}: ${s}`} onClick={() => void play.name(s)} /></li>)}</ul></>}
      <button className="toy sun" type="button" disabled={done} onClick={() => { setDone(true); void play.praise(a.praise ?? t.great); play.ready(); }}>{t.talked}</button>
    </div>
  );
}
