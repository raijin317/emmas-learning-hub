/* Changing a lesson for the own family. The original stays, and one button brings it back. */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Activity, Lesson } from '#content';
import { applyPatch, fieldsOf, hidesAll, isEmpty, makePatch, type Field, type Value } from '#content/edits';
import { call, type Failure } from '../api.ts';
import { WORDS } from '../learn/words.ts';
import { go } from '../router.ts';
import { Icon, Pic } from '../Svg.tsx';
import { explain } from './data.ts';
import { rebase, type Edited, type Kept } from './draft.ts';
import { Dialog, Form, useFamily, useSend } from './ui.tsx';

interface Opened { original: Lesson; version: number; edit: { changes: Record<string, Value>; hidden: string[]; at: number; update: boolean; conflicts: string[] } | null }
interface Trouble { where: string | null; message: string }
/* Unsaved work, kept while the parent looks at another page. */
const drafts = new Map<string, Kept>();
const stampOf = (o: Opened) => `${o.version} ${o.edit?.at ?? ''}`;

/** "Chặng 3, câu 1" */
function placeName(lesson: Lesson, group: string): string {
  if (group === 'title') return 'Tên bài';
  if (group === 'description') return 'Mô tả';
  const [stopId, activityId, itemId] = group.split('/'), s = lesson.stops.findIndex(x => x.id === stopId), a = lesson.stops[s]?.activities.find(x => x.id === activityId), n = a && 'items' in a ? a.items.findIndex(i => i.id === itemId) : -1;
  return s < 0 ? 'Một câu không còn trong bài' : `Chặng ${s + 1}${n < 0 ? '' : `, câu ${n + 1}`}`;
}
/* Some things belong to their picture, or to the words the child has learnt so far. */
const FIXED: Partial<Record<Activity['type'], string>> = { 'rhyme-cards': 'Vần và các từ gắn với trình tự học vần, nên không sửa ở đây.', 'build-word': 'Tiếng cần ghép gắn với hình và với vần đã học, nên không sửa ở đây.', 'word-cards': 'Các từ gắn với hình và với bài đọc phía sau, nên không sửa ở đây.', 'sentence-cards': 'Các câu gắn với hình và với từ con đã học, nên không sửa ở đây.', passage: 'Đoạn đọc chỉ dùng những từ con đã học, nên không sửa ở đây.', 'picture-explore': 'Các chỗ sáng gắn với bức tranh, nên không sửa ở đây.', columns: 'Các cặp được chọn để chỉ nối được một cách, nên không sửa ở đây.', 'fill-letters': 'Các từ gắn với hình và với vần đã học, nên không sửa ở đây.', 'swap-part': 'Các từ gắn với hình và với vần đã học, nên không sửa ở đây.' };
const fixedNote = (a: Activity) => FIXED[a.type] ?? (a.type === 'game' && a.template === 'load-the-boat' && a.items.some(i => i.mode === 'pick') ? 'Các lượt chơi gắn với hình, nên không sửa ở đây.' : null);

interface InputProps { field: Field; value: Value; words: (key: string) => Value; trouble: string | undefined; onChange: (v: Value) => void }
function FieldInput({ field: f, value, words, trouble, onChange }: InputProps) {
  const changed = value !== f.value, id = `f-${f.key}`, original = f.kind === 'pick' ? f.options!.find(o => o.value === f.value)?.label : String(f.value);
  const shared = { id, name: f.key, 'aria-invalid': !!trouble, 'aria-describedby': trouble ? `${id}-why` : undefined };
  return (
    <div className={`edit-field ${changed ? 'changed' : ''} ${f.kind}`}>
      {f.kind === 'pick' ? <fieldset id={id}><legend>{f.label}</legend><div className="answers">{f.options!.map(o => <label key={o.value}><input type="radio" name={f.key} checked={value === o.value} onChange={() => onChange(o.value)} aria-label={`${f.label}: ${o.label}`} /><b>{o.label}</b>{o.images ? o.images.map((p, i) => <Pic key={i} name={p} className="answer-pic" />) : <span>{words(o.of!)}</span>}</label>)}</div></fieldset>
        : <><label htmlFor={id}>{f.label}</label>{f.kind === 'long' ? <textarea {...shared} rows={2} maxLength={f.max} value={value} onChange={e => onChange(e.target.value.replace(/\s*\n\s*/g, ' '))} />
          : f.kind === 'number' ? <input {...shared} type="number" inputMode="numeric" min={f.min} max={f.max} value={value} onChange={e => onChange(e.target.value === '' ? '' : Number(e.target.value))} /> : <input {...shared} autoComplete="off" maxLength={f.max} value={value} onChange={e => onChange(e.target.value)} placeholder={f.reads ? 'Bỏ trống thì đọc đúng chữ đã viết' : undefined} />}</>}
      {trouble && <p className="error" id={`${id}-why`}>{trouble}</p>}
      {changed && <p className="was"><span>Bản gốc: {original || '(trống)'}</span><button type="button" aria-label={`Dùng lại bản gốc của ${f.label}`} onClick={() => onChange(f.value)}>Dùng lại</button></p>}
    </div>
  );
}

