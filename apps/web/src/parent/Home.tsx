/* "Trang chủ" of the parent area: how each child is doing, what comes next, and the newest lessons. */
import { Art } from '../art/index.js';
import { cupArt } from '../learn/cup.ts';
import { album, STARS } from '../learn/trophies.ts';
import { go } from '../router.ts';
import { Cover, Icon, Pic, Svg } from '../Svg.tsx';
import { NO_FILTERS, type Kid, type ShelfLesson } from './data.ts';
import { Stat } from './KidReport.tsx';
import { useGive } from './Library.tsx';
import { at, LEVELS, skillName, total, upNext, week, type Report, type SkillReport } from './report.ts';
import { useFamily } from './ui.tsx';

const TONES = ['grass', 'berry', 'sky', 'orange', 'grape', 'sun'];
function KidCard({ kid, report, tone, onMore }: { kid: Kid; report: Report; tone: string; onMore: () => void }) {
  const { shelf } = useFamily(), a = album(report.badges), { next, waiting } = upNext(kid, report, shelf), need = at(report, 'need'), strong = at(report, 'strong'), mine = shelf.subjects.filter(s => shelf.lessons.some(l => l.subject === s.id && l.kids.includes(kid.id)));
  const tags = (list: readonly SkillReport[], pic: string) => list.slice(0, 3).map(s => <span key={s.skill} className="p-tag"><Pic name={pic} />{skillName(shelf, s.skill)}</span>);
  return (
    <article className={`p-card p-kid ${tone}`} aria-label={kid.name}>
      <header><Pic name={kid.avatar} className="p-face" /><div><h2>{kid.name} <small>{kid.age} tuổi</small></h2><p className="p-subs">{kid.status === 'locked' && <span className="p-tag orange">Đang tạm khóa</span>}{mine.length ? mine.map(s => <span key={s.id}><Pic name={s.icon} /><span>{s.names.vi}</span></span>) : 'Chưa có bài nào'}</p></div></header>
      <dl className="p-stats"><Stat tone="sun" pic="star" value={report.badges.length * STARS} label="Sao" /><Stat tone="sky" pic="clock" value={total(week(report.hours))} label="Phút trong 7 ngày" /><Stat tone="orange" pic="cup" value={a.cups} label="Cúp" /></dl>
      <div className="p-next">{next ? <><Cover className="p-thumb" name={next.cover} /><div><small>{report.open.includes(next.id) ? 'Đang học dở' : 'Bài tiếp theo'}</small><b>{next.title}</b><span>{waiting ? `Sau đó còn ${waiting} bài đang chờ` : 'Đây là bài cuối đang chờ'}</span></div></>
        : <><Pic className="p-thumb" name={mine.length ? 'cup' : 'books'} /><div><b>{mine.length ? `${kid.name} đã học hết bài được thêm.` : `Bạn thêm bài cho ${kid.name} nhé.`}</b></div></>}</div>
      <div className="p-next"><Svg className="p-cup" draw={cupArt(a.next, 62)} /><div><small>Cúp kế tiếp</small><b>{a.next.name}</b>
        <div className="p-bar" role="progressbar" aria-label="Huy hiệu cho cúp kế tiếp" aria-valuemin={0} aria-valuemax={a.next.size} aria-valuenow={a.next.got.length}>{Array.from({ length: a.next.size }, (_, i) => <Svg key={i} draw={Art.clover(26, i < a.next.got.length ? 4 : 0)} />)}<span>{a.next.got.length}/{a.next.size} huy hiệu</span></div></div></div>
      <ul className="p-lines">{strong.length > 0 && <li><b>Đang vững</b><span className="p-tags">{tags(strong, LEVELS.strong.pic)}</span></li>}<li><b>Nên luyện thêm</b><span className="p-tags">{need.length ? tags(need, LEVELS.need.pic) : report.skills.some(s => s.level !== 'few') ? 'Chưa có' : LEVELS.few.label}</span></li></ul>
      <footer><button className="p-btn main" type="button" onClick={() => go(`/parent/children/${kid.id}`)}>Xem chi tiết</button><button className="p-btn" type="button" onClick={onMore}>Thêm bài cho {kid.name}</button></footer>
    </article>
  );
}

function Fresh({ lesson: l }: { lesson: ShelfLesson }) {
  const { kids, shelf } = useFamily(), { busy, message, give } = useGive();
  return (
    <li><Cover className="p-cover" name={l.cover} /><div><h3>{l.title}</h3><p>{shelf.subjects.find(s => s.id === l.subject)!.names.vi}, {shelf.programs.find(p => p.subject === l.subject && p.id === l.program)!.name}, {l.minutes} phút</p>
      <div className="p-give">{kids.map(k => (l.kids.includes(k.id) ? <span key={k.id} className="p-tag"><Icon name="check" />Đã thêm cho {k.name}</span> : <button key={k.id} className="p-btn small" type="button" disabled={busy} aria-label={`Thêm bài ${l.title} cho ${k.name}`} onClick={() => void give([l], [k])}><Icon name="plus" /> {k.name}</button>))}</div>
      {message && <p className="error" role="alert">{message}</p>}</div></li>
  );
}

export function Home() {
  const { me, kids, shelf, reports, setFilters } = useFamily(), fresh = shelf.lessons.filter(l => l.fresh), waiting = fresh.filter(l => !l.kids.length).length;
  const toLibrary = (status: string) => { setFilters({ ...NO_FILTERS, status }); go('/parent/library'); };
  return (
    <div className="p-home">
      <header className="p-hero"><div><h1>Chào {me.name}!</h1>{kids.length ? <><p>{waiting ? `Có ${waiting} bài mới chưa thêm cho bạn nào.` : fresh.length ? 'Các bài mới đều đã được thêm cho con.' : 'Hôm nay các con học gì nào?'}</p><button className="p-btn sun" type="button" onClick={() => toLibrary(waiting ? 'new' : '')}><Icon name="plus" /> Thêm bài cho con</button></>
        : <><p>Bạn tạo tài khoản cho bé trước nhé.</p><button className="p-btn sun" type="button" onClick={() => go('/parent/children')}><Icon name="plus" /> Thêm bé</button></>}</div><Svg className="p-hero-pic" draw={Art.family()} /></header>
      <div className="p-kids">{kids.map((k, i) => { const report = reports?.[k.id]; return report && <KidCard key={k.id} kid={k} report={report} tone={TONES[i % TONES.length]!} onMore={() => toLibrary(`-${k.id}`)} />; })}</div>
      {fresh.length > 0 && <section className="p-card"><header className="p-head"><h2>Bài mới trong thư viện</h2><button className="p-btn" type="button" onClick={() => toLibrary('')}>Xem cả thư viện</button></header><ul className="p-new">{fresh.slice(0, 6).map(l => <Fresh key={l.id} lesson={l} />)}</ul></section>}
    </div>
  );
}
