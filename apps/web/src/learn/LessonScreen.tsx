/* One open lesson: the road, the stop the child is on, and everything that has to be remembered. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lesson } from '#content';
import { call, type Me } from '../api.ts';
import { go } from '../router.ts';
import type { Won } from './activities/play.ts';
import { fixedIn, withRound, type HomeData, type OpenedLesson, type SubjectInfo } from './data.ts';
import { flush, post, waiting } from './outbox.ts';
import { usePageLanguage } from './parts.tsx';
import { Road } from './Road.tsx';
import { miss, newRound, pass, placeOf, solve, type Round } from './round.ts';
import { Stop } from './Stop.tsx';
import { album } from './trophies.ts';
import { isSpeaking } from './voice.ts';
import { Waiting } from './Waiting.tsx';
import { WORDS } from './words.ts';

/** Counts seconds only while the child is busy: something was touched in the last minute, or the page is reading aloud. */
function useStudyClock() {
  const seconds = useRef(0);
  useEffect(() => {
    let touched = Date.now();
    const touch = () => { touched = Date.now(); }, tick = setInterval(() => { if (!document.hidden && (Date.now() - touched < 60_000 || isSpeaking())) seconds.current++; }, 1000), signs = ['pointerdown', 'keydown', 'scroll'] as const;
    signs.forEach(s => addEventListener(s, touch, { passive: true }));
    return () => { clearInterval(tick); signs.forEach(s => removeEventListener(s, touch)); };
  }, []);
  return seconds;
}

interface Props { me: Me; home: HomeData; id: string; stopId: string | undefined; onRound: (round: Round, stops: number) => void }
/** Loads the lesson, then plays it. */
export function LessonScreen(p: Props) {
  const { id, me } = p, [state, setState] = useState<'loading' | 'offline' | 'gone' | OpenedLesson>('loading'), live = useRef(true);
  const load = useCallback(async () => {
    setState('loading'); await flush();
    const r = await call<OpenedLesson>('GET', `/student/lessons/${id}`);
    if (!live.current) return;
    if (!r.ok) { setState(r.error === 'not-found' ? 'gone' : 'offline'); return; }
    const kept = waiting(me.id, id); // newer than what the server knows
    if (!kept) setState(r); else if (placeOf(r.lesson.stops, kept) === r.lesson.stops.length) setState({ ...r, finished: true, fixed: fixedIn(kept), round: null }); else setState({ ...r, finished: false, round: kept });
  }, [id, me.id]);
  useEffect(() => { live.current = true; void load(); return () => { live.current = false; }; }, [load]);
  const info = p.home.lessons.find(l => l.id === id), sub = p.home.subjects.find(s => s.id === (typeof state === 'object' ? state.lesson.subject : info?.subject)) ?? p.home.subjects[0]!, t = WORDS[sub.uiLanguage];
  usePageLanguage(sub.uiLanguage);
  if (typeof state === 'object') return <Playing {...p} opened={state} sub={sub} />;
  if (state === 'loading') return <Waiting line={t.wait} />;
  return <Waiting line={state === 'gone' ? t.gone : t.offline} alert action={state === 'gone' ? undefined : { label: t.retry, run: () => void load() }} back={{ label: t.home, run: () => go('/student') }} />;
}

function Playing({ me, home, id, stopId, onRound, opened, sub }: Props & { opened: OpenedLesson; sub: SubjectInfo }) {
  const lesson: Lesson = opened.lesson, stops = lesson.stops, map = `/student/lesson/${id}`, t = WORDS[sub.uiLanguage], clock = useStudyClock();
  const [round, setRound] = useState(opened.round), [finished, setFinished] = useState(opened.finished), [fixed, setFixed] = useState(opened.fixed), [from, setFrom] = useState<number | null>(null);
  const now = useRef(opened.round); // the newest round, also between two draws of the screen
  useEffect(() => { clock.current = opened.round?.seconds ?? 0; }, [clock, opened]);

  const keep = (next: Round) => { const r = { ...next, seconds: clock.current }; now.current = r; setRound(r); post(me.id, r); onRound(r, stops.length); };
  const change = (how: (r: Round) => Round) => { const old = now.current ?? newRound(id), next = how(old); if (next !== old || !now.current) keep(next); };
  /* The time spent since the last answer is saved when the child puts the tablet away. */
  const save = useRef(() => {});
  useEffect(() => { save.current = () => { if (now.current && !finished && clock.current > now.current.seconds) keep({ ...now.current, at: Date.now() }); }; });
  useEffect(() => {
    const hide = () => { if (document.hidden) save.current(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); save.current(); };
  }, []);

  const here = finished ? stops.length : placeOf(stops, round), done = round?.done ?? [], index = stopId ? stops.findIndex(s => s.id === stopId) : -1, stop = stops[index];
  const isOpen = !!stop && (finished || index === here || done.includes(stop.id));
  useEffect(() => { if (stopId && !isOpen) go(map, true); }, [stopId, isOpen, map]);
  if (stopId && !isOpen) return null;

  const shared = { t, lang: sub.speechLanguage, tone: sub.color, lesson };
  if (!stop) return (
    <Road key={finished ? 'all' : round?.id ?? 'new'} {...shared} done={done} here={here} from={from} onExit={() => go('/student')}
      onOpen={i => { setFrom(null); if (!finished && !done.includes(stops[i]!.id)) change(r => (r.stop === stops[i]!.id ? r : { ...r, stop: stops[i]!.id, at: Date.now() })); go(`${map}/${stops[i]!.id}`); }}
      onRestart={() => { clock.current = 0; setFrom(null); setFinished(false); now.current = null; change(r => r); }} />
  );
  const again = finished || done.includes(stop.id); // looking back at a stop changes nothing
  const finish = (): Won => {
    const before = album(home.badges), old = now.current;
    if (again) return { fresh: false, cup: null, next: before.next, fixed };
    const fresh = !home.badges.some(b => b.id === id), last = pass(old ?? newRound(id), stop.id), after = album(withRound(home, last, stops.length).badges);
    keep(last); setFinished(true); setFixed(fixedIn(last)); now.current = null;
    return { fresh, cup: after.cups > before.cups ? after.pages[before.cups]! : null, next: after.next, fixed: fixedIn(last) };
  };
  return (
    <Stop key={stop.id} {...shared} ui={sub.uiLanguage} index={index} onExit={() => go(map)}
      onDone={() => { if (stop.kind === 'finish') { go('/student'); return; } if (!again) { change(r => pass(r, stop.id)); setFrom(index); } go(map, true); }}
      miss={item => { if (!again) change(r => miss(r, item)); }} solve={item => { if (!again) change(r => solve(r, item)); }} finish={finish} />
  );
}
