/* Student home: subject tabs, program, and a winding road of lesson islands. Labels follow the language of the open subject. */
import { useLayoutEffect, useRef, useState } from 'react';
import type { Me } from '../api.ts';
import { Art, road } from '../art/index.js';
import { go } from '../router.ts';
import { Icon, Svg } from '../Svg.tsx';
import type { HomeData, LessonInfo } from './data.ts';
import { cover, MuteButton, picture, useGreeting, usePageLanguage, useWide } from './parts.tsx';
import { album, STARS } from './trophies.ts';
import { say, useSilent } from './voice.ts';
import { WORDS } from './words.ts';

const ISLES = ['sky', 'orange', 'grape', 'grass', 'berry', 'sun'], DECOR = ['tree', 'flower', 'bush', 'daisy'];
/* A four-leaf clover fills up, one leaf for every quarter of the lesson. */
const leavesOf = (n: number, all: number) => (n >= all ? 4 : Math.min(3, Math.ceil(n / all * 4)));
/* Where the child looked last, kept while the page is open. */
const last: { subject?: string; /** The tab that was tapped; its name is read out loud. */ tapped?: string; program: Record<string, string> } = { program: {} };
export const lookAt = (subject: string, program: string) => { last.subject = subject; last.program[subject] = program; };

export const Purse = ({ picture: name, n }: { picture: string; n: number }) => <span><Svg draw={picture(name)} />{n}</span>;

export function Home({ me, data, onLogout }: { me: Me; data: HomeData; onLogout: () => void }) {
  const [, redraw] = useState(0), wide = useWide(), finished = (l: LessonInfo) => data.badges.some(b => b.id === l.id);
  const subjects = data.subjects.filter(s => data.lessons.some(l => l.subject === s.id)), sub = subjects.find(s => s.id === last.subject) ?? subjects[0]!;
  const lang = sub.uiLanguage, t = WORDS[lang], inSubject = data.lessons.filter(l => l.subject === sub.id), programs = data.programs.filter(p => p.subject === sub.id && inSubject.some(l => l.program === p.id));
  const program = programs.find(p => p.id === last.program[sub.id]) ?? programs.find(p => inSubject.some(l => l.program === p.id && !finished(l))) ?? programs[0]!;
  const mine = inSubject.filter(l => l.program === program.id), list = [...mine.filter(finished), ...mine.filter(l => !finished(l))], nextI = list.findIndex(l => !finished(l));
  const stars = data.badges.length * STARS, cups = album(data.badges).cups, silent = useSilent(sub.speechLanguage);
  const ROW = 272, X = wide ? [50, 74, 50, 26] : [36, 64], H = list.length * ROW + 40, pts = list.map((_, k) => ({ x: X[k % X.length]!, y: k * ROW + 104 })), decor = sub.decor ?? DECOR;
  const line = nextI < 0 ? t.allDone : t.go(list[nextI]!.title);
  usePageLanguage(lang); useGreeting(last.tapped === sub.id ? [sub.names[lang], line] : [line], sub.speechLanguage);

  /* A decoration that would sit under an island or its name is left out. */
  const ground = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const boxes = [...ground.current!.querySelectorAll('.land, .isle .name')].map(e => e.getBoundingClientRect());
    for (const d of ground.current!.querySelectorAll<HTMLElement>('.decor')) { d.hidden = false; const a = d.getBoundingClientRect(); d.hidden = boxes.some(b => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top); }
  });

  return (
    <div className={`kid home tone-${sub.color}`}>
      <Svg draw={Art.sky()} />
      <header className="topbar">
        <Svg className="avatar" draw={picture(me.avatar ?? '')} /><h1>{t.hello} {me.name}!</h1>
        <a className="stars" href="/student/trophies" aria-label={t.cups(stars, cups)} onClick={e => { e.preventDefault(); go('/student/trophies'); }}><Purse picture="star" n={stars} /><Purse picture="cup" n={cups} /></a>
        <MuteButton t={t} /><button className="toy white small out" type="button" onClick={onLogout}>{t.logout}</button>
      </header>
      <main>
        <nav className="tabs" aria-label={t.subjects}>{subjects.map(s => (
          <button key={s.id} type="button" className={`toy ${s.color}`} aria-current={s === sub ? 'page' : undefined} onClick={() => { last.subject = last.tapped = s.id; redraw(n => n + 1); }}><i aria-hidden="true"><Svg draw={picture(s.icon)} /></i><span>{s.names[lang]}</span></button>
        ))}</nav>
        <div className="guide"><Svg draw={Art.mascot(124)} /><p className="bubble">{line}</p></div>
        {silent && <p className="no-voice" role="note"><Icon name="mute" /> {t.silent}</p>}
        {programs.length > 1
          ? <div className="levels" role="group" aria-label={t.programs}>{programs.map(p => <button key={p.id} type="button" className="chip" aria-pressed={p === program} onClick={() => { last.program[sub.id] = p.id; redraw(n => n + 1); }}>{p.names[lang]}</button>)}</div>
          : <p className="levels"><span className="chip flat">{program.names[lang]}</span></p>}
      </main>
      <section className="ground" ref={ground}>
        <Svg draw={Art.hills()} /><Svg className="flyer" draw={Art.pic('butterfly')} />
        <div className="map world" style={{ height: H }}>
          <Svg draw={road(pts, H, nextI < 0 ? list.length - 1 : nextI)} />
          {list.map((l, k) => {
            const n = finished(l) ? l.stops : data.open[l.id] ?? 0, { x, y } = pts[k]!, side = x >= 50 ? ['left', 'right'] as const : ['right', 'left'] as const, near = wide ? (x === 50 ? 9 : 22) : 1;
            const plant = (name: string, cls: string, top: number, where: 'left' | 'right', away: number) => <span className={`decor ${cls}`} aria-hidden="true" style={{ top, [where]: `${away}%` }}><Svg draw={picture(name)} /></span>;
            return (
              <div key={l.id} style={{ display: 'contents' }}>
                {plant(decor[k * 2 % decor.length]!, '', y - 60, side[0], near)}{plant(decor[(k * 2 + 1) % decor.length]!, 's', y + 84, side[1], x === 50 ? 13 : 3)}{plant(k % 2 ? 'daisy' : 'cloverpatch', 'xs', y + 120, side[0], wide ? 6 : 3)}
                <div className={`isle ${k === nextI ? 'here' : ''}`} style={{ left: `${x}%`, top: y }}>
                  <button type="button" className={`land ${ISLES[k % ISLES.length]}`} aria-label={`${l.title}, ${t.status(n, l.stops)}`} onClick={() => go(`/student/lesson/${l.id}`)}>
                    <Svg className="disc" draw={cover(l.cover)} /><b className="num">{k + 1}</b><Svg className="leafs" draw={Art.clover(50, leavesOf(n, l.stops))} />
                  </button>
                  <span className="name">{l.title}<button className="mini" type="button" aria-label={`${t.listen}: ${l.title}`} onClick={() => void say(l.title, { lang: sub.speechLanguage })}><Icon name="sound" /></button></span>
                  {k === nextI && <em className="start">{t.here}</em>}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
