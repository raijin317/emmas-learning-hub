/* Tủ cúp: every page of badges gives one trophy. This room belongs to all subjects, so it speaks Vietnamese. */
import { useState } from 'react';
import type { Me } from '../api.ts';
import { Art } from '../art/index.js';
import { go } from '../router.ts';
import { Icon, Svg } from '../Svg.tsx';
import { cupArt } from './cup.ts';
import { CupParty } from './CupParty.tsx';
import type { HomeData } from './data.ts';
import { Purse } from './Home.tsx';
import { Heading, ListenButton, Medal, MuteButton, picture, useGreeting } from './parts.tsx';
import { album, metalOf, STARS } from './trophies.ts';
import { say } from './voice.ts';
import { WORDS } from './words.ts';

const VI = 'vi-VN', t = WORDS.vi;
export function Cabinet({ me, data }: { me: Me; data: HomeData }) {
  const a = album(data.badges), [at, setAt] = useState(a.next.i), [party, setParty] = useState(false), p = a.pages[at] ?? a.next, left = a.next.size - a.next.got.length, stars = data.badges.length * STARS;
  const line = a.cups || a.next.got.length ? `Học xong ${left} bài nữa là con được cúp ${a.next.name}!` : `Con học xong ${a.next.size} bài là được chiếc cúp đầu tiên!`;
  const shelves = Array.from({ length: Math.ceil(a.pages.length / 5) }, (_, r) => a.pages.slice(r * 5, r * 5 + 5)), speechOf = (subject: string) => data.subjects.find(s => s.id === subject)?.speechLanguage ?? VI;
  const show = (i: number) => { setAt(i); void say(a.pages[i]!.name, { lang: VI }); };
  useGreeting([line], VI);
  return (
    <div className="kid cup-room tone-grape">
      <Svg draw={Art.sky()} />
      <header className="topbar"><button className="round" type="button" aria-label="Về con đường bài học" onClick={() => go('/student')}><Icon name="back" /></button><Heading>Tủ cúp của {me.name}</Heading><span className="stars" role="img" aria-label={`${stars} sao`}><Purse picture="star" n={stars} /></span><MuteButton t={t} /></header>
      <main><div className="guide"><Svg draw={Art.mascot(116)} /><p className="bubble">{line}</p><ListenButton label={t.listen} onClick={() => void say(line, { lang: VI })} /></div></main>
      <section className="ground"><Svg draw={Art.hills()} /><div className="cup-wrap">
        <section className="cabinet" aria-label={`Tủ cúp: ${a.cups} cúp`}>{shelves.map((row, r) => <div key={r} className="shelf">{row.map(x => <button key={x.i} type="button" className={x.done ? 'won' : 'ahead'} aria-pressed={x === p} aria-label={`Cúp ${x.i + 1}, ${x.name}: ${x.done ? 'đã nhận' : `${x.got.length} trên ${x.size} huy hiệu`}`} onClick={() => show(x.i)}><Svg draw={cupArt(x, 92)} /></button>)}</div>)}</section>
        <section className={`page ${p.tone}`} aria-label={p.name}>
          <header><button className="round" type="button" aria-label="Trang trước" disabled={!p.i} onClick={() => show(p.i - 1)}><Icon name="back" /></button><Svg className="page-pic" draw={picture(p.icon)} /><h2>{p.name}</h2><b className="tally">{p.got.length}/{p.size}</b><button className="round" type="button" aria-label="Trang sau" disabled={p.i === a.pages.length - 1} onClick={() => show(p.i + 1)}><Icon name="next" /></button></header>
          <ul className="badge-grid">{Array.from({ length: p.size }, (_, i) => { const b = p.got[i]; return b
            ? <li key={i}><button type="button" onClick={() => void say(b.name, { lang: speechOf(b.subject) })}><Medal name={b.cover} /><em lang={speechOf(b.subject).slice(0, 2)}>{b.name}</em></button></li>
            : <li key={i} className="open"><Svg draw={Art.clover(70, 0)} /><em>Học xong 1 bài</em></li>; })}</ul>
          <div className={`goal-cup ${p.done ? 'won' : 'ahead'}`}><Svg draw={cupArt(p, 118)} /><div><p>{p.done ? `Con đã nhận ${metalOf(p.i).vi.toLowerCase()} này!` : p === a.next ? `Còn ${left} huy hiệu nữa là đầy trang.` : 'Cúp này ở phía trước, mình đi từng chặng nhé.'}</p>
            {p.done ? <button className="toy sun" type="button" onClick={() => setParty(true)}>Mở lại lúc nhận cúp</button> : <button className="toy grass" type="button" onClick={() => go('/student')}>Đi học tiếp</button>}</div></div>
        </section>
      </div></section>
      {party && p.done && <CupParty page={p} ui="vi" lang={VI} again onClose={() => setParty(false)} />}
    </div>
  );
}
