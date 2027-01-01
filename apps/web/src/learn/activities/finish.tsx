/* The finish line: why the child earned three stars, the badge of this lesson, and sometimes a trophy. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Svg } from '../../Svg.tsx';
import { CupParty } from '../CupParty.tsx';
import { Confetti, Medal, picture, Pics } from '../parts.tsx';
import { pageName } from '../trophies.ts';
import { usePlay, type Of, type Won } from './play.ts';

export function FinishLine({ a }: { a: Of<'finish'> }) {
  const play = usePlay(), { t, ui } = play, [won, setWon] = useState<Won | null>(null), [party, setParty] = useState(false), once = useRef(false);
  useLayoutEffect(() => { if (once.current) return; once.current = true; setWon(play.finish()); }, [play]);
  useEffect(() => {
    if (!won) return;
    if (!won.cup) { play.ready(); return; }
    const wait = setTimeout(() => { setParty(true); play.ready(); }, 1800);
    return () => clearTimeout(wait);
  }, [won, play]);
  if (!won) return null;
  return (
    <div className="party"><Confetti n={16} /><div className="cast yay"><Pics names={a.cast} /></div>
      <div className="stars3">{[t.walked, a.effort, play.test ? t.paper.careful : won.fixed ? t.fixed(won.fixed) : t.perfect].map((reason, i) => <div key={i} style={{ animationDelay: `${i * .25}s` }}><Svg draw={picture('star')} /><p>{reason}</p></div>)}</div>
      <div className="badge"><Medal name={play.lesson.cover} /><div>{won.fresh ? t.newBadge : t.myBadge}<strong>{a.badge}</strong>{won.fresh && !won.cup && <small>{t.toCup(won.next.size - won.next.got.length, pageName(won.next, ui))}</small>}</div></div>
      {party && won.cup && <CupParty page={won.cup} ui={ui} lang={play.lang} onClose={() => setParty(false)} />}
    </div>
  );
}
