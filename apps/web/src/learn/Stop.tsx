/* One stop of a lesson: its screens one after another, the guide who answers, and the button that goes on. */
import { useEffect, useRef, useState } from 'react';
import type { Activity, Lesson } from '#content';
import { Art } from '../art/index.js';
import { Icon, Svg } from '../Svg.tsx';
import { FinishLine } from './activities/finish.tsx';
import { BridgeBuilder, LoadTheBoat } from './activities/games.tsx';
import { CatchByEar, MissingPiece, OddOneOut, TreasurePath } from './activities/games-road.tsx';
import { BalanceScale, MarketStall, SortBaskets } from './activities/games-shop.tsx';
import { MergeGroups, NumberLine, PictureExplore, TapCount } from './activities/learn.tsx';
import { PlayContext, type Of, type Play, type Won } from './activities/play.ts';
import { Choose, DragDrop, OpenQuestion, Order, Pairs } from './activities/practice.tsx';
import { Passage, SentenceCards, WordCards } from './activities/reading.tsx';
import { BuildWord, RhymeCards } from './activities/rhymes.tsx';
import { Heading, ListenButton, MuteButton, picture } from './parts.tsx';
import { stepsOf, type Step } from './steps.ts';
import { say, sayAll, stop as hush, type Spoken } from './voice.ts';
import { LOOK, type Words } from './words.ts';

function Game({ a }: { a: Of<'game'> }) {
  switch (a.template) {
    case 'load-the-boat': return <LoadTheBoat a={a} />;
    case 'lantern-pairs': return <Pairs a={a} lamps />;
    case 'bridge-builder': return <BridgeBuilder a={a} />;
    case 'market-stall': return <MarketStall a={a} />;
    case 'sort-baskets': return <SortBaskets a={a} />;
    case 'treasure-path': return <TreasurePath a={a} />;
    case 'odd-one-out': return <OddOneOut a={a} />;
    case 'balance-scale': return <BalanceScale a={a} />;
    case 'missing-piece': return <MissingPiece a={a} />;
    case 'catch-by-ear': return <CatchByEar a={a} />;
  }
}
function Show({ activity: a, item }: { activity: Activity; item: number }) {
  switch (a.type) {
    case 'tap-count': return <TapCount a={a} />;
    case 'merge-groups': return <MergeGroups a={a} />;
    case 'number-line': return <NumberLine a={a} />;
    case 'picture-explore': return <PictureExplore a={a} />;
    case 'word-cards': return <WordCards a={a} />;
    case 'rhyme-cards': return <RhymeCards a={a} item={item} />;
    case 'build-word': return <BuildWord a={a} q={a.items[item]!} />;
    case 'sentence-cards': return <SentenceCards a={a} />;
    case 'passage': return <Passage a={a} />;
    case 'choose': case 'listen-choose': return <Choose a={a} q={a.items[item]!} />;
    case 'drag-drop': return <DragDrop a={a} q={a.items[item]!} />;
    case 'order': return <Order a={a} q={a.items[item]!} />;
    case 'match': return <Pairs a={a} />;
    case 'open-question': return <OpenQuestion a={a} />;
    case 'finish': return <FinishLine a={a} />;
    case 'game': return <Game a={a} />;
  }
}

export interface StopProps {
  t: Words; ui: 'vi' | 'en'; lang: string; tone: string; lesson: Lesson; index: number;
  onExit: () => void; onDone: () => void;
  miss: (item: string) => void; solve: (item: string) => void; finish: () => Won;
}
export function Stop(p: StopProps) {
  const [i, setI] = useState(0), steps = stepsOf(p.lesson.stops[p.index]!), last = i === steps.length - 1;
  return <Screen key={steps[i]!.key} {...p} step={steps[i]!} last={last} onNext={() => { hush(); if (last) p.onDone(); else { setI(i + 1); window.scrollTo(0, 0); } }} />;
}

interface Feedback { kind: 'good' | 'hint'; text: string; quote?: string | null }
function Screen({ t, ui, lang, tone, lesson, index, step, last, onExit, onNext, ...round }: StopProps & { step: Step; last: boolean; onNext: () => void }) {
  const stops = lesson.stops, stop = stops[index]!, task = useRef<readonly Spoken[]>(step.say), latest = useRef(round), look = LOOK[stop.kind];
  const [feedback, setFeedback] = useState<Feedback | null>(null), [gate, setGate] = useState<'closed' | 'open' | 'ready'>('closed'), [mood, setMood] = useState({ n: 0, cls: '' });
  useEffect(() => { latest.current = round; });
  const [play] = useState((): Play => {
    const react = (cls: string) => setMood(m => ({ n: m.n + 1, cls })), after = (what: string) => say(what, { lang, after: true });
    return {
      t, ui, lang, lesson, name: what => say(what, { lang, tapped: true }), speak: what => say(what, { lang }),
      praise(text, said = text) { setFeedback({ kind: 'good', text }); react('yay'); return after(said); },
      hint(text, quote) { setFeedback({ kind: 'hint', text, quote }); react('hmm'); void after(quote ? `${text} ${quote}` : text); },
      note(text) { setFeedback({ kind: 'hint', text }); void say(text, { lang }); },
      clear: () => setFeedback(null), open: () => setGate(g => (g === 'ready' ? g : 'open')), ready: () => setGate('ready'),
      miss: item => latest.current.miss(item), solve: item => latest.current.solve(item), finish: () => latest.current.finish(),
      task(lines) { task.current = lines; },
    };
  });
  useEffect(() => { void sayAll(task.current, lang); return hush; }, [lang]);

  return (
    <PlayContext value={play}>
      <div className={`kid tone-${tone} player k-${look}`}>
        <header className="topbar">
          <button className="round exit" type="button" aria-label={t.toMap} onClick={onExit}><Icon name="close" /></button>
          <div className="trail" role="img" aria-label={t.stopOf(index + 1, stops.length, stop.title)}>{stops.map((s, n) => <i key={s.id} className={n < index ? 'done' : n === index ? 'cur' : ''}><Svg draw={n === index ? picture(s.icon) : Art.clover(26, n < index ? 4 : 0)} /></i>)}</div>
          <MuteButton t={t} />
        </header>
        <main className="task">
          <div className="ask"><ListenButton label={t.hearAsk} onClick={() => void sayAll(task.current, lang)} /><div>{step.lead && <p className="lead">{step.lead}</p>}<Heading>{step.ask}</Heading></div></div>
          <div className={`host act-${step.activity.type}`}><Show activity={step.activity} item={step.item} /></div>
        </main>
        <footer className="pfoot">
          <Svg key={mood.n} draw={Art.mascot(86, mood.cls)} />
          <div className={feedback ? `feedback show ${feedback.kind}` : 'feedback'} aria-live="polite">{feedback && <><p>{feedback.text}</p>{feedback.quote && <blockquote>{feedback.quote}</blockquote>}</>}</div>
          <button className={`toy grass go ${gate === 'ready' ? 'ready' : ''}`} type="button" disabled={gate === 'closed'} onClick={onNext}>{stop.kind === 'finish' ? t.finish : last ? t.goOn : t.nextQ} <Icon name="next" /></button>
        </footer>
      </div>
    </PlayContext>
  );
}
