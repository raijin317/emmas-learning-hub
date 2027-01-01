/* The map of a review or a test: the worksheets in parts, one part for one day. And the stamp at the end of a sheet, the place to stop for today. */
import { useState } from 'react';
import type { Lesson } from '#content';
import { Art } from '../art/index.js';
import { Icon, Svg } from '../Svg.tsx';
import { Heading, MuteButton, picture } from './parts.tsx';
import type { RoadProps } from './Road.tsx';
import { sheetName, sheetsByPart, stepsOf } from './steps.ts';
import { useSilent } from './voice.ts';
import type { Words } from './words.ts';

const Stamp = ({ label }: { label: string }) => <span className="stamp" role="img" aria-label={label}><Svg draw={Art.clover(64)} /></span>;

export function SheetMap({ t, lang, tone, lesson, done, here, free, onExit, onOpen, onRestart }: RoadProps) {
  const { stops } = lesson, test = lesson.form === 'test', p = t.paper, parts = sheetsByPart(lesson), all = here === stops.length, end = stops.length - 1, sheetsDone = here >= end, now = parts.find(x => x.sheets.includes(here));
  const [warned, setWarned] = useState(false), silent = useSilent(stops.slice(0, -1).flatMap(s => stepsOf(s).flatMap(step => step.say)), lang);
  const line = warned ? p.later : all ? p.all : sheetsDone ? p.allDone : here ? p.goOn(p.part(now!.no, test)) : p.first(parts.length, test);
  return (
    <div className={`kid tone-${tone} trip review-map`}>
      <Svg draw={Art.sky()} />
      <header className="topbar"><button className="round exit" type="button" aria-label={t.home} onClick={onExit}><Icon name="back" /></button><Heading>{lesson.title}</Heading><MuteButton t={t} /></header>
      <main><div className="guide"><Svg draw={Art.mascot(108)} /><p className="bubble" role="status">{line}</p></div>{silent && <p className="no-voice" role="note"><Icon name="mute" /> {t.silent}</p>}</main>
      <section className="ground">
        <Svg draw={Art.hills()} />
        <div className="sessions">{parts.map(part => {
          const whole = part.sheets.every(i => all || done.includes(stops[i]!.id)), alone = part.sheets.length === 1, last = part === parts.at(-1);
          return (
            <section key={part.no} className={`session ${part === now ? 'now' : ''} ${whole ? 'all' : ''}`}>
              <h2><small>{p.part(part.no, test)}</small>{part.title}</h2>
              <div className={alone ? 'sheets alone' : 'sheets'}>{part.sheets.map(i => {
                const s = stops[i]!, on = all || done.includes(s.id), state = on ? 'on' : i === here ? 'here' : 'later', name = sheetName(lesson, i, t);
                return <button key={s.id} type="button" className={`leaf ${state}`} aria-label={p.sheetName(name, s.title, on)} onClick={() => { if (free || state !== 'later') onOpen(i); else setWarned(true); }}>{!alone && <small>{name}</small>}<Svg className="big-pic" draw={picture(s.icon)} /><b>{s.title}</b>{on && <Stamp label={t.finish} />}{i === here && <Svg className="stand" draw={Art.mascot(62)} />}</button>;
              })}</div>
              <p className="pause">{whole ? p.partDone : last ? p.thenBadge : p.thenRest(part.sheets.length)}</p>
            </section>
          );
        })}</div>
        <div className="row">
          <button className="toy sun big cta" type="button" onClick={() => (all ? onRestart() : onOpen(Math.min(here, end)))}>{all ? t.restart : sheetsDone ? p.toBadge : here ? t.goOn : t.begin} <Icon name="next" /></button>
          {all && <button className="toy white big" type="button" onClick={() => onOpen(end)}>{p.myBadge}</button>}
        </div>
      </section>
    </div>
  );
}

interface StampedProps { t: Words; tone: string; lesson: Lesson; index: number; onMap: () => void; onNext: () => void }
/** After the last page of a sheet. */
export function Stamped({ t, tone, lesson, index, onMap, onNext }: StampedProps) {
  const p = t.paper, test = lesson.form === 'test', stop = lesson.stops[index]!, parts = sheetsByPart(lesson), at = parts.findIndex(x => x.sheets.includes(index)), part = parts[at]!, end = index === lesson.stops.length - 2, rest = part.sheets.at(-1) === index, name = p.part(part.no, test);
  return (
    <div className={`kid tone-${tone} player k-practice review`}>
      <main className="task">
        <section className="sheet done-sheet">
          <div className="sheet-top"><b>{sheetName(lesson, index, t)}</b>{part.sheets.length > 1 && <span>{name}</span>}</div>
          <Svg className="big-pic" draw={picture(stop.icon)} /><p className="done-name">{stop.title}</p><Heading>{p.finished}</Heading><Stamp label={t.finish} />
        </section>
        <div className="guide"><Svg draw={Art.mascot(108, 'yay')} /><p className="bubble">{end ? p.allDone : rest ? p.restNow(name) : p.oneMoreSheet}</p></div>
        <div className="then">{end ? <button className="toy sun big next-sheet" type="button" onClick={onNext}>{p.toBadge} <Icon name="next" /></button>
          : <><button className={`toy big to-map ${rest ? 'sun' : 'white'}`} type="button" onClick={onMap}>{rest ? p.rest : t.toMap}</button><button className={`toy big next-sheet ${rest ? 'white' : 'sun'}`} type="button" onClick={onNext}>{rest ? p.nextPart(p.part(parts[at + 1]!.no, test)) : p.nextSheet} <Icon name="next" /></button></>}</div>
      </main>
    </div>
  );
}
