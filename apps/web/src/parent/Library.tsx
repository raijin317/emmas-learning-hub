/* "Thư viện": finding lessons and giving them to one or more children. */
import { useState } from 'react';
import { Art } from '../art/index.js';
import { go } from '../router.ts';
import { Cover, Icon, Pic, Svg } from '../Svg.tsx';
import { dayOf, names, NO_FILTERS, shownLessons, type Filters, type Kid, type ShelfLesson } from './data.ts';
import { Dialog, Form, useFamily, useSend } from './ui.tsx';

/** Adds lessons for children and tells what happened. */
export function useGive() {
  const { refresh, toast } = useFamily(), sending = useSend();
  const give = (lessons: readonly ShelfLesson[], kids: readonly Kid[], then = () => {}) => sending.send<{ added: number }>('POST', '/assignments', { lessons: lessons.map(l => l.id), students: kids.map(k => k.id) }, async ({ added }) => {
    await refresh(); then();
    toast(`Đã thêm ${lessons.length === 1 ? `"${lessons[0]!.title}"` : `${lessons.length} bài`} cho ${names(kids.map(k => k.name))}${added < lessons.length * kids.length ? '. Bài đã có thì giữ nguyên.' : ''}`);
  });
  return { ...sending, give };
}

function Give({ lessons, onClose, onDone }: { lessons: readonly ShelfLesson[]; onClose: () => void; onDone: () => void }) {
  const { kids } = useFamily(), { busy, message, setMessage, give } = useGive(), [chosen, setChosen] = useState<readonly string[]>([]);
  const has = (k: Kid) => lessons.every(l => l.kids.includes(k.id)), toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter(x => x !== id) : [...chosen, id]);
  const save = () => { const who = kids.filter(k => chosen.includes(k.id)); if (!who.length) { setMessage('Bạn chưa chọn học sinh nào.'); return; } void give(lessons, who, onDone); };
  return (
    <Dialog title={lessons.length === 1 ? `Thêm "${lessons[0]!.title}"` : `Thêm ${lessons.length} bài`} busy={busy} onClose={onClose}>{kids.length ? (
      <Form busy={busy} message={message} submit="Thêm" onSubmit={save} onClose={onClose}>
        <div><p className="sub">Chọn một hoặc nhiều bạn.</p>{kids.map(k => <label key={k.id} className="pick row"><input type="checkbox" checked={has(k) || chosen.includes(k.id)} disabled={has(k)} onChange={() => toggle(k.id)} /><Pic name={k.avatar} className="give-face" /><span>{k.name}, {k.age} tuổi {has(k) && <small>đã có</small>}</span></label>)}</div>
      </Form>
    ) : <><p className="sub">Gia đình chưa có tài khoản học sinh.</p><div className="acts"><button className="p-btn small" type="button" onClick={onClose}>Đóng</button><button className="p-btn sun" type="button" onClick={() => go('/parent/children')}>Thêm bé</button></div></>}</Dialog>
  );
}

function Card({ lesson: l, picked, onPick, onGive }: { lesson: ShelfLesson; picked: boolean; onPick: () => void; onGive: () => void }) {
  const { shelf, kids, refresh, toast } = useFamily(), { busy, message, send } = useSend();
  const sub = shelf.subjects.find(s => s.id === l.subject)!, program = shelf.programs.find(p => p.subject === l.subject && p.id === l.program)!, set = shelf.sets.find(s => s.id === l.set)!, owners = kids.filter(k => l.kids.includes(k.id));
  const take = (k: Kid) => send('DELETE', `/students/${k.id}/lessons/${l.id}`, {}, async () => { await refresh(); toast(`Đã bỏ bài của ${k.name}. Kết quả đã học vẫn được giữ.`); });
  return (
    <li className={picked ? 'picked' : ''}>
      <div className="lib-pic"><Cover name={l.cover} /></div>{l.fresh && <span className="new-tag">Mới</span>}
      <label className="pick"><input type="checkbox" checked={picked} onChange={onPick} aria-label={`Chọn bài ${l.title}`} /></label>
      <div className="info"><h2>{l.title}</h2><p>{l.description}</p><p className="meta"><span className={`p-tag tone-${sub.color}`}><Pic name={sub.icon} />{sub.names.vi}</span> {program.name}, {l.minutes} phút {l.edited && <span className="p-tag">Đã sửa</span>}</p>
        <p className="meta">Bộ "{set.name}". {set.source.type === 'file' ? `Soạn từ tài liệu: ${set.source.files.join(', ')}` : 'Soạn từ mô tả'}</p></div>
      <div className="given">{owners.length ? owners.map(k => <span key={k.id} className="kidchip"><i><Pic name={k.avatar} /></i>{k.name}<button type="button" disabled={busy} aria-label={`Bỏ bài ${l.title} của ${k.name}`} onClick={() => void take(k)}><Icon name="close" /></button></span>) : <span className="sub">Chưa thêm cho bạn nào</span>}{message && <p className="error" role="alert">{message}</p>}</div>
      <div className="acts"><button className="p-btn small" type="button" aria-label={`Xem trước ${l.title}`} onClick={() => go(`/parent/lesson/${l.id}`)}><Icon name="play" /> Xem trước</button><button className="p-btn small sky" type="button" aria-label={`Thêm ${l.title} cho...`} onClick={onGive}><Icon name="plus" /> Thêm cho...</button><button className={`p-btn small ${l.updated ? 'sun' : ''}`} type="button" aria-label={`${l.updated ? 'Chọn bản muốn dùng của' : 'Sửa bài'} ${l.title}`} onClick={() => go(`/parent/edit/${l.id}`)}>{l.updated ? 'Bài gốc có bản mới' : 'Sửa bài'}</button></div>
    </li>
  );
}

