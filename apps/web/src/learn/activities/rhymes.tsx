/* Learning a rhyme (vần). The voice spells the rhyme on its card, and everywhere else reads whole rhymes and whole words; spelling a word out is what the child does. */
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { markRhymes, partsFor, rhymesOf, type Tone } from '#content/rhymes';
import { Icon, Svg } from '../../Svg.tsx';
import { picture, Pics } from '../parts.tsx';
import { rhymeAlone, rhymeInside, rhymeWhole } from '../spoken.ts';
import { hintFor, mix } from '../steps.ts';
import { usePlay, type Of } from './play.ts';

/** The rhymes this lesson teaches; they stand out in every word of its learning screens. */
export function useRhymes(): ReadonlySet<string> { const { lesson } = usePlay(); return useMemo(() => new Set(rhymesOf(lesson)), [lesson]); }
/** Words with the rhymes in another colour. */
export const Marked = ({ text, rhymes }: { text: string; rhymes: ReadonlySet<string> }) => markRhymes(text, rhymes).map(([part, hot], i) => (hot ? <mark key={i} className="rhyme">{part}</mark> : <span key={i}>{part}</span>));
/** The longest word of a text, for style rules that make long words smaller. */
export const longestIn = (text: string) => Math.max(...text.split(/\s+/).map(w => w.length));

/** The rhyme first, then its words one by one. A word stays silent until the child wants to hear whether it was spelt right. */
export function RhymeCards({ a, item }: { a: Of<'rhyme-cards'>; item: number }) {
  const play = usePlay(), { t } = play, r = a.rhymes[item]!, rhyme = useMemo(() => new Set([r.text]), [r.text]), [at, setAt] = useState(0), [seen, setSeen] = useState([0]), [heard, setHeard] = useState<number[]>([]), [saying, setSaying] = useState(false), turn = useRef(0);
  const word = at ? r.words[at - 1]! : null;
  const speak = async (i: number) => {
    const mine = ++turn.current, all = !i || heard.includes(i) ? heard : [...heard, i], done = all.length > heard.length && all.length === r.words.length; setSaying(true); setHeard(all);
    const read = play.name(i ? r.words[i - 1]! : rhymeAlone(r));
    if (done) { const line = item === a.rhymes.length - 1 && a.praise ? a.praise : null; void play.praise(line ?? t.rhymeDone(r.text), line ?? t.rhymeDone(rhymeInside(r))); play.ready(); }
    await read; if (mine === turn.current) setSaying(false);
  };
  const show = (i: number) => {
    turn.current++; setSaying(false); setAt(i); if (!i) void speak(0);
    const all = seen.includes(i) ? seen : [...seen, i]; setSeen(all);
    if (all.length > r.words.length) play.open(); // listening is a help, not a condition
  };
  return (
    <div className="cards rhyme-cards">
      <div className="card">
        <button className="round step prev" type="button" aria-label={t.prevWord} disabled={at === 0} onClick={() => show(at - 1)}><Icon name="back" /></button>
        {word ? <button key={at} className={saying ? 'face say' : 'face'} type="button" aria-label={t.hearWord(word.text)} onClick={() => void speak(at)}><Svg className="blob" draw={picture(word.image)} /><strong style={{ '--len': word.text.length > 10 ? longestIn(word.text) : word.text.length } as CSSProperties}><Marked text={word.text} rhymes={rhyme} /></strong><span className="note"><Icon name="sound" /> {t.spellFirst}</span></button>
          : <button className={saying ? 'face say big-rhyme' : 'face big-rhyme'} type="button" aria-label={t.hearRhyme(r.text)} onClick={() => void speak(0)}><strong style={{ '--len': r.text.length } as CSSProperties}><mark className="rhyme">{r.text}</mark></strong><span className="note"><Icon name="sound" /> {t.newRhyme}</span></button>}
        <button className="round step next" type="button" aria-label={t.nextWord} disabled={at === r.words.length} onClick={() => show(at + 1)}><Icon name="next" /></button>
      </div>
      <div className="thumbs"><button type="button" className="thumb seen of-rhyme" aria-pressed={at === 0} aria-label={t.hearRhyme(r.text)} onClick={() => show(0)}><mark className="rhyme">{r.text}</mark></button>
        {r.words.map((w, i) => <button key={i} type="button" className={seen.includes(i + 1) ? 'thumb seen' : 'thumb'} aria-pressed={at === i + 1} onClick={() => show(i + 1)}><Svg draw={picture(w.image)} /><span><Marked text={w.text} rhymes={rhyme} /></span></button>)}</div>
    </div>
  );
}