function Restore({ id, onClose, onDone }: { id: string; onClose: () => void; onDone: () => Promise<void> }) {
  const { busy, message, send } = useSend();
  return <Dialog title="Khôi phục bản gốc?" busy={busy} onClose={onClose}><Form busy={busy} message={message} submit="Khôi phục" onSubmit={() => send('DELETE', `/lessons/${id}/edit`, {}, onDone)} onClose={onClose}><p className="sub">Mọi chỗ bạn đã sửa trong bài này sẽ bị bỏ, và các con học lại bản gốc. Kết quả đã học vẫn giữ nguyên.</p></Form></Dialog>;
}

function Choose({ id, opened, onDone }: { id: string; opened: Opened; onDone: (line: string, keepDraft?: boolean) => Promise<void> }) {
  const { busy, message, send } = useSend(), conflicts = opened.edit!.conflicts.map(g => placeName(opened.original, g));
  return (
    <section className="p-card choose-version" aria-label="Bài gốc có bản mới">
      <h2>Bài gốc có bản mới</h2><p>Bạn đã sửa bài này trước khi bản mới ra. Bạn muốn dùng bản nào?</p>
      <p className="sub">{conflicts.length ? `Có chỗ cả bạn và bản mới cùng sửa: ${[...new Set(conflicts)].join('; ')}. Trong lúc chờ bạn chọn, con thấy chữ của bản mới ở đó.` : 'Những chỗ bạn sửa vẫn khớp với bản mới, nên con đang thấy cả hai.'} Kết quả con đã học vẫn giữ nguyên.</p>
      <p className="error" role="alert">{message}</p>
      <div className="acts"><button className="p-btn main" type="button" disabled={busy} onClick={() => void send<{ dropped: number }>('POST', `/lessons/${id}/edit/keep`, { version: opened.version }, r => onDone(r.dropped ? `Đã giữ bản của bạn. ${r.dropped} chỗ không còn hợp với bài mới nên đã bỏ.` : 'Đã giữ bản của bạn', true))}>Giữ bản của tôi</button>
        <button className="p-btn" type="button" disabled={busy} onClick={() => void send('DELETE', `/lessons/${id}/edit`, {}, () => onDone('Đã dùng bản gốc mới'))}>Dùng bản gốc mới</button></div>
    </section>
  );
}

export function Editor({ id }: { id: string }) {
  const { me } = useFamily(), slot = `${me.id}/${id}`, [opened, setOpened] = useState<Opened | null>(null), [failed, setFailed] = useState(''), [turn, setTurn] = useState(0);
  const load = useCallback(async () => { setFailed(''); const r = await call<Opened>('GET', `/parent/lessons/${id}`); if (r.ok) setOpened(r); else setFailed(explain(r)); return r.ok; }, [id]);
  useEffect(() => { void load(); }, [load]);
  const back = <button className="p-btn small" type="button" onClick={() => go('/parent/library')}>Về thư viện</button>;
  if (!opened) return <><div className="head"><h1>Sửa bài</h1>{back}</div>{failed ? <div className="p-card" role="alert"><p>{failed}</p><button className="p-btn main" type="button" onClick={() => void load()}>Thử lại</button></div> : <p role="status">Đang tải…</p>}</>;
  /* The lesson was changed somewhere else while the parent was typing here: the page starts again from the newest one, together with the unsaved words. */
  const catchUp = async () => { const ok = await load(); if (ok) setTurn(n => n + 1); return ok; };
  return <Editing key={`${opened.version} ${opened.edit?.update} ${turn}`} id={id} slot={slot} opened={opened} back={back} reload={load} catchUp={catchUp} />;
}

