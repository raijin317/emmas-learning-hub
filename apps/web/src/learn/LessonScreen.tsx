/* One open lesson: the road, the stop the child is on, and everything that has to be remembered. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Lesson } from '#content';
import type { Me } from '../api.ts';
import { go } from '../router.ts';
import type { Won } from './activities/play.ts';
import { fixedIn, withRound, type HomeData, type OpenedLesson, type SubjectInfo } from './data.ts';
import { ask, post, waiting, whenKept } from './outbox.ts';
import { lookAt } from './Home.tsx';
import { usePageLanguage } from './parts.tsx';
import { Road } from './Road.tsx';
import { finish as reachEnd, join, miss, newRound, newSitting, pass, placeOf, solve, study, type Round } from './round.ts';
import { Stop } from './Stop.tsx';
import { album } from './trophies.ts';
import { isSpeaking } from './voice.ts';
import { Waiting } from './Waiting.tsx';
import { WORDS } from './words.ts';

const HOUR = 60 * 60_000;
/** Counts seconds only while the child is busy: something was touched in the last minute, or the page is reading aloud. Every second goes to the hour it is in. */
function useStudyClock() {
  const clock = useRef<{ sitting: string; hours: Record<string, number> }>({ sitting: newSitting(), hours: {} });
  useEffect(() => {
    let touched = Date.now();
    const touch = () => { touched = Date.now(); }, tick = setInterval(() => { if (!document.hidden && (Date.now() - touched < 60_000 || isSpeaking())) { const { hours } = clock.current, hour = Math.floor(Date.now() / HOUR); hours[hour] = (hours[hour] ?? 0) + 1; } }, 1000), signs = ['pointerdown', 'keydown', 'scroll'] as const;
    signs.forEach(s => addEventListener(s, touch, { passive: true }));
    return () => { clearInterval(tick); signs.forEach(s => removeEventListener(s, touch)); };
  }, []);
  return clock;
}

interface Props { me: Me; home: HomeData; id: string; stopId: string | undefined; onRound: (round: Round) => void; onStranger: () => void }
/** Loads the lesson, then plays it. */
export function LessonScreen(p: Props) {
  const { id, me, onStranger } = p, [state, setState] = useState<'loading' | 'offline' | 'gone' | OpenedLesson>('loading'), live = useRef(true);
  const read = useCallback(async (): Promise<'offline' | 'gone' | OpenedLesson | null> => {
    const r = await ask<OpenedLesson>(`/student/lessons/${id}`);
    if (!live.current) return null;
    if (!r.ok) return r.error === 'not-found' ? 'gone' : 'offline';
    if (r.child !== me.id) { onStranger(); return null; }
    const mine = waiting(me.id, id), kept = mine && r.round?.id === mine.id ? join(r.round, mine) : mine; // newer than what the server knows
    if (!kept) return r;
    return kept.finished || placeOf(r.lesson.stops, kept) === r.lesson.stops.length ? { ...r, finished: true, fixed: fixedIn(kept), round: null } : { ...r, finished: false, round: kept };
  }, [id, me.id, onStranger]);
  const load = useCallback(async () => { setState('loading'); const r = await read(); if (r) setState(r); }, [read]);
  useEffect(() => { live.current = true; void load(); return () => { live.current = false; }; }, [load]);
  const info = p.home.lessons.find(l => l.id === id), sub = p.home.subjects.find(s => s.id === (typeof state === 'object' ? state.lesson.subject : info?.subject)) ?? p.home.subjects[0]!, t = WORDS[sub.uiLanguage];
  usePageLanguage(sub.uiLanguage);
  useEffect(() => { if (info) lookAt(info.subject, info.program); }, [info]); // the home opens where the child has been
  if (typeof state === 'object') return <Playing key={state.round?.id ?? String(state.finished)} {...p} opened={state} sub={sub} read={read} reopen={setState} />;
  const back = { label: t.home, run: () => go('/student') };
  if (state === 'loading') return <Waiting line={t.wait} back={back} />;
  return <Waiting line={state === 'gone' ? t.gone : t.offline} alert action={state === 'gone' ? undefined : { label: t.retry, run: () => void load() }} back={back} />;
}