/* The marks as they are written above or below a letter. */
const SIGNS: Record<Tone, ReactNode> = {
  ngang: <path d="M12 20h16" strokeDasharray="1 8" />, huyền: <path d="M11 13l18 13" />, sắc: <path d="M29 13L11 26" />, hỏi: <path d="M14 14q1-7 7-7t7 6q0 5-6 7-2 1-2 5" />,
  ngã: <path d="M7 24q5-11 13-4t13-4" />, nặng: <circle cx="20" cy="20" r="4.500" fill="currentColor" />,
};
export const Sign = ({ tone }: { tone: Tone }) => <svg className="sign" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">{SIGNS[tone]}</svg>;

type Part = 'onset' | 'rhyme' | 'tone';
/** Onset, rhyme, tone: one after another, the way a word is spelt. */
export function BuildWord({ a, q }: { a: Of<'build-word'>; q: Of<'build-word'>['items'][number] }) {
  const play = usePlay(), { t } = play, p = partsFor(q.word, q.rhymes)!, tries = useRef(0), whole = { text: q.word, speech: q.speech, audio: q.audio };
  /* What is not asked already stands in its place. */
  const parts: { part: Part; right: string; tiles: string[] | null }[] = [
    ...(p.onset ? [{ part: 'onset' as const, right: p.onset, tiles: q.onsets ?? null }] : []), { part: 'rhyme', right: p.rhyme, tiles: q.rhymes }, ...(q.tones || p.tone !== 'ngang' ? [{ part: 'tone' as const, right: p.tone, tiles: q.tones ?? null }] : []),
  ];
  const asked = parts.filter(x => x.tiles), [mixed] = useState(() => asked.map(x => mix(x.tiles!))), [done, setDone] = useState(0), [tried, setTried] = useState<string[]>([]), now = asked[done], solved = !now;
  const ask: Record<Part, string> = { onset: t.pickOnset, rhyme: t.pickRhyme, tone: t.pickTone };
  const tap = (tile: string) => {
    const right = tile === now!.right, built = right && done + 1 === asked.length;
    const read = [...(now!.part === 'rhyme' ? [rhymeWhole(tile)] : []), ...(built ? [whole] : [])]; if (read.length) void play.name(read); // onsets and tones stay silent: that would be spelling
    if (!right) { setTried([...tried, tile]); play.miss(q.id); play.hint(hintFor(q.hints, tries.current++)); return; }
    setTried([]); setDone(done + 1);
    if (!built) { play.clear(); return; }
    play.solve(q.id); void play.praise(q.praise ?? a.praise ?? t.right); play.ready();
  };
  const show = (part: Part, x: string) => (part === 'tone' ? <><Sign tone={x as Tone} /><small>{x === 'ngang' ? t.noTone : x}</small></> : x);
  return (
    <div className="build">
      <button className="stage yard show-pics hear-word" type="button" aria-label={t.hearWord(q.word)} onClick={() => void play.speak(whole)}><Pics names={[q.image]} className={solved ? 'yay' : ''} /><span className="round listen" aria-hidden="true"><Icon name="sound" /></span></button>
      {solved ? <p className="built yay" style={{ '--len': q.word.length } as CSSProperties}><Marked text={q.word} rhymes={new Set([p.rhyme])} /></p>
        : <div className="parts">{parts.map(x => { const k = asked.indexOf(x), full = k < 0 || k < done; return <span key={x.part} className={`part of-${x.part} ${full ? 'full' : ''} ${x === now ? 'now' : ''}`} {...full ? {} : { role: 'img', 'aria-label': t.emptySlot }}>{full && show(x.part, x.right)}</span>; })}</div>}
      {now && <><p className="count">{ask[now.part]}</p>
        <div className="tray" key={now.part}>{mixed[done]!.map(tile => <button key={tile} type="button" className={`word-tile of-${now.part} ${tried.includes(tile) ? 'tried' : ''}`} disabled={tried.includes(tile)} aria-label={now.part === 'tone' && tile !== 'ngang' ? t.toneName(tile) : undefined} onClick={() => tap(tile)}>{show(now.part, tile)}</button>)}</div></>}
    </div>
  );
}