function Editing({ id, slot, opened, back, reload, catchUp }: { id: string; slot: string; opened: Opened; back: React.ReactNode; reload: () => Promise<boolean>; catchUp: () => Promise<boolean> }) {
  const { refresh, toast } = useFamily(), { original, version, edit } = opened, t = WORDS.vi;
  const saved = useMemo<Edited>(() => ({ changes: edit?.changes ?? {}, hidden: edit?.hidden ?? [] }), [edit]), stamp = stampOf(opened);
  const [older] = useState(() => { const kept = drafts.get(slot); return kept && kept.stamp !== stamp ? kept : null; }); // typed before the lesson changed somewhere else
  const [draft, setDraft] = useState<Edited>(() => (older ? rebase(older, saved) : drafts.get(slot) ?? saved)), [troubles, setTroubles] = useState<readonly Trouble[]>([]), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [asking, setAsking] = useState(false);
  const fields = useMemo(() => fieldsOf(original), [original]), byKey = useMemo(() => new Map(fields.map(f => [f.key, f])), [fields]), valueOf = (key: string) => draft.changes[key] ?? byKey.get(key)?.value ?? '';
  const patch = useMemo(() => makePatch(original, draft.changes, draft.hidden), [original, draft]), before = useMemo(() => makePatch(original, saved.changes, saved.hidden), [original, saved]);
  const same = (p: typeof patch) => JSON.stringify([p.changes, [...p.hidden].sort()]), dirty = same(patch) !== same(before), many = Object.keys(patch.changes).length + patch.hidden.length;
  const choosing = !!edit?.update;
  useEffect(() => { if (choosing) return; if (dirty) drafts.set(slot, { ...patch, stamp, base: before }); else drafts.delete(slot); }, [choosing, dirty, patch, before, stamp, slot]);
  useEffect(() => { if (!dirty) return; const warn = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', warn); return () => removeEventListener('beforeunload', warn); }, [dirty]);

  const change = (f: Field, value: Value) => {
    const changes = { ...draft.changes, [f.key]: value }, spoken = fields.find(x => x.reads === f.key);
    /* Old spoken words do not belong to new written ones. */
    if (spoken) { const now = changes[spoken.key] ?? spoken.value; if (value !== f.value && now === spoken.value) changes[spoken.key] = ''; if (value === f.value && now === '') changes[spoken.key] = spoken.value; }
    setDraft({ ...draft, changes }); setTroubles(troubles.filter(x => x.where !== f.key)); setMessage('');
  };
  const toggle = (key: string) => { setDraft({ ...draft, hidden: draft.hidden.includes(key) ? draft.hidden.filter(h => h !== key) : [...draft.hidden, key] }); setMessage(''); };
  const show = (list: readonly Trouble[]) => {
    setTroubles(list); setMessage(list.map(x => x.where === null ? x.message : `${placeName(original, x.where.split('#')[0]!)}: ${x.message}`).join('\n'));
    const first = list.find(x => x.where)?.where; if (!first) return;
    requestAnimationFrame(() => { const el = document.getElementById(`f-${first}`); const fold = el?.closest('details'); if (fold) fold.open = true; el?.scrollIntoView({ block: 'center' }); el?.focus(); });
  };
  const save = async (then?: () => void) => {
    if (busy) return;
    const empty = fields.filter(f => f.kind === 'number' && valueOf(f.key) === '').map(f => ({ where: f.key, message: 'Chưa có số' }));
    if (empty.length) { show(empty); return; }
    if (hidesAll(original, draft.hidden)) { show([{ where: null, message: 'Cần giữ lại ít nhất một hoạt động ngoài chặng về đích.' }]); return; }
    setBusy(true); setTroubles([]); setMessage('');
    const r = await call<{ edited: boolean }>('PUT', `/parent/lessons/${id}/edit`, { version, seen: edit?.at ?? null, changes: patch.changes, hidden: patch.hidden });
    if (r.ok) { drafts.delete(slot); await refresh(); const fresh = await reload(); setBusy(false); if (fresh || then) toast(r.edited ? 'Đã lưu bản sửa. Các con sẽ học bản này.' : 'Bài đang giống bản gốc'); else setMessage('Đã lưu, nhưng trang chưa tải lại được vì mất kết nối. Khi có mạng, bạn tải lại trang để thấy bản mới nhất.'); then?.(); return; }
    if (r.error === 'edited-elsewhere' || r.error === 'lesson-changed') { if (!await catchUp()) { setBusy(false); setMessage('Bài này vừa được sửa ở nơi khác nhưng trang chưa tải được bản đó. Bạn bấm Lưu lại nhé.'); } return; }
    setBusy(false);
    const issues = (r as Failure & { issues?: Trouble[] }).issues; if (issues) show(issues); else setMessage(explain(r));
  };
  const done = async (line: string, keepDraft = false) => { if (!keepDraft) drafts.delete(slot); await refresh(); await reload(); toast(line); };
  const preview = () => go(`/parent/lesson/${id}`), title = applyPatch(original, patch).title;

  const inputs = (group: string) => fields.filter(f => f.group === group).map(f => <FieldInput key={f.key} field={f} value={valueOf(f.key)} words={valueOf} trouble={troubles.find(x => x.where === f.key)?.message} onChange={v => change(f, v)} />);
  const count = (start: string) => Object.keys(patch.changes).filter(k => k.startsWith(start)).length;
  return (
    <>
      <div className="head"><h1>Sửa bài</h1>{back}</div>
      <p className="lead">"{title}". Bản sửa chỉ dùng trong gia đình bạn: con nào có bài này sẽ học bản đã sửa. Bài gốc luôn được giữ lại.</p>
      {older && !choosing && dirty && <p className="warn" role="status"><Icon name="star" /><span>{older.stamp.split(' ')[0] === String(version) ? 'Bài này vừa được sửa ở nơi khác. Trang đã gộp phần đó với phần bạn đang sửa; chỗ nào cả hai cùng sửa thì đang dùng chữ của bạn.' : 'Bài gốc vừa có bản mới. Những chỗ bạn đang sửa vẫn còn ở đây.'} Bạn xem lại rồi bấm Lưu nhé.</span></p>}
      {edit?.update ? <Choose id={id} opened={opened} onDone={done} /> : (
        <div className="editor">
          <section className="p-card"><h2>Thông tin bài</h2><div className="edit-fields">{inputs('title')}{inputs('description')}</div></section>
          {original.stops.map((stop, s) => {
            const keys = stop.activities.filter(a => a.type !== 'finish').map(a => `${stop.id}/${a.id}`), gone = keys.length > 0 && keys.every(k => draft.hidden.includes(k)), n = count(`${stop.id}/`);
            return (
              <details key={stop.id} className={`p-card edit-stop ${gone ? 'gone' : ''}`}>
                <summary><Pic name={stop.icon} className="animal" /><span><b>{s + 1}. {stop.title}</b><small>{t.kinds[stop.kind]}</small></span>{gone && <span className="p-tag orange">Đang ẩn</span>}{n > 0 && <span className="p-tag">Đã sửa {n} chỗ</span>}</summary>
                {stop.activities.map((a, k) => {
                  const g = `${stop.id}/${a.id}`, note = fixedNote(a), hidden = draft.hidden.includes(g);
                  return (
                    <section key={a.id} aria-label={stop.activities.length > 1 ? `Hoạt động ${k + 1}` : stop.title}>
                      {a.type !== 'finish' && <label className="pick shown"><input type="checkbox" checked={!hidden} onChange={() => toggle(g)} /> {stop.activities.length > 1 ? `Cho con học hoạt động ${k + 1}` : 'Cho con học chặng này'}</label>}
                      <div className="edit-fields">{inputs(g)}</div>{note && <p className="sub">{note}</p>}
                      {'items' in a && a.items.map((q, i) => { const list = inputs(`${g}/${q.id}`); return list.length > 0 && <div key={q.id} className="edit-item"><h3>{'a' in q ? `Cặp ${i + 1}` : a.type === 'game' ? `Lượt ${i + 1}` : `Câu ${i + 1}`}</h3><div className="edit-fields">{list}</div></div>; })}
                    </section>
                  );
                })}
              </details>
            );
          })}
          {message && <p className="p-card error lines" role="alert">{message}</p>}
          <div className="bulk"><span role="status">{dirty ? 'Có thay đổi chưa lưu' : many ? `Đang khác bản gốc ${many} chỗ` : 'Đang giống bản gốc'}</span>
            {!isEmpty(before) && <button className="p-btn small" type="button" onClick={() => setAsking(true)}>Khôi phục bản gốc</button>}
            <button className="p-btn small" type="button" disabled={busy} onClick={() => (dirty ? void save(preview) : preview())}>{dirty ? 'Lưu và xem trước' : 'Xem trước'}</button><button className="p-btn sun" type="button" disabled={busy || !dirty} onClick={() => void save()}>{busy ? 'Đang lưu…' : 'Lưu'}</button></div>
        </div>
      )}
      {asking && <Restore id={id} onClose={() => setAsking(false)} onDone={async () => { setDraft({ changes: {}, hidden: [] }); setTroubles([]); setMessage(''); setAsking(false); await done('Đã khôi phục bản gốc'); }} />}
    </>
  );
}
