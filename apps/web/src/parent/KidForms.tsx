/* Adding a child, changing the profile, a new password, locking. */
import { useState } from 'react';
import { Pic } from '../Svg.tsx';
import { ANIMALS, luckyNumber, newPin, suggestUsername, type Kid } from './data.ts';
import { Dialog, Field, Form, useFamily, useSend } from './ui.tsx';

const AGES = Array.from({ length: 13 }, (_, i) => i + 3);

interface Login { name: string; username: string; password: string }
/** The only moment a password can be read. */
function Ticket({ username, password, onClose }: { username: string; password: string; onClose: () => void }) {
  return (
    <div className="ticket">
      <dl><div><dt>Tên đăng nhập</dt><dd>{username}</dd></div><div><dt>Mật khẩu</dt><dd>{password}</dd></div></dl>
      <p className="sub">Bạn ghi lại ngay nhé. Mật khẩu không xem lại được, nhưng đặt lại được bất cứ lúc nào.</p>
      <div className="acts"><button className="p-btn sun" type="button" onClick={onClose}>Đã ghi lại</button></div>
    </div>
  );
}
function PinField({ value, onChange }: { value: string; onChange: (pin: string) => void }) {
  return <div className="pin"><Field label="Mật khẩu" note="Ít nhất 4 ký tự, có thể chỉ gồm số để con dễ nhớ" name="new-password" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} value={value} onChange={e => onChange(e.target.value)} /><button className="p-btn small" type="button" onClick={() => onChange(newPin())}>Số khác</button></div>;
}

export function KidForm({ kid, onClose, onAdded }: { kid?: Kid; onClose: () => void; onAdded?: (id: string) => void }) {
  const { kids, refresh, toast } = useFamily(), { busy, message, send } = useSend(), [number] = useState(luckyNumber), [before] = useState(kids);
  const [name, setName] = useState(kid?.name ?? ''), [age, setAge] = useState(kid?.age ?? 0), [avatar, setAvatar] = useState(kid?.avatar ?? 'turtle'), [own, setOwn] = useState<string | null>(kid?.username ?? null), [password, setPassword] = useState(newPin), [added, setAdded] = useState<Login | null>(null), [lost, setLost] = useState<Login | null>(null);
  const username = own ?? suggestUsername(name, number), title = kid ? `Hồ sơ của ${kid.name}` : added ? `Đã tạo tài khoản cho ${added.name}` : 'Thêm bé';
  const made = async (id: string, login: Login) => { await refresh(); setAdded(login); onAdded?.(id); };
  const create = () => { const login = { name: name.trim(), username: username.trim().toLowerCase(), password }; return send<{ id: string }>('POST', '/students', { name, age: age || undefined, avatar, username, password }, r => made(r.id, login), error => { if (error === 'offline') setLost(login); }); };
  /* When the answer to an earlier try got lost, that account may exist already: then its password is shown instead of making a second one. */
  const again = (login: Login) => send<{ students: Kid[] }>('GET', '/students', {}, r => { const child = r.students.find(k => k.username === login.username && !before.some(b => b.id === k.id)); return child ? made(child.id, login) : create(); });
  const save = () => (kid
    ? send('PUT', `/students/${kid.id}`, { name, age: age || undefined, avatar, username }, async () => { await refresh(); toast(`Đã lưu hồ sơ của ${name.trim()}`); onClose(); })
    : lost ? again(lost) : create());
  return (
    <Dialog title={title} busy={busy} onClose={onClose}>{added ? <Ticket username={added.username} password={added.password} onClose={onClose} /> : (
      <Form busy={busy} message={message} submit={kid ? 'Lưu' : 'Tạo tài khoản'} onSubmit={save} onClose={onClose}>
        <Field label="Tên của bé" name="kid-name" autoComplete="off" maxLength={40} value={name} onChange={e => setName(e.target.value)} />
        <label className="field">Tuổi<select value={age} onChange={e => setAge(Number(e.target.value))}>{!age && <option value={0}>Chọn tuổi</option>}{AGES.map(a => <option key={a} value={a}>{a} tuổi</option>)}</select></label>
        <fieldset className="avatars"><legend>Con vật đại diện</legend>{Object.entries(ANIMALS).map(([a, animal]) => <label key={a}><input type="radio" name="avatar" checked={a === avatar} onChange={() => setAvatar(a)} aria-label={animal} /><Pic name={a} className="animal" /></label>)}</fieldset>
        <Field label="Tên đăng nhập" note="Chữ không dấu, số, dấu chấm hoặc gạch ngang" name="kid-username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={30} value={username} onChange={e => setOwn(e.target.value)} />
        {!kid && <PinField value={password} onChange={setPassword} />}
      </Form>
    )}</Dialog>
  );
}

export function PasswordForm({ kid, onClose }: { kid: Kid; onClose: () => void }) {
  const { busy, message, send } = useSend(), [password, setPassword] = useState(newPin), [done, setDone] = useState(false);
  return (
    <Dialog title={done ? `Mật khẩu mới của ${kid.name}` : `Đặt lại mật khẩu cho ${kid.name}`} busy={busy} onClose={onClose}>{done ? <Ticket username={kid.username} password={password} onClose={onClose} /> : (
      <Form busy={busy} message={message} submit="Đặt lại" onSubmit={() => send('PUT', `/students/${kid.id}/password`, { password }, () => setDone(true))} onClose={onClose}>
        <p className="sub">Các máy {kid.name} đang đăng nhập sẽ phải đăng nhập lại bằng mật khẩu mới. Bài đã học vẫn giữ nguyên.</p>
        <PinField value={password} onChange={setPassword} />
      </Form>
    )}</Dialog>
  );
}

export function LockForm({ kid, onClose }: { kid: Kid; onClose: () => void }) {
  const { refresh, toast } = useFamily(), { busy, message, send } = useSend();
  return (
    <Dialog title={`Tạm khóa tài khoản của ${kid.name}?`} busy={busy} onClose={onClose}>
      <Form busy={busy} message={message} submit="Tạm khóa" onSubmit={() => send('PUT', `/students/${kid.id}/status`, { status: 'locked' }, async () => { await refresh(); toast(`Đã tạm khóa tài khoản của ${kid.name}`); onClose(); })} onClose={onClose}>
        <p className="sub">{kid.name} sẽ không vào học được cho đến khi bạn mở lại. Bài đã thêm và kết quả học vẫn giữ nguyên.</p>
      </Form>
    </Dialog>
  );
}
