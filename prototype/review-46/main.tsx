/* Prototype of the review lesson: the map with three sessions, the worksheets and the stamp. Nothing is saved and nothing is sent. Pictures, letters and colours are those of the website. */
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import '@fontsource/quicksand/700.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import '../../apps/web/src/styles/kid.css';
import '../../apps/web/src/styles/games.css';
import '../../apps/web/src/styles/rhymes.css';
import '../../apps/web/src/styles/motion.css';
import '../../apps/web/src/styles/app.css';
import './review.css';
import '../../apps/web/src/art/still.js';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Activity, Lesson } from '#content';
import { Art } from '../../apps/web/src/art/index.js';
import { Icon, Svg } from '../../apps/web/src/Svg.tsx';
import { FinishLine } from '../../apps/web/src/learn/activities/finish.tsx';
import { PlayContext, type Play } from '../../apps/web/src/learn/activities/play.ts';
import { Choose, Order } from '../../apps/web/src/learn/activities/practice.tsx';
import { Passage } from '../../apps/web/src/learn/activities/reading.tsx';
import { Heading, ListenButton, MuteButton, picture } from '../../apps/web/src/learn/parts.tsx';
import { stepsOf } from '../../apps/web/src/learn/steps.ts';
import { album } from '../../apps/web/src/learn/trophies.ts';
import { say, sayAll, stop as hush, useAudible, type Spoken } from '../../apps/web/src/learn/voice.ts';
import { WORDS } from '../../apps/web/src/learn/words.ts';
import { ALL, SESSIONS, type Sheet, type Task } from './sheets.ts';
import { Columns, FillLetters, SwapPart } from './tasks.tsx';

const t = WORDS.vi, LANG = 'vi-VN', LESSON = { title: 'Bài 46: Ôn tập', cover: 'vi-pre-festival', stops: [] } as unknown as Lesson;

interface Page { key: string; task: Task; item: number; ask: string; lead: string | null; say: Spoken[] }
const pagesOf = (sheet: Sheet): Page[] => sheet.tasks.flatMap((task): Page[] => {
  if (task.type === 'columns' || task.type === 'fill-letters' || task.type === 'swap-part') return [{ key: task.id, task, item: 0, ask: task.instruction.text, lead: null, say: [task.instruction, ...(task.type === 'swap-part' ? [task.from.word] : [])] }];
  return stepsOf({ id: sheet.id, kind: 'practice', title: sheet.title, icon: sheet.icon, activities: [task as Activity] }).map(s => ({ key: s.key, task, item: s.item, ask: s.ask, lead: s.lead, say: s.say }));
});
function Show({ task, item }: { task: Task; item: number }) {
  switch (task.type) {
    case 'columns': return <Columns a={task} />;
    case 'fill-letters': return <FillLetters a={task} />;
    case 'swap-part': return <SwapPart a={task} />;
    case 'choose': case 'listen-choose': return <Choose a={task} q={task.items[item]!} />;
    case 'order': return <Order a={task} q={task.items[item]!} />;
    case 'passage': return <Passage a={task} />;
    default: return null;
  }
}

