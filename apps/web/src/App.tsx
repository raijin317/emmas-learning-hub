import { useCallback, useEffect, useState } from 'react';
import { call, whenSignedOut, type Me } from './api.ts';
import { Art } from './art/index.js';
import { Gate, Login, RolePicker } from './pages/Gate.tsx';
import { StudentArea } from './learn/StudentArea.tsx';
import { ParentArea } from './parent/ParentArea.tsx';
import { go, usePath } from './router.ts';
import { Svg } from './Svg.tsx';
import { sameVisit } from './visit.ts';

type Session = { state: 'loading' } | { state: 'offline' } | { state: 'out'; expired: boolean } | { state: 'in'; me: Me };
const homeOf = (me: Me) => `/${me.role}`;
let entered = false; // whether this page knows that the sign-in it finds belongs to this visit

export function App() {
  const path = usePath(), [session, setSession] = useState<Session>({ state: 'loading' });
  const check = useCallback(async () => {
    /* The website was closed since: the sign-in that was left behind ends here. Without a network it stays shut. */
    if (!entered && !(await sameVisit) && !(await call('POST', '/logout')).ok) { setSession({ state: 'offline' }); return; }
    entered = true;
    const r = await call<{ me: Me }>('GET', '/me');
    setSession(r.ok ? { state: 'in', me: r.me } : r.error === 'signed-out' ? { state: 'out', expired: false } : { state: 'offline' });
  }, []);
  useEffect(() => {
    whenSignedOut(() => setSession(old => ({ state: 'out', expired: old.state === 'in' || (old.state === 'out' && old.expired) })), () => void check());
    void check();
  }, [check]);

  /* Where this visitor belongs. Strangers can only see the front door; each role only sees its own area. */
  const wanted = path.split('/')[1], role = path === '/login/parent' ? 'parent' : 'student';
  const target = session.state === 'in' ? (wanted === session.me.role ? path : homeOf(session.me))
    : session.state === 'out' ? (wanted === 'student' || wanted === 'parent' ? `/login/${wanted}` : path === '/login/student' || path === '/login/parent' ? path : '/') : path;
  useEffect(() => { go(target, true); }, [target]);

  const leave = async () => { const r = await call('POST', '/logout'); if (r.ok) setSession({ state: 'out', expired: false }); else setSession({ state: 'offline' }); };

  if (session.state === 'loading') return <Gate><Svg draw={Art.mascot(150)} /><p className="bubble" role="status">Đang mở cửa…</p></Gate>;
  if (session.state === 'offline') return <Gate><Svg draw={Art.mascot(150)} /><p className="bubble" role="alert">Chưa kết nối được. Kiểm tra mạng rồi thử lại nhé.</p><button className="toy sun big" type="button" onClick={() => { setSession({ state: 'loading' }); void check(); }}>Thử lại</button></Gate>;
  if (target !== path) return null;
  if (session.state === 'in') return session.me.role === 'student' ? <StudentArea key={session.me.id} me={session.me} path={path} onLogout={leave} /> : <ParentArea key={session.me.id} me={session.me} path={path} onLogout={leave} onMe={me => setSession({ state: 'in', me })} />;
  return path === '/' ? <RolePicker /> : <Login key={role} role={role} expired={session.expired} onDone={me => setSession({ state: 'in', me })} />;
}
