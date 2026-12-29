/* "Cài đặt": the voices of the children, and the account of the parent. */
import { useEffect, useState } from 'react';
import { call } from '../api.ts';
import { Field, Form, useFamily, useSend } from './ui.tsx';
import { Voices } from './Voices.tsx';

function Name() {
  const { me, onMe, toast } = useFamily(), { busy, message, send } = useSend(), [name, setName] = useState(me.name), [username, setUsername] = useState('');
  useEffect(() => { let live = true; void call<{ account: { username: string } }>('GET', '/parent/account').then(r => { if (live && r.ok) setUsername(r.account.username); }); return () => { live = false; }; }, []);
  return (
    <section className="p-card"><h2>Tài khoản của bạn</h2>{username && <p className="sub">Tên đăng nhập: <b>{username}</b></p>}
      <Form busy={busy} message={message} submit="Lưu tên" onSubmit={() => send('PUT', '/account', { name }, () => { onMe({ ...me, name: name.trim() }); toast('Đã lưu tên hiển thị'); })}><Field label="Tên hiển thị" name="parent-name" autoComplete="off" maxLength={40} value={name} onChange={e => setName(e.target.value)} /></Form></section>
  );
}
function Password() {
  const { toast } = useFamily(), { busy, message, setMessage, send } = useSend(), empty = { old: '', password: '', again: '' }, [form, setForm] = useState(empty);
  const field = (key: keyof typeof empty, label: string, note?: string) => <Field label={label} note={note} name={key} type="password" autoComplete={key === 'old' ? 'current-password' : 'new-password'} maxLength={100} value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />;
  const save = () => { if (form.password !== form.again) { setMessage('Hai lần gõ mật khẩu mới không giống nhau.'); return; } void send('PUT', '/account/password', { old: form.old, password: form.password }, () => { setForm(empty); toast('Đã đổi mật khẩu'); }); };
  return (
    <section className="p-card"><h2>Đổi mật khẩu</h2><p className="sub">Các máy khác đang đăng nhập tài khoản này sẽ phải đăng nhập lại.</p>
      <Form busy={busy} message={message} submit="Đổi mật khẩu" onSubmit={save}>{field('old', 'Mật khẩu hiện tại')}{field('password', 'Mật khẩu mới', 'Ít nhất 6 ký tự. Đừng dùng lại mật khẩu email hay ngân hàng')}{field('again', 'Gõ lại mật khẩu mới')}</Form></section>
  );
}
export const Settings = () => <><div className="head"><h1>Cài đặt</h1></div><Voices /><div className="cols even"><Name /><Password /></div></>;
