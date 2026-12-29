/* "Các con": one child at a time. */
import { useState } from 'react';
import { go } from '../router.ts';
import { Icon, Pic } from '../Svg.tsx';
import { ageIsOld, type Kid } from './data.ts';
import { KidForm, LockForm, PasswordForm } from './KidForms.tsx';
import { Hero, KidReport } from './KidReport.tsx';
import { KidPicker, useFamily, useSend } from './ui.tsx';

function Profile({ kid }: { kid: Kid }) {
  const { refresh, toast } = useFamily(), { message, send } = useSend(), [open, setOpen] = useState<'edit' | 'password' | 'lock' | null>(null), close = () => setOpen(null), locked = kid.status === 'locked';
  return (
    <section className="p-card profile" aria-label={`Hồ sơ của ${kid.name}`}>
      <Pic name={kid.avatar} className="p-face" />
      <div><h2>{kid.name}, {kid.age} tuổi {locked && <span className="p-tag orange">Đang tạm khóa</span>}</h2><p className="sub">Tên đăng nhập: <b>{kid.username}</b></p>
        {ageIsOld(kid) && <p className="sub">Tuổi này nhập từ hơn một năm trước. Bạn mở "Sửa hồ sơ" để cập nhật nhé.</p>}<p className="error" role="alert">{message}</p></div>
      <div className="acts">
        <button className="p-btn small" type="button" onClick={() => setOpen('edit')}>Sửa hồ sơ</button><button className="p-btn small" type="button" onClick={() => setOpen('password')}>Đặt lại mật khẩu</button>
        {locked ? <button className="p-btn small main" type="button" onClick={() => void send('PUT', `/students/${kid.id}/status`, { status: 'active' }, async () => { await refresh(); toast(`Đã mở lại tài khoản của ${kid.name}`); })}>Mở khóa</button> : <button className="p-btn small" type="button" onClick={() => setOpen('lock')}>Tạm khóa</button>}
      </div>
      {open === 'edit' && <KidForm kid={kid} onClose={close} />}{open === 'password' && <PasswordForm kid={kid} onClose={close} />}{open === 'lock' && <LockForm kid={kid} onClose={close} />}
    </section>
  );
}

export function Children({ id }: { id: string }) {
  const { kids, reports } = useFamily(), [adding, setAdding] = useState(false), kid = kids.find(k => k.id === id) ?? kids[0], report = kid && reports?.[kid.id];
  const show = (to: string) => go(`/parent/children/${to}`);
  return (
    <>
      <div className="head"><h1>Các con</h1><button className="p-btn main" type="button" onClick={() => setAdding(true)}><Icon name="plus" /> Thêm bé</button></div>
      {kid ? <><KidPicker kids={kids} chosen={kid.id} onPick={show} />{report && <Hero kid={kid} report={report} />}<Profile key={kid.id} kid={kid} />{report ? <KidReport key={`report ${kid.id}`} kid={kid} report={report} /> : <p role="status">Đang tải báo cáo…</p>}</> : <p className="p-card">Gia đình chưa có tài khoản học sinh. Bấm "Thêm bé" để tạo tài khoản đầu tiên.</p>}
      {adding && <KidForm onClose={() => setAdding(false)} onAdded={show} />}
    </>
  );
}