export function Library() {
  const { shelf, kids, filters, setFilters } = useFamily(), [chosen, setChosen] = useState<readonly string[]>([]), [giving, setGiving] = useState<readonly ShelfLesson[] | null>(null);
  const list = shownLessons(shelf.lessons, filters), picked = shelf.lessons.filter(l => chosen.includes(l.id)), all = list.length > 0 && list.every(l => chosen.includes(l.id));
  const change = (more: Partial<Filters>) => setFilters({ ...filters, ...more });
  const choice = (key: keyof Filters, label: string, options: React.ReactNode) => <label>{label}<select value={filters[key]} onChange={e => change({ [key]: e.target.value })}><option value="">Tất cả</option>{options}</select></label>;
  /* Only what the lessons of the chosen subject have, so a choice never leads to an empty page by itself. */
  const subjects = shelf.subjects.filter(s => !filters.subject || s.id === filters.subject), inSubject = shelf.lessons.filter(l => !filters.subject || l.subject === filters.subject), programs = shelf.programs.filter(p => inSubject.some(l => l.subject === p.subject && l.program === p.id));
  const offers = (key: 'program' | 'set', subject: string) => (shelf.lessons.some(l => l[key] === filters[key] && (!subject || l.subject === subject)) ? filters[key] : '');
  const pickSubject = (subject: string) => change({ subject, skill: '', program: offers('program', subject), set: offers('set', subject) });
  return (
    <>
      <div className="head"><div><h1>Thư viện bài học</h1><p className="sub">Bài mới chỉ đến với con sau khi bạn thêm.</p></div></div>
      <div className="subs" role="group" aria-label="Lọc theo môn">{[{ id: '', name: 'Tất cả', color: 'sun', icon: '' }, ...shelf.subjects.map(s => ({ id: s.id, name: s.names.vi, color: s.color, icon: s.icon }))].map(s => <button key={s.id} type="button" className={s.id ? `tone-${s.color}` : 'sun'} aria-pressed={filters.subject === s.id} onClick={() => pickSubject(s.id)}><i><Pic name={s.icon} /></i>{s.name}</button>)}</div>
      <div className="filters">
        {choice('program', 'Chương trình', [...new Map(programs.map(p => [p.id, p.name]))].map(([id, name]) => <option key={id} value={id}>{name}</option>))}
        {choice('skill', 'Kỹ năng', subjects.map(s => <optgroup key={s.id} label={s.names.vi}>{s.skills.filter(k => inSubject.some(l => l.skills.includes(k.id))).map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</optgroup>))}
        {choice('set', 'Bộ bài học', shelf.sets.filter(s => inSubject.some(l => l.set === s.id)).map(s => <option key={s.id} value={s.id}>{s.name} ({dayOf(s.createdAt)})</option>))}
        {choice('status', 'Trạng thái', <><option value="new">Mới</option><option value="none">Chưa thêm cho bạn nào</option>{kids.map(k => <optgroup key={k.id} label={k.name}><option value={`+${k.id}`}>Đã thêm cho {k.name}</option><option value={`-${k.id}`}>Chưa thêm cho {k.name}</option></optgroup>)}</>)}
      </div>
      <div className="list-head"><label className="pick"><input type="checkbox" checked={all} disabled={!list.length} onChange={() => setChosen(all ? chosen.filter(id => !list.some(l => l.id === id)) : [...new Set([...chosen, ...list.map(l => l.id)])])} aria-label={`Chọn cả ${list.length} bài đang hiện`} /> {list.length} bài</label></div>
      <ul className="lib">{list.length ? list.map(l => <Card key={l.id} lesson={l} picked={chosen.includes(l.id)} onPick={() => setChosen(chosen.includes(l.id) ? chosen.filter(id => id !== l.id) : [...chosen, l.id])} onGive={() => setGiving([l])} />)
        : <li className="empty"><Svg className="lens" draw={Art.pic('lens')} /><div><p>Không có bài nào khớp bộ lọc.</p><button className="p-btn small" type="button" onClick={() => setFilters(NO_FILTERS)}>Bỏ hết bộ lọc</button></div></li>}</ul>
      {picked.length > 0 && <div className="bulk"><span role="status">Đã chọn {picked.length} bài</span><button className="p-btn small" type="button" onClick={() => setChosen([])}>Bỏ chọn</button><button className="p-btn sun" type="button" onClick={() => setGiving(picked)}>Thêm cho học sinh</button></div>}
      {giving && <Give lessons={giving} onClose={() => setGiving(null)} onDone={() => { setGiving(null); setChosen([]); }} />}
    </>
  );
}
