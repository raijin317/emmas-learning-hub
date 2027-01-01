/* Word -> sentence -> passage. Listening is a help, never a condition to go on. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Art } from '../../art/index.js';
import { Icon, Svg } from '../../Svg.tsx';
import { greet, picture, Pics } from '../parts.tsx';
import { newWordsIn, split } from '../reading.ts';
import { sayInTurn, stop, syllableTime } from '../voice.ts';
import { usePlay, type Of } from './play.ts';
import { longestIn, Marked, useRhymes } from './rhymes.tsx';

export function WordCards({ a }: { a: Of<'word-cards'> }) {
  const play = usePlay(), { t } = play, [at, setAt] = useState(0), [seen, setSeen] = useState([0]), [saying, setSaying] = useState(false), turn = useRef(0), word = a.words[at]!, rhymes = useRhymes();
  const speak = async (i: number) => { const mine = ++turn.current; setSaying(true); await play.name(a.words[i]!); if (mine === turn.current) setSaying(false); };
  const show = (i: number) => {
    setAt(i); void speak(i);
    if (seen.includes(i)) return;
    setSeen([...seen, i]);
    if (seen.length + 1 === a.words.length) { void play.praise(a.praise ?? t.great); play.ready(); }
  };
  const only = a.words.length === 1, longest = longestIn(word.text); // one long word cannot be broken over two lines
  useEffect(() => { if (only) play.ready(); }, [only, play]);
  return (
    <div className="cards">
      <div className="card">
        <button className="round step prev" type="button" aria-label={t.prevWord} disabled={at === 0} onClick={() => show(at - 1)}><Icon name="back" /></button>
        <button className={saying ? 'face say' : 'face'} type="button" aria-label={t.hearWord(word.text)} onClick={() => void speak(at)}><Svg className="blob" draw={picture(word.image)} /><strong style={{ '--len': longest } as CSSProperties}><Marked text={word.text} rhymes={rhymes} /></strong>{word.note && <span className="note">{word.note}</span>}</button>
        <button className="round step next" type="button" aria-label={t.nextWord} disabled={at === a.words.length - 1} onClick={() => show(at + 1)}><Icon name="next" /></button>
      </div>
      <div className="thumbs">{a.words.map((w, i) => <button key={i} type="button" className={seen.includes(i) ? 'thumb seen' : 'thumb'} aria-pressed={i === at} onClick={() => show(i)}><Svg draw={picture(w.image)} /><span><Marked text={w.text} rhymes={rhymes} /></span></button>)}</div>
    </div>
  );
}

/** Text as words to tap. hot: the word that is being read. */
function Readable({ text, hot, onTap }: { text: string; hot: number | null; onTap: (n: number, word: string) => void }) {
  const { chunks, words } = split(text), news = newWordsIn(words, usePlay().lesson.newWords ?? []), rhymes = useRhymes();
  return chunks.map((chunk, i) => (
    <span key={i}>{i > 0 && ' '}<span className="keep">{chunk.map((part, k) => (typeof part === 'string' ? <span key={k}>{part}</span>
      : <button key={k} type="button" className={`syl ${news[part.n] ? 'new' : ''} ${hot === part.n ? 'hot' : ''}`} onClick={() => onTap(part.n, part.text)}><Marked text={part.text} rhymes={rhymes} /></button>))}</span></span>
  ));
}
/** What a tap on a word does: a new word is explained, any other word is read. */
function useWordTap() {
  const play = usePlay(), news = play.lesson.newWords ?? [];
  return async (text: string, n: number, word: string) => {
    const found = newWordsIn(split(text).words, news)[n];
    if (found?.note) play.note(found.note); else await play.speak(found?.text ?? word.toLowerCase());
    return !found?.note;
  };
}

