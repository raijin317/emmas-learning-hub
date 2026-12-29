/* The parent area: the menu, the pages, and the data they share. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call, type Me } from '../api.ts';
import { Art } from '../art/index.js';
import { Link } from '../Link.tsx';
import { go } from '../router.ts';
import { Pic, Svg } from '../Svg.tsx';
import { Children } from './Children.tsx';
import { explain, type Kid } from './data.ts';
import { Home } from './Home.tsx';
import { Settings } from './Settings.tsx';
import { FamilyProvider } from './ui.tsx';

const PAGES = [['', 'house', 'Trang chủ'], ['children', 'girl', 'Các con'], ['settings', 'gear', 'Cài đặt']] as const;
const TOAST = 3500;

export function ParentArea({ me, path, onLogout, onMe }: { me: Me; path: string; onLogout: () => Promise<void>; onMe: (me: Me) => void }) {
  const [, , page = '', id = ''] = path.split('/'), known = PAGES.some(p => p[0] === page);
  const [kids, setKids] = useState<Kid[] | null>(null), [failed, setFailed] = useState(''), [note, setNote] = useState(''), live = useRef(true), timer = useRef(0);
  const toast = useCallback((text: string) => { setNote(text); clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(''), TOAST); }, []);
  const refresh = useCallback(async () => {
    setFailed('');
    const r = await call<{ students: Kid[] }>('GET', '/parent/students');
    if (!live.current) return;
    if (r.ok) setKids(r.students); else setFailed(explain(r));
  }, []);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  useEffect(() => { void refresh(); }, [page, refresh]); // every page starts with what is true now
  useEffect(() => { if (!known) go('/parent', true); }, [known]);
  const family = useMemo(() => kids && { me, kids, refresh, toast, onMe }, [me, kids, refresh, toast, onMe]);

  return (
    <div className="par">
      <aside>
        <Link className="logo" to="/parent"><Svg draw={Art.clover(46)} /><span>Emma's Learning Hub<small>Khu phụ huynh</small></span></Link>
        <nav aria-label="Khu vực phụ huynh">{PAGES.map(([key, pic, name]) => <Link key={key} to={key ? `/parent/${key}` : '/parent'} current={key === page}><i aria-hidden="true"><Pic name={pic} /></i>{name}</Link>)}</nav>
        <button className="p-btn sky to-kid" type="button" onClick={() => void onLogout().then(() => go('/login/student'))}><i aria-hidden="true"><Pic name="pupil" /></i>Vào khu học sinh</button><button className="leave" type="button" onClick={() => void onLogout()}>Đăng xuất</button>
      </aside>
      <main>
        {failed && <div className="p-card" role="alert"><p>{failed}</p><button className="p-btn main" type="button" onClick={() => void refresh()}>Thử lại</button></div>}
        {!family ? !failed && <p role="status">Đang tải…</p> : known && <FamilyProvider value={family}>{page === 'children' ? <Children id={id} /> : page === 'settings' ? <Settings /> : <Home />}</FamilyProvider>}
      </main>
      <div id="toast" className={note ? 'show' : ''} role="status">{note && <><Svg draw={Art.clover(30)} /><span>{note}</span></>}</div>
    </div>
  );
}
