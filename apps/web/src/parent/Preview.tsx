/* A parent plays a lesson the way the child will. Every stop is open, and nothing is saved. */
import { useCallback, useEffect, useState } from 'react';
import type { Lesson } from '#content';
import { call } from '../api.ts';
import { usePageLanguage } from '../learn/parts.tsx';
import { Road } from '../learn/Road.tsx';
import { Stop } from '../learn/Stop.tsx';
import { album } from '../learn/trophies.ts';
import { Waiting } from '../learn/Waiting.tsx';
import { WORDS } from '../learn/words.ts';
import { go } from '../router.ts';
import { explain } from './data.ts';
import { useFamily } from './ui.tsx';

const nothing = () => {};
export function Preview({ id, stopId, onExit }: { id: string; stopId: string | undefined; onExit: () => void }) {
  const { shelf } = useFamily(), [lesson, setLesson] = useState<Lesson | null>(null), [failed, setFailed] = useState(''), [done, setDone] = useState<readonly string[]>([]), [from, setFrom] = useState<number | null>(null);
  const load = useCallback(async () => { setFailed(''); const r = await call<{ lesson: Lesson }>('GET', `/parent/lessons/${id}`); if (r.ok) setLesson(r.lesson); else setFailed(explain(r)); }, [id]);
  useEffect(() => { void load(); }, [load]);
  const sub = shelf.subjects.find(s => s.id === lesson?.subject), index = lesson && stopId ? lesson.stops.findIndex(s => s.id === stopId) : -1, map = `/parent/lesson/${id}`;
  usePageLanguage(sub?.uiLanguage ?? 'vi');
  useEffect(() => { if (lesson && stopId && index < 0) go(map, true); }, [lesson, stopId, index, map]);
  if (!lesson || !sub) return <Waiting line={failed || 'Đang mở bài…'} alert={!!failed} action={failed ? { label: 'Thử lại', run: () => void load() } : undefined} back={{ label: 'Về khu phụ huynh', run: onExit }} />;

  const stops = lesson.stops, shared = { t: WORDS[sub.uiLanguage], lang: sub.speechLanguage, tone: sub.color, lesson }, stop = stops[index], next = stops.findIndex(s => !done.includes(s.id)), here = next < 0 ? stops.length : next;
  return (
    <>
      <p className="preview-bar" lang="vi">Đang xem trước. Kết quả không được lưu.</p>
      {stop ? <Stop key={stop.id} {...shared} ui={sub.uiLanguage} index={index} onExit={() => go(map)} miss={nothing} solve={nothing} finish={() => ({ fresh: false, cup: null, next: album([]).next, fixed: 0 })}
        onPass={() => setDone([...new Set([...done, stop.id])])}
        onDone={next => { if (stop.kind === 'finish') { onExit(); return; } setDone([...new Set([...done, stop.id])]); setFrom(next ? null : index); go(next ? `${map}/${stops[index + 1]!.id}` : map, true); }} />
        : <Road key={done.length} {...shared} free done={done} here={here} from={from} onExit={onExit} onOpen={i => { setFrom(null); go(`${map}/${stops[i]!.id}`); }} onRestart={() => { setFrom(null); setDone([]); }} />}
    </>
  );
}