export function SentenceCards({ a }: { a: Of<'sentence-cards'> }) {
  const play = usePlay(), { t } = play, tapWord = useWordTap(), [at, setAt] = useState(0), [heard, setHeard] = useState<number[]>([]), [hot, setHot] = useState<number | null>(null), [cheer, setCheer] = useState(false);
  const sentence = a.sentences[at]!, last = at === a.sentences.length - 1, whole = a.sentences.every(s => /[.!?…]["”’»)]*$/.test(s.text)); // "áo đỏ" is no sentence yet
  useEffect(() => { if (last) play.open(); }, [last, play]);
  const listen = async () => {
    /* Word by word first, so the highlight is exact, then the whole sentence. */
    if (!(await sayInTurn(split(sentence.text).words.map((what, i) => ({ what, on: () => setHot(i), off: () => setHot(null) })), play.lang, 30))) return;
    setCheer(true); if (!(await play.speak(sentence))) return;
    const all = heard.includes(at) ? heard : [...heard, at]; setHeard(all);
    if (last) { if (all.length === a.sentences.length) void play.praise(a.praise ?? t.great); play.ready(); }
  };
  return (
    <div className="sentence-card">
      <div className="stage yard show-pics"><Pics key={at} names={sentence.images} className={cheer ? 'yay' : ''} /></div>
      <div className="big-sentence"><Readable text={sentence.text} hot={hot} onTap={(n, w) => { setHot(n); void tapWord(sentence.text, n, w).then(quiet => { if (quiet) setHot(h => (h === n ? null : h)); }); }} /></div>
      <div className="row"><button className="toy sun play" type="button" onClick={() => void listen()}><Icon name="sound" /> {whole ? t.hearSentence : t.listen}</button>
        {!last && <button className="toy white more" type="button" onClick={() => { stop(); setHot(null); setCheer(false); setAt(at + 1); }}>{whole ? t.nextSentence : t.nextPart} <Icon name="next" /></button>}</div>
      <p className="count">{(whole ? t.sentenceOf : t.partOf)(at + 1, a.sentences.length)}</p>
    </div>
  );
}

export function Passage({ a }: { a: Of<'passage'> }) {
  const play = usePlay(), { t } = play, tapWord = useWordTap(), [now, setNow] = useState<number | null>(null), [hot, setHot] = useState<[sentence: number, word: number] | null>(null), [alone, setAlone] = useState(false), box = useRef<HTMLDivElement>(null), ticks = useRef<ReturnType<typeof setTimeout>[]>([]);
  const quiet = () => { ticks.current.forEach(clearTimeout); ticks.current = []; };
  useEffect(() => { play.open(); return quiet; }, [play]); // the child may go on without hearing the whole passage
  const listen = async () => {
    quiet(); setHot(null); setNow(null); play.clear();
    const done = await sayInTurn(a.sentences.map((text, s) => ({
      what: text,
      on() { setNow(s); split(text).words.forEach((w, k) => ticks.current.push(setTimeout(() => { setHot([s, k]); greet(box.current, w); }, k * syllableTime()))); },
      off() { quiet(); setNow(null); setHot(null); },
    })), play.lang, 350);
    if (done) play.ready();
  };
  const tap = (s: number, text: string, n: number, word: string) => {
    if (alone) return;
    setHot([s, n]); greet(box.current, word);
    void tapWord(text, n, word).then(clean => { if (clean) setHot(h => (h?.[0] === s && h[1] === n ? null : h)); });
  };
  const toggle = () => { stop(); quiet(); setHot(null); setNow(null); play.clear(); setAlone(!alone); if (!alone) play.ready(); };
  return (
    <div className={alone ? 'reading solo' : 'reading'} ref={box}>
      {a.scene && <div className="stage"><Svg draw={Art.scene(a.scene)} /></div>}
      <div className="row"><button className="toy sun all" type="button" onClick={() => void listen()}><Icon name="sound" /> {t.hearAll}</button><button className="toy white self" type="button" aria-pressed={alone} onClick={toggle}><Icon name="eyeoff" /> {t.alone}</button></div>
      <div className="passage">{a.sentences.map((text, s) => <span key={s} className={now === s ? 'sent now' : 'sent'}><Readable text={text} hot={hot?.[0] === s ? hot[1] : null} onTap={(n, w) => tap(s, text, n, w)} /></span>)}</div>
      <p className="count tip">{alone ? t.aloneTip : t.readTip(!!play.lesson.newWords?.length)}</p>
    </div>
  );
}