interface Feedback { kind: 'good' | 'hint'; text: string; quote?: string | null }
interface FrameProps { trail: number; page: Page | null; no: string; name: string; last: boolean; fixed: number; miss: (id: string) => void; onExit: () => void; onNext: () => void; children?: ReactNode }
/** One page of a worksheet with the guide below it. */
function Frame({ trail, page, no, name, last, fixed, miss, onExit, onNext, children }: FrameProps) {
  const [feedback, setFeedback] = useState<Feedback | null>(null), [gate, setGate] = useState<'closed' | 'open' | 'ready'>('closed'), [mood, setMood] = useState({ n: 0, cls: '' });
  /* The instructions of the new exercises are recorded in step 5. Until then only what can be heard is read, without long pauses. */
  const written = (page?.say ?? []).map(s => (typeof s === 'string' ? s : s.speech ?? s.text)), heard = useAudible(written, LANG).join('\n'), latest = useRef({ miss, fixed });
  useEffect(() => { latest.current = { miss, fixed }; });
  const [play] = useState((): Play => {
    const react = (cls: string) => setMood(m => ({ n: m.n + 1, cls })), after = (what: string) => say(what, { lang: LANG, after: true });
    return {
      t, ui: 'vi', lang: LANG, lesson: LESSON, name: what => say(what, { lang: LANG, tapped: true }), speak: what => say(what, { lang: LANG }),
      praise(text, said = text) { setFeedback({ kind: 'good', text }); react('yay'); return after(said); },
      hint(text, quote) { setFeedback({ kind: 'hint', text, quote }); react('hmm'); void after(quote ? `${text} ${quote}` : text); },
      note(text) { setFeedback({ kind: 'hint', text }); }, clear: () => setFeedback(null), open: () => setGate(g => (g === 'ready' ? g : 'open')), ready: () => setGate('ready'),
      miss: id => latest.current.miss(id), solve() {}, finish: () => ({ fresh: true, cup: null, next: album([]).next, fixed: latest.current.fixed }), task() {},
    };
  });
  const read = () => void sayAll(heard ? heard.split('\n') : [], LANG);
  useEffect(() => { if (heard) void sayAll(heard.split('\n'), LANG); return hush; }, [heard]);
  return (
    <PlayContext value={play}>
      <div className="kid tone-berry player k-practice review">
        <header className="topbar">
          <button className="round exit" type="button" aria-label={t.toMap} onClick={onExit}><Icon name="close" /></button>
          <div className="trail" role="img" aria-label={`Phiếu ${Math.min(trail + 1, ALL.length)} trong ${ALL.length}`}>{ALL.map((s, n) => <i key={s.id} className={n < trail ? 'done' : n === trail ? 'cur' : ''}><Svg draw={n === trail ? picture(s.icon) : Art.clover(26, n < trail ? 4 : 0)} /></i>)}</div>
          <MuteButton t={t} />
        </header>
        <main className="task">
          {page ? (
            <section className="sheet">
              <div className="sheet-top"><b>{name}</b><span>{no}</span></div>
              <div className="ask"><ListenButton label={t.hearAsk} onClick={read} /><div>{page.lead && <p className="lead">{page.lead}</p>}<Heading>{page.ask}</Heading></div></div>
              <div className={`host act-${page.task.type}`}><Show task={page.task} item={page.item} /></div>
            </section>
          ) : children}
        </main>
        <footer className="pfoot">
          <Svg key={mood.n} draw={Art.mascot(86, mood.cls)} />
          <div className={feedback ? `feedback show ${feedback.kind}` : 'feedback'} aria-live="polite">{feedback && <><p>{feedback.text}</p>{feedback.quote && <blockquote>{feedback.quote}</blockquote>}</>}</div>
          <button className={`toy grass go ${gate === 'ready' ? 'ready' : ''}`} type="button" disabled={gate === 'closed'} onClick={onNext}>{!page ? t.finish : last ? 'Xong phiếu' : 'Tiếp'} <Icon name="next" /></button>
        </footer>
      </div>
    </PlayContext>
  );
}

const Stamp = ({ no }: { no: number }) => <span className="stamp" role="img" aria-label={`Phiếu ${no} đã xong`}><Svg draw={Art.clover(64)} /></span>;

/** After the last page: the stamp comes down on the sheet. The end of a session is the place to stop for today. */
function Stamped({ sheet, onMap, onNext }: { sheet: Sheet; onMap: () => void; onNext: () => void }) {
  const session = SESSIONS.find(s => s.sheets.includes(sheet))!, rest = session.sheets.at(-1) === sheet, end = sheet.no === ALL.length;
  return (
    <div className="kid tone-berry player k-practice review">
      <main className="task">
        <section className="sheet done-sheet">
          <div className="sheet-top"><b>Phiếu {sheet.no}</b><span>Buổi {session.no}</span></div>
          <Svg className="big-pic" draw={picture(sheet.icon)} /><p className="done-name">{sheet.title}</p><Heading>Con làm xong phiếu này rồi!</Heading><Stamp no={sheet.no} />
        </section>
        <div className="guide"><Svg draw={Art.mascot(108, 'yay')} /><p className="bubble">{end ? 'Con đã làm xong cả tập phiếu. Mình nhận huy hiệu nhé!' : rest ? `Xong buổi ${session.no} rồi! Con nghỉ mắt một chút, lần sau mình làm tiếp nhé.` : 'Con giỏi lắm! Còn một phiếu nữa là xong buổi này.'}</p></div>
        <div className="after">{end ? <button className="toy sun big" type="button" onClick={onNext}>Nhận huy hiệu <Icon name="next" /></button>
          : <><button className={`toy big ${rest ? 'sun' : 'white'}`} type="button" onClick={onMap}>{rest ? 'Nghỉ một chút' : 'Về bản đồ'}</button><button className={`toy big ${rest ? 'white' : 'sun'}`} type="button" onClick={onNext}>{rest ? `Làm buổi ${session.no + 1}` : 'Phiếu tiếp theo'} <Icon name="next" /></button></>}</div>
      </main>
    </div>
  );
}

