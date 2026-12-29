/* How one child is doing: the skills as a garden, the time per day, what fits next, and the lessons of late. */
import type { ReactNode } from 'react';
import { Cover, Pic } from '../Svg.tsx';
import type { Kid } from './data.ts';
import { useGive } from './Library.tsx';
import { at, dayName, firstTry, LEVELS, minutes, skillName, suggestions, summary, total, week, type Level, type Report, type SkillReport } from './report.ts';
import { useFamily } from './ui.tsx';

export const Stat = ({ tone, pic, value, label }: { tone: string; pic: string; value: ReactNode; label: string }) => <div className={tone}><Pic name={pic} /><dd>{value}</dd><dt>{label}</dt></div>;

function Plant({ s, name }: { s: SkillReport; name: string }) {
  const { label, pic } = LEVELS[s.level], few = s.level === 'few';
  return (
    <li className={s.level}><Pic name={pic} className="plant" /><b>{name}</b><span className="lv">{label}{s.trend === 'up' ? ', đang tăng' : s.trend === 'down' ? ', đang giảm' : ''}</span>
      {!few && <span className="bar" aria-hidden="true"><i style={{ width: `${Math.round(s.right / s.all * 100)}%` }} /></span>}<small>{few ? `Mới làm ${s.all} câu` : `${s.right}/${s.all} câu đúng lần đầu`}</small></li>
  );
}
function Garden({ kid, report }: { kid: Kid; report: Report }) {
  const { shelf } = useFamily(), bySubject = shelf.subjects.map(s => ({ s, skills: s.skills.flatMap(k => report.skills.filter(r => r.skill === k.id)) })).filter(g => g.skills.length);
  return (
    <section className="p-card"><h2>Vườn kỹ năng</h2>
      {bySubject.length ? <><p className="sub">Cây càng nhiều lá, con càng vững. Tính số câu đúng ngay lần đầu khi luyện tập và đọc hiểu, tối đa 20 câu gần nhất, không tính trò chơi. Mỗi kỹ năng cần ít nhất 8 câu, từ 2 bài trở lên.</p>
        <ul className="legend">{(Object.keys(LEVELS) as Level[]).map(l => <li key={l}><Pic name={LEVELS[l].pic} />{LEVELS[l].label}</li>)}</ul>
        {bySubject.map(({ s, skills }) => <div key={s.id}><h3><i><Pic name={s.icon} /></i>{s.names.vi}</h3><ul className="garden">{skills.map(k => <Plant key={k.skill} s={k} name={skillName(shelf, k.skill)} />)}</ul></div>)}</>
        : <div className="quiet"><Pic name="grow0" className="quiet-pic" /><p>Vườn còn trống. Cây sẽ mọc khi {kid.name} làm phần luyện tập của bài {report.badges.length ? 'tiếp theo' : 'đầu tiên'}.</p></div>}
    </section>
  );
}
function Week({ report }: { report: Report }) {
  const days = week(report.hours), max = Math.max(...days.map(d => d.minutes)), top = Math.max(20, Math.ceil(max / 10) * 10);
  return (
    <section className="p-card"><h2>Thời gian học mỗi ngày</h2><p className="sub">Số phút trong 7 ngày gần nhất, chỉ tính lúc con đang học.</p>
      <div className="chart" role="img" aria-label={days.map(d => `${d.name}: ${d.minutes} phút`).join('; ')}><div className="axis"><span>{top}</span><span>{top / 2}</span><span>0</span></div>
        <div className="plot">{days.map(d => { const tip = `${d.name}: ${d.minutes} phút`; return <div key={d.name} className="col" data-tip={tip}><i style={{ height: `${d.minutes / top * 100}%` }}>{d.minutes > 0 && <b>{d.minutes}</b>}</i><span>{d.short}</span></div>; })}</div></div>
      <details><summary>Xem dạng bảng</summary><table><thead><tr><th>Ngày</th><th>Phút</th></tr></thead><tbody>{days.map(d => <tr key={d.name}><td>{d.name}</td><td>{d.minutes}</td></tr>)}</tbody></table></details></section>
  );
}
function Suggested({ kid, report }: { kid: Kid; report: Report }) {
  const { shelf } = useFamily(), { busy, message, give } = useGive(), list = suggestions(kid, report, shelf);
  /* Why there is nothing to suggest: too little is known, there is nothing to practise, or the library has no fitting lesson. */
  const reason = at(report, 'need').length || at(report, 'mid').length ? 'Chưa có bài mới phù hợp trong thư viện.' : at(report, 'strong').length ? `${kid.name} đang học vững. Bạn có thể chọn thêm bài mới trong thư viện.` : `Hiện chưa đủ dữ liệu để gợi ý. ${kid.name} cần học thêm vài bài nữa.`;
  return (
    <section className="p-card"><h2>Bài gợi ý</h2>
      {list.length ? <ul className="sugs">{list.map(({ lesson: l, skill }) => <li key={l.id}><Cover className="p-thumb" name={l.cover} /><div><strong>{l.title}</strong><span>Luyện {skillName(shelf, skill).toLowerCase()}, {l.minutes} phút</span></div><button className="p-btn small" type="button" disabled={busy} aria-label={`Thêm cho ${kid.name}: bài ${l.title}`} onClick={() => void give([l], [kid])}>Thêm cho {kid.name}</button></li>)}</ul>
        : <div className="quiet"><Pic name="grow0" className="quiet-pic" /><p>{reason}</p></div>}
      {message && <p className="error" role="alert">{message}</p>}</section>
  );
}
function Recent({ kid, report }: { kid: Kid; report: Report }) {
  const score = ([right, all]: [number, number]) => (all ? `${right}/${all}` : 'Không có');
  return (
    <section className="p-card"><h2>Bài học gần đây</h2>
      {report.rounds.length ? <><ul className="log">{report.rounds.map((r, i) => <li key={`${r.lesson} ${r.at} ${i}`}><Cover className="p-thumb" name={r.cover} /><div><strong>{r.title}</strong><span>{dayName(r.at)}, {r.finished ? `học ${minutes(r.seconds)} phút` : `đang học dở, ${minutes(r.seconds)} phút`}</span></div>
        <dl><div><dt>Luyện tập</dt><dd>{score(r.practice)}</dd></div><div><dt>Thử lại</dt><dd>{r.retries} lần</dd></div><div><dt>Trò chơi</dt><dd>{score(r.game)}</dd></div></dl></li>)}</ul><p className="sub">Luyện tập và trò chơi: số câu đúng ngay lần đầu trên tổng số câu.</p></>
        : <div className="quiet"><Pic name="books" className="quiet-pic" /><p>{report.badges.length ? `${kid.name} chưa học bài nào trong 6 tháng gần đây.` : kid.lessons ? `${kid.name} có ${kid.lessons} bài đang chờ học.` : `${kid.name} chưa có bài nào. Bạn vào thư viện để thêm bài nhé.`}</p></div>}</section>
  );
}

export function Hero({ kid, report }: { kid: Kid; report: Report }) {
  const { shelf } = useFamily(), first = firstTry(report);
  return (
    <section className="p-hero kid-hero" aria-label={`Tóm tắt của ${kid.name}`}><div><p className="lead">{summary(kid, report, shelf)}</p>
      <dl className="p-stats"><Stat tone="berry" pic="books" value={report.badges.length} label="Bài đã học xong" /><Stat tone="sky" pic="clock" value={total(week(report.hours))} label="Phút trong 7 ngày" /><Stat tone="grass" pic="star" value={first === null ? '–' : `${first}%`} label={first === null ? 'Đúng ngay lần đầu: chưa đủ dữ liệu' : 'Đúng ngay lần đầu'} /></dl></div><Pic name={kid.avatar} className="p-hero-pic" /></section>
  );
}
export const KidReport = ({ kid, report }: { kid: Kid; report: Report }) => <><Garden kid={kid} report={report} /><div className="cols even"><Week report={report} /><Suggested kid={kid} report={report} /></div><Recent kid={kid} report={report} /></>;
