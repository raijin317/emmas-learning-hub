/* The student area: home, trophies and lessons. It keeps the home data, so going back works without a network too. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Me } from '../api.ts';
import { go } from '../router.ts';
import { Cabinet } from './Cabinet.tsx';
import { withRound, type HomeData } from './data.ts';
import { Home } from './Home.tsx';
import { LessonScreen } from './LessonScreen.tsx';
import { ask, openOutbox, waiting } from './outbox.ts';
import { NO_CHOICE, speakFor } from './voice.ts';
import { Waiting } from './Waiting.tsx';
import { WORDS } from './words.ts';

/** Another child has signed in on this device, in another tab: start again at the home of that child. */
const startAgain = () => location.assign('/student');

export function StudentArea({ me, path, onLogout }: { me: Me; path: string; onLogout: () => void }) {
  const [home, setHome] = useState<HomeData | null>(null), [failed, setFailed] = useState(false), [, , page = '', id = '', stopId] = path.split('/'), live = useRef(true), t = WORDS.vi;
  useEffect(() => { live.current = true; const close = openOutbox(me.id, startAgain); return () => { live.current = false; close(); speakFor(NO_CHOICE); }; }, [me.id]);
  const refresh = useCallback(async () => {
    setFailed(false);
    const r = await ask<HomeData>('/student/home');
    if (!live.current) return;
    if (!r.ok) { setFailed(true); return; }
    if (r.child !== me.id) { startAgain(); return; }
    speakFor(r.voice);
    /* What could not be sent yet is shown as well. */
    setHome(r.lessons.reduce<HomeData>((h, l) => { const round = waiting(me.id, l.id); return round ? withRound(h, round) : h; }, r));
  }, [me.id]);
  useEffect(() => { void refresh(); }, [page, refresh]);
  const known = page === '' || page === 'trophies' || (page === 'lesson' && id !== '');
  useEffect(() => { if (!known) go('/student', true); }, [known]);

  if (!known) return null;
  const leave = { label: t.logout, run: onLogout };
  if (!home) return failed ? <Waiting line={t.offline} alert action={{ label: t.retry, run: () => void refresh() }} back={leave} /> : <Waiting line={t.wait} back={leave} />;
  if (page === 'lesson') return <LessonScreen key={id} me={me} home={home} id={id} stopId={stopId} onStranger={startAgain} onRound={round => setHome(h => h && withRound(h, round))} />;
  if (page === 'trophies') return <Cabinet me={me} data={home} />;
  return home.lessons.length ? <Home me={me} data={home} onLogout={onLogout} /> : <Waiting line={t.empty} back={leave} />;
}
