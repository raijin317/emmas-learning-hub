/* The parent area: the menu, the pages, and the data they share. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { call, type Failure, type Me } from '../api.ts';
import { Art } from '../art/index.js';
import { Link } from '../Link.tsx';
import { go } from '../router.ts';
import { Pic, Svg } from '../Svg.tsx';
import { Children } from './Children.tsx';
import { Editor } from './Editor.tsx';
import { explain, NO_FILTERS, type Kid, type Shelf } from './data.ts';
import { Home } from './Home.tsx';
import { Library } from './Library.tsx';
import { Preview } from './Preview.tsx';
import type { Report } from './report.ts';
import { Settings } from './Settings.tsx';
import { FamilyProvider } from './ui.tsx';

const PAGES = [['', 'house', 'Trang chủ'], ['children', 'girl', 'Các con'], ['library', 'books', 'Thư viện'], ['settings', 'gear', 'Cài đặt']] as const;
const TOAST = 3500;

export function ParentArea({ me, path, onLogout, onMe }: { me: Me; path: string; onLogout: () => Promise<void>; onMe: (me: Me) => void }) {
  const [, , page = '', id = '', stopId] = path.split('/'), preview = page === 'lesson' && id !== '', known = preview || (page === 'edit' && id !== '') || PAGES.some(p => p[0] === page);
  const [data, setData] = useState<{ kids: Kid[]; shelf: Shelf; reports: Record<string, Report> | null } | null>(null), [filters, setFilters] = useState(NO_FILTERS), last = useRef('/parent/library'), [failed, setFailed] = useState(''), [note, setNote] = useState(''), live = useRef(true), timer = useRef(0);
  const toast = useCallback((text: string) => { setNote(text); clearTimeout(timer.current); timer.current = window.setTimeout(() => setNote(''), TOAST); }, []);
  const reporting = page === '' || page === 'children';
  const refresh = useCallback(async () => {
    setFailed('');
    const [kids, shelf, report] = await Promise.all([call<{ students: Kid[] }>('GET', '/parent/students'), call<Shelf>('GET', '/parent/library'), reporting ? call<{ reports: Record<string, Report> }>('GET', '/parent/reports') : null]);
    if (!live.current) return;
    if (kids.ok && shelf.ok && report?.ok !== false) setData(old => ({ kids: kids.students, shelf, reports: report ? report.reports : old?.reports ?? null })); else setFailed(explain([kids, shelf, report].find(r => r?.ok === false) as Failure));
  }, [reporting]);
  useEffect(() => { live.current = true; return () => { live.current = false; clearTimeout(timer.current); }; }, []);
  useEffect(() => { void refresh(); }, [page, refresh]); // every page starts with what is true now
  useEffect(() => { if (!known) go('/parent', true); }, [known]);
  useEffect(() => { if (known && !preview) last.current = path; }, [known, preview, path]); // where a preview goes back to
  const family = useMemo(() => data && { me, ...data, filters, setFilters, refresh, toast, onMe }, [me, data, filters, refresh, toast, onMe]);
  if (preview && family) return <FamilyProvider value={family}><Preview key={id} id={id} stopId={stopId} onExit={() => go(last.current)} /></FamilyProvider>;

  return (
    <div className="par">
      <aside>
        <Link className="logo" to="/parent"><Svg draw={Art.clover(46)} /><span>Emma's Learning Hub<small>Khu phụ huynh</small></span></Link>
        <nav aria-label="Khu vực phụ huynh">{PAGES.map(([key, pic, name]) => <Link key={key} to={key ? `/parent/${key}` : '/parent'} current={key === (page === 'edit' ? 'library' : page)}><i aria-hidden="true"><Pic name={pic} /></i>{name}</Link>)}</nav>
        <button className="p-btn sky to-kid" type="button" onClick={() => void onLogout().then(() => go('/login/student'))}><i aria-hidden="true"><Pic name="pupil" /></i>Vào khu học sinh</button><button className="leave" type="button" onClick={() => void onLogout()}>Đăng xuất</button>
      </aside>
      <main>
        {failed && <div className="p-card" role="alert"><p>{failed}</p><button className="p-btn main" type="button" onClick={() => void refresh()}>Thử lại</button></div>}
        {!family ? !failed && <p role="status">Đang tải…</p> : known && <FamilyProvider value={family}>{page === 'children' ? <Children id={id} /> : page === 'library' ? <Library /> : page === 'edit' ? <Editor key={id} id={id} /> : page === 'settings' ? <Settings /> : <Home />}</FamilyProvider>}
      </main>
      <div id="toast" className={note ? 'show' : ''} role="status">{note && <><Svg draw={Art.clover(30)} /><span>{note}</span></>}</div>
    </div>
  );
}
