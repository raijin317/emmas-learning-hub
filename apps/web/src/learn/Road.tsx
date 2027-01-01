/* The road inside a lesson. Learning stops alternate with practice stops, so a child never studies long without trying. What the guide says here is only written: the voice belongs to the stops. */
import { useEffect, useState } from 'react';
import type { Lesson } from '#content';
import { Art, road } from '../art/index.js';
import { Icon, Svg } from '../Svg.tsx';
import { cover, Heading, MuteButton, picture, useWide } from './parts.tsx';
import { SheetMap } from './Sheets.tsx';
import { stepsOf } from './steps.ts';
import { useSilent } from './voice.ts';
import { LOOK, type Words } from './words.ts';

export interface RoadProps {
  t: Words; lang: string; tone: string; lesson: Lesson;
  /** Stops the child has finished. */ done: readonly string[];
  /** The stop that is open now; equal to the number of stops when everything is done. */ here: number;
  /** A grown-up is looking around: every stop can be opened. */ free?: boolean;
  /** The stop the guide walks from, when one was just finished. */ from: number | null;
  onExit: () => void; onOpen: (i: number) => void; onRestart: () => void;
}
/** A review or a test has worksheets instead of a road. */
export const Road = (p: RoadProps) => (p.lesson.parts ? <SheetMap {...p} /> : <Path {...p} />);
function Path({ t, lang, tone, lesson, done, here, from, free, onExit, onOpen, onRestart }: RoadProps) {
  const stops = lesson.stops, all = here === stops.length, at = Math.min(here, stops.length - 1), cols = useWide() ? 4 : 2;
  const rowH = cols === 4 ? 256 : 204, height = Math.ceil(stops.length / cols) * rowH + 10;
  const pts = stops.map((_, i) => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols; return { x: (c + .5) / cols * 100, y: r * rowH + 84 + (cols === 4 && c % 2 ? 34 : 0) }; });
  const next = stops[at]!, line = all ? t.walkedAll : !here ? t.first(stops.length) : next.kind === 'practice' ? t.toPractice : next.kind === 'game' ? t.toGame : next.kind === 'finish' ? t.toFinish : t.nextIs(next.title);
  const [warned, setWarned] = useState(false), [walk, setWalk] = useState<'waits' | 'walks' | 'there'>(from === null ? 'there' : 'waits');
  /* Lessons share instructions, so one can be read in part: "listen and choose", and then nothing. The praise at the end is only written. */
  const silent = useSilent(stops.filter(s => s.kind !== 'finish').flatMap(s => stepsOf(s).flatMap(step => step.say)), lang);
  useEffect(() => {
    if (from === null) return;
    const start = setTimeout(() => setWalk('walks'), 280), end = setTimeout(() => setWalk('there'), 1480);
    return () => { clearTimeout(start); clearTimeout(end); };
  }, [from]);
  const stand = pts[walk === 'waits' ? from! : at]!;

  return (
    <div className={`kid tone-${tone} trip`}>
      <Svg draw={Art.sky()} />
      <header className="topbar"><button className="round exit" type="button" aria-label={t.home} onClick={onExit}><Icon name="back" /></button><Heading>{lesson.title}</Heading><MuteButton t={t} /></header>
      <main><div className="guide"><Svg draw={Art.mascot(108)} /><p className="bubble" role="status">{warned ? t.later : line}</p><Svg className="trip-cover" draw={cover(lesson.cover)} /></div>{silent && <p className="no-voice" role="note"><Icon name="mute" /> {t.silent}</p>}</main>
      <section className="ground">
        <Svg draw={Art.hills()} />
        <div className="map" style={{ height }}>
          <Svg draw={road(pts, height, i => i < at)} />
          {stops.map((s, i) => {
            const passed = all || done.includes(s.id), state = passed ? 'done' : i === here ? 'here' : 'later', look = LOOK[s.kind];
            return (
              <button key={s.id} className={`stop ${look} ${state}`} type="button" style={{ left: `${pts[i]!.x}%`, top: pts[i]!.y }} aria-label={t.stopName(i + 1, t.kinds[s.kind], s.title, passed)}
                onClick={() => { if (free || state !== 'later') onOpen(i); else setWarned(true); }}>
                <Svg className="shape" draw={`${Art.stopShape(look)}<span class="pic">${picture(s.icon)}</span>`} />{passed && <Svg className="tick" draw={Art.clover(38)} />}<span className="name"><small>{t.kinds[s.kind]}</small>{s.title}</span>
              </button>
            );
          })}
          {!all && <div className={`walker ${walk === 'walks' ? 'walking' : ''}`} style={{ left: `${stand.x}%`, top: stand.y }}><Svg draw={Art.mascot(74)} /></div>}
        </div>
        <button className="toy sun big cta" type="button" onClick={() => (all ? onRestart() : onOpen(at))}>{all ? t.restart : here ? t.goOn : t.begin} <Icon name="next" /></button>
      </section>
    </div>
  );
}
