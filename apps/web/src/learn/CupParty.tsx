/* The moment a trophy is won. It can be opened again from the cabinet. */
import { useEffect, useRef } from 'react';
import { Svg } from '../Svg.tsx';
import { cupArt } from './cup.ts';
import { Confetti, Medal } from './parts.tsx';
import { metalOf, pageName, type Page } from './trophies.ts';
import { fanfare, say, stop } from './voice.ts';
import { WORDS } from './words.ts';

export function CupParty({ page, ui, lang, again = false, onClose }: { page: Page; ui: 'vi' | 'en'; lang: string; again?: boolean; onClose: () => void }) {
  const t = WORDS[ui], ref = useRef<HTMLDialogElement>(null), name = pageName(page, ui), line = t.cupSay(name, page.upTo, again);
  useEffect(() => {
    stop(); ref.current!.showModal();
    const talk = setTimeout(() => void say(line, { lang }), fanfare() ? 950 : 0);
    return () => { clearTimeout(talk); stop(); };
  }, [line, lang]);
  return (
    <dialog ref={ref} className="cup-party" aria-labelledby="cup-title" onClose={onClose}>
      <div className="shine" aria-hidden="true"><div className="rays" /><Confetti n={18} /></div>
      <h2 id="cup-title">{again ? t.cupMine : t.cupNew}</h2><Svg className="drop" draw={cupArt(page, 200)} /><p className="cup-name">{metalOf(page.i)[ui]} "{name}"</p><p>{t.lessonsDone(page.upTo)}</p>
      <div className="won-row" aria-hidden="true">{page.got.map(b => <Medal key={b.id} name={b.cover} />)}</div><button className="toy grass big" type="button" onClick={() => ref.current!.close()}>{t.great}</button>
    </dialog>
  );
}
