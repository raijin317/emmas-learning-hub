/* The front door: who is coming in, and signing in. */
import { useRef, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { call, type Failure, type Me } from '../api.ts';
import { Art } from '../art/index.js';
import { rememberedKids, rememberKid } from '../kids.ts';
import { go } from '../router.ts';
import { Icon, Pic, Svg } from '../Svg.tsx';

export function Gate({ children }: { children: ReactNode }) {
  return <div className="kid gate tone-sky"><Svg draw={Art.sky() + Art.meadow()} /><main>{children}</main></div>;
}
function Link({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  const open = (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(to); };
  return <a href={to} className={className} onClick={open}>{children}</a>;
}

export function RolePicker() {
  return (
    <Gate>
      <div className="brand"><Svg draw={Art.mascot(172)} /><div><h1>Emma's<br />Learning Hub</h1><p className="bubble">Hôm nay ai vào học nào?</p></div></div>
      <div className="roles">
        <Link to="/login/student" className="role sun"><Svg className="role-pic" draw={Art.pupils()} /><strong>Học sinh</strong><em>Vào học bài</em></Link>
        <Link to="/login/parent" className="role grape"><Svg className="role-pic" draw={Art.family()} /><strong>Phụ huynh</strong><em>Xem con học, thêm bài</em></Link>
      </div>
    </Gate>
  );
}

const TONES = ['grass', 'berry', 'orange', 'grape', 'sun', 'sky'];
function explain({ error, minutes }: Failure, kid: boolean): string {
  switch (error) {
    case 'wrong-login': return kid ? 'Chưa đúng rồi. Con xem lại tên đăng nhập và mật khẩu nhé.' : 'Tên đăng nhập hoặc mật khẩu chưa đúng.';
    case 'too-many': return kid ? `Con thử nhiều lần quá rồi. Con chờ ${minutes} phút nữa, hoặc nhờ bố mẹ nhé.` : `Đã thử sai nhiều lần. Vui lòng chờ ${minutes} phút rồi thử lại.`;
    case 'account-locked': return 'Tài khoản của con đang tạm khóa. Con nhờ bố mẹ mở lại nhé.';
    case 'offline': return kid ? 'Không có mạng rồi. Con nhờ bố mẹ xem lại mạng nhé.' : 'Không kết nối được. Vui lòng kiểm tra mạng rồi thử lại.';
    default: return kid ? 'Có lỗi rồi. Con thử lại sau một lát nhé.' : 'Có lỗi ở máy chủ. Vui lòng thử lại sau.';
  }
}

export function Login({ role, expired, onDone }: { role: Me['role']; expired: boolean; onDone: (me: Me) => void }) {
  const kid = role === 'student', [kids] = useState(() => (kid ? rememberedKids() : []));
  const [username, setUsername] = useState(kids[0]?.username ?? ''), [password, setPassword] = useState('');
  const [message, setMessage] = useState(expired ? (kid ? 'Con đăng nhập lại để học tiếp nhé.' : 'Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.') : ''), [busy, setBusy] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setMessage('');
    const r = await call<{ me: Me }>('POST', '/login', { role, username, password });
    if (r.ok) { if (kid) rememberKid({ username: username.trim().toLowerCase(), name: r.me.name, avatar: r.me.avatar ?? '' }); onDone(r.me); return; }
    setBusy(false); setMessage(explain(r, kid)); setPassword(''); box.current?.focus();
  };
  return (
    <Gate>
      <form className="login" onSubmit={submit}>
        <Link to="/" className="back"><Icon name="back" /> Chọn lại</Link>
        <div className="login-head"><Svg draw={kid ? Art.mascot(84) : Art.family()} /><h1>{kid ? 'Bạn nào vào học?' : 'Phụ huynh đăng nhập'}</h1></div>
        {kids.length > 0 && <div className="who">{kids.map((k, i) => (
          <button key={k.username} type="button" className={TONES[i % TONES.length]} aria-pressed={k.username === username} onClick={() => { setUsername(k.username); setMessage(''); box.current?.focus(); }}><Pic name={k.avatar} className="who-pic" />{k.name}</button>
        ))}</div>}
        <label>Tên đăng nhập<input name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={60} required value={username} onChange={e => setUsername(e.target.value)} /></label>
        <label>Mật khẩu<input ref={box} name="password" type="password" autoComplete="current-password" maxLength={100} required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <p className="error" role="alert">{message}</p>
        <button className="toy grass big" type="submit" disabled={busy}>{busy ? 'Đang vào…' : 'Đăng nhập'}</button>
      </form>
    </Gate>
  );
}
