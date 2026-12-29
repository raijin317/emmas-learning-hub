/* "Trang chủ" of the parent area: the children, and the newest lessons. */
import { Art } from '../art/index.js';
import { go } from '../router.ts';
import { Cover, Icon, Pic, Svg } from '../Svg.tsx';
import { NO_FILTERS, type ShelfLesson } from './data.ts';
import { useGive } from './Library.tsx';
import { useFamily } from './ui.tsx';

function Fresh({ lesson: l }: { lesson: ShelfLesson }) {
  const { kids, shelf } = useFamily(), { busy, message, give } = useGive();
  return (
    <li><Cover className="p-cover" name={l.cover} /><div><h3>{l.title}</h3><p>{shelf.subjects.find(s => s.id === l.subject)!.names.vi}, {shelf.programs.find(p => p.subject === l.subject && p.id === l.program)!.name}, {l.minutes} phút</p>
      <div className="p-give">{kids.map(k => (l.kids.includes(k.id) ? <span key={k.id} className="p-tag"><Icon name="check" />Đã thêm cho {k.name}</span> : <button key={k.id} className="p-btn small" type="button" disabled={busy} aria-label={`Thêm bài ${l.title} cho ${k.name}`} onClick={() => void give([l], [k])}><Icon name="plus" /> {k.name}</button>))}</div>
      {message && <p className="error" role="alert">{message}</p>}</div></li>
  );
}

export function Home() {
  const { me, kids, shelf, setFilters } = useFamily(), fresh = shelf.lessons.filter(l => l.fresh), waiting = fresh.filter(l => !l.kids.length).length;
  const toLibrary = (status: string) => { setFilters({ ...NO_FILTERS, status }); go('/parent/library'); };
  return (
    <div className="p-home">
      <header className="p-hero"><div><h1>Chào {me.name}!</h1>{kids.length ? <><p>{waiting ? `Có ${waiting} bài mới chưa thêm cho bạn nào.` : fresh.length ? 'Các bài mới đều đã được thêm cho con.' : 'Hôm nay các con học gì nào?'}</p><button className="p-btn sun" type="button" onClick={() => toLibrary(waiting ? 'new' : '')}><Icon name="plus" /> Thêm bài cho con</button></>
        : <><p>Bạn tạo tài khoản cho bé trước nhé.</p><button className="p-btn sun" type="button" onClick={() => go('/parent/children')}><Icon name="plus" /> Thêm bé</button></>}</div><Svg className="p-hero-pic" draw={Art.family()} /></header>
      <div className="p-kids">{kids.map(k => (
        <article key={k.id} className="p-card p-row"><Pic name={k.avatar} className="p-face" /><div><h2>{k.name}, {k.age} tuổi</h2><p className="sub">{k.lessons} bài đã thêm{k.status === 'locked' ? ', đang tạm khóa' : ''}</p><button className="p-btn small" type="button" onClick={() => go(`/parent/children/${k.id}`)}>Xem chi tiết</button></div></article>
      ))}</div>
      {fresh.length > 0 && <section className="p-card"><header className="p-head"><h2>Bài mới trong thư viện</h2><button className="p-btn" type="button" onClick={() => toLibrary('')}>Xem cả thư viện</button></header><ul className="p-new">{fresh.slice(0, 6).map(l => <Fresh key={l.id} lesson={l} />)}</ul></section>}
    </div>
  );
}