function Chart({ done, onOpen, onFinish }: { done: readonly string[]; onOpen: (sheet: Sheet) => void; onFinish: () => void }) {
  const next = ALL.find(s => !done.includes(s.id)), session = next && SESSIONS.find(s => s.sheets.includes(next))!;
  return (
    <div className="kid tone-berry trip review-map">
      <Svg draw={Art.sky()} />
      <header className="topbar"><span className="round" aria-hidden="true"><Icon name="back" /></span><Heading>{LESSON.title}</Heading><MuteButton t={t} /></header>
      <main><div className="guide"><Svg draw={Art.mascot(108)} /><p className="bubble" role="status">{!next ? 'Con đã làm xong cả tập phiếu rồi!' : !done.length ? 'Tập phiếu này có 3 buổi. Mỗi buổi con làm 2 phiếu nhé!' : `Mình làm tiếp buổi ${session!.no}, phiếu ${next.no} nhé!`}</p></div></main>
      <section className="ground">
        <Svg draw={Art.hills()} />
        <div className="sessions">{SESSIONS.map(s => {
          const now = s === session, all = s.sheets.every(x => done.includes(x.id));
          return (
            <section key={s.no} className={`session ${now ? 'now' : ''} ${all ? 'all' : ''}`}>
              <h2><small>Buổi {s.no}</small>{s.title}</h2>
              <div className="sheets">{s.sheets.map(x => {
                const on = done.includes(x.id);
                return <button key={x.id} type="button" className={`leaf ${on ? 'on' : x === next ? 'here' : ''}`} aria-label={`Phiếu ${x.no}: ${x.title}${on ? ', đã xong' : ''}`} onClick={() => onOpen(x)}><small>Phiếu {x.no}</small><Svg className="big-pic" draw={picture(x.icon)} /><b>{x.title}</b>{on && <Stamp no={x.no} />}{x === next && <Svg className="stand" draw={Art.mascot(62)} />}</button>;
              })}</div>
              <p className="rest">{all ? 'Xong buổi này rồi!' : s.no < 3 ? 'Xong 2 phiếu thì nghỉ' : 'Xong thì nhận huy hiệu'}</p>
            </section>
          );
        })}</div>
        <button className="toy sun big cta" type="button" onClick={() => (next ? onOpen(next) : onFinish())}>{!next ? 'Xem huy hiệu' : done.length ? t.goOn : t.begin} <Icon name="next" /></button>
      </section>
    </div>
  );
}

function App() {
  const [done, setDone] = useState<string[]>([]), [sheet, setSheet] = useState<Sheet | null>(null), [at, setAt] = useState(0), [view, setView] = useState<'map' | 'work' | 'stamp' | 'finish'>('map'), [missed, setMissed] = useState<string[]>([]);
  const show = (v: typeof view) => { hush(); setView(v); window.scrollTo(0, 0); }, open = (x: Sheet) => { setSheet(x); setAt(0); show('work'); };
  const note = (id: string) => setMissed(m => (m.includes(id) ? m : [...m, id]));
  if (view === 'finish') return (
    <Frame trail={ALL.length} page={null} no="" name="" last fixed={missed.length} miss={note} onExit={() => show('map')} onNext={() => show('map')}>
      <div className="ask"><Heading>Con đã về đích của cả tập 2 rồi!</Heading></div>
      <div className="host act-finish"><FinishLine a={{ id: 'end', type: 'finish', instruction: { text: 'Con đã về đích của cả tập 2 rồi!' }, effort: 'Làm xong 6 phiếu ôn tập', badge: 'Ngôi sao tập đọc', cast: ['lanternstar', 'mousy', 'muntjac'] }} /></div>
    </Frame>
  );
  if (view === 'map' || !sheet) return <Chart done={done} onOpen={open} onFinish={() => show('finish')} />;
  if (view === 'stamp') return <Stamped sheet={sheet} onMap={() => show('map')} onNext={() => (sheet.no === ALL.length ? show('finish') : open(ALL[sheet.no]!))} />;
  const pages = pagesOf(sheet), page = pages[at]!, last = at === pages.length - 1;
  return <Frame key={page.key} trail={sheet.no - 1} page={page} no={`tờ ${at + 1}/${pages.length}`} name={`Phiếu ${sheet.no}. ${sheet.title}`} last={last} fixed={missed.length} miss={note} onExit={() => show('map')}
    onNext={() => { if (!last) { hush(); setAt(at + 1); window.scrollTo(0, 0); return; } setDone(d => (d.includes(sheet.id) ? d : [...d, sheet.id])); show('stamp'); }} />;
}
createRoot(document.getElementById('app')!).render(<App />);