interface Opened { opened: OpenedLesson; sub: SubjectInfo; read: () => Promise<string | OpenedLesson | null>; reopen: (o: OpenedLesson) => void }
function Playing({ me, home, id, stopId, onRound, opened, sub, read, reopen }: Props & Opened) {
  const lesson: Lesson = opened.lesson, stops = lesson.stops, map = `/student/lesson/${id}`, t = WORDS[sub.uiLanguage], clock = useStudyClock();
  const [round, setRound] = useState(opened.round), [finished, setFinished] = useState(opened.finished), [fixed, setFixed] = useState(opened.fixed), [from, setFrom] = useState<number | null>(null);
  const now = useRef(opened.round); // the newest round, also between two draws of the screen
  useEffect(() => { clock.current = { sitting: newSitting(), hours: {} }; }, [clock, opened]);

  const timed = (r: Round) => study({ ...r, spent: r.spent ?? {} }, clock.current.sitting, clock.current.hours); // spent is missing in a round that waited since before it existed
  const keep = (next: Round) => { const r = timed(next); now.current = r; setRound(r); post(me.id, r); onRound(r); };
  const change = (how: (r: Round) => Round) => { const old = now.current ?? newRound(id), next = how(old); if (next !== old || !now.current) keep(next); };
  /* The time spent since the last answer is saved when the child puts the tablet away. */
  const save = useRef(() => {});
  useEffect(() => { save.current = () => { if (now.current && !finished && timed(now.current).seconds > now.current.seconds) keep({ ...now.current, at: Date.now() }); }; });
  useEffect(() => {
    const hide = () => { if (document.hidden) save.current(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); save.current(); };
  }, []);
  /* The road was left open and nothing has begun here: the child may have gone on in another tab or on another device since. */
  useEffect(() => {
    if (stopId) return;
    let gone = false;
    const back = async () => { if (document.hidden || now.current) return; const r = await read(); if (!gone && !now.current && r && typeof r === 'object' && (r.round || r.finished)) reopen(r); };
    const seen = () => void back(); document.addEventListener('visibilitychange', seen);
    return () => { gone = true; document.removeEventListener('visibilitychange', seen); };
  }, [stopId, read, reopen]);
  /* The server kept the work in a round that knows more than this page does. */
  useEffect(() => whenKept((sent, kept) => {
    const r = now.current; if (!r || r.id !== sent || (kept.id === r.id && kept.done.every(s => r.done.includes(s)))) return;
    const all = [...new Set([...kept.done, ...r.done])], next = { ...r, id: kept.id, done: all, finished: stops.every(s => all.includes(s.id)) }; now.current = next; setRound(next); onRound(next);
  }), [onRound, stops]);

  const here = finished ? stops.length : placeOf(stops, round), done = round?.done ?? [], index = stopId ? stops.findIndex(s => s.id === stopId) : -1, stop = stops[index];
  const isOpen = !!stop && (finished || index === here || done.includes(stop.id));
  useEffect(() => { if (stopId && !isOpen) go(map, true); }, [stopId, isOpen, map]);
  if (stopId && !isOpen) return null;

  const shared = { t, lang: sub.speechLanguage, tone: sub.color, lesson };
  const open = (i: number, replace = false) => { setFrom(null); const to = stops[i]!.id; if (!finished && !done.includes(to)) change(r => (r.stop === to ? r : { ...r, stop: to, at: Date.now() })); go(`${map}/${to}`, replace); };
  if (!stop) return (
    <Road key={finished ? 'all' : round?.id ?? 'new'} {...shared} done={done} here={here} from={from} onExit={() => go('/student')}
      onOpen={i => open(i)}
      onRestart={() => { clock.current = { sitting: newSitting(), hours: {} }; setFrom(null); setFinished(false); now.current = null; change(r => r); }} />
  );
  const again = finished || done.includes(stop.id); // looking back at a stop changes nothing
  const finish = (): Won => {
    const before = album(home.badges), old = now.current;
    if (again) return { fresh: false, cup: null, next: before.next, fixed };
    const fresh = !home.badges.some(b => b.id === id), last = reachEnd(old ?? newRound(id), stop.id), after = album(withRound(home, last).badges);
    keep(last); setFinished(true); setFixed(fixedIn(last)); now.current = null;
    return { fresh, cup: after.cups > before.cups ? after.pages[before.cups]! : null, next: after.next, fixed: fixedIn(last) };
  };
  return (
    <Stop key={stop.id} {...shared} ui={sub.uiLanguage} index={index} onExit={() => go(map)}
      onPass={() => { if (!again) change(r => pass(r, stop.id)); }}
      onDone={next => { if (stop.kind === 'finish') { go('/student'); return; } if (!again) { change(r => pass(r, stop.id)); setFrom(index); } if (next) open(index + 1, true); else go(map, true); }}
      miss={item => { if (!again) change(r => miss(r, item)); }} solve={item => { if (!again) change(r => solve(r, item)); }} finish={finish} />
  );
}
