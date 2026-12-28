/* First version of both homes: they prove that sign-in, permissions and lessons work end to end.
   The lesson road (Phase 3) and the parent area (Phase 4) replace them. */
import { useEffect, useState } from 'react';
import { call, type Me, type Result } from '../api.ts';
import { Art } from '../art/index.js';
import { Cover, Pic, Svg } from '../Svg.tsx';

function useLoad<T>(path: string): [Result<T> | null, () => void] {
  const [data, setData] = useState<Result<T> | null>(null), [turn, setTurn] = useState(0);
  useEffect(() => { let live = true; void call<T>('GET', path).then(r => { if (live) setData(r); }); return () => { live = false; }; }, [path, turn]);
  return [data, () => { setData(null); setTurn(turn + 1); }];
}
interface Lesson { id: string; title: string; cover: string; subject: string; program: string }
interface Child { id: string; name: string; age: number; avatar: string; username: string; status: string; lessons: number }

export function StudentHome({ me, onLogout }: { me: Me; onLogout: () => void }) {
  const [data, retry] = useLoad<{ lessons: Lesson[] }>('/student/lessons');
  const line = !data ? 'Con chờ một chút nhé.' : !data.ok ? 'Chưa tải được bài. Con bấm thử lại nhé.' : data.lessons.length ? 'Bài của con đây rồi! Con đường học sẽ sớm mở nhé.' : 'Chưa có bài ở đây. Con nhờ bố mẹ thêm bài nhé!';
  return (
    <div className="kid home tone-sky">
      <Svg draw={Art.sky()} />
      <header className="topbar"><Pic name={me.avatar} className="avatar" /><h1>Chào {me.name}!</h1><button className="toy white small" type="button" onClick={onLogout}>Thoát</button></header>
      <main>
        <div className="guide"><Svg draw={Art.mascot(124)} /><p className="bubble" role="status">{line}</p></div>
        {data && !data.ok && <button className="toy sun" type="button" onClick={retry}>Thử lại</button>}
        {data?.ok && data.lessons.length > 0 && <ul className="shelf-list">{data.lessons.map(l => <li key={l.id}><Cover name={l.cover} className="shelf-cover" />{l.title}</li>)}</ul>}
      </main>
    </div>
  );
}

export function ParentHome({ me, onLogout }: { me: Me; onLogout: () => void }) {
  const [data, retry] = useLoad<{ students: Child[] }>('/parent/students');
  return (
    <div className="par solo">
      <main>
        <header className="p-head"><h1>Chào {me.name}</h1><button className="p-btn" type="button" onClick={onLogout}>Đăng xuất</button></header>
        {!data && <p role="status">Đang tải…</p>}
        {data && !data.ok && <div className="p-card" role="alert"><p>Chưa tải được dữ liệu. Vui lòng kiểm tra mạng.</p><button className="p-btn main" type="button" onClick={retry}>Thử lại</button></div>}
        {data?.ok && !data.students.length && <p className="p-card">Gia đình chưa có tài khoản học sinh.</p>}
        {data?.ok && <div className="p-kids">{data.students.map(s => (
          <section key={s.id} className="p-card p-row"><Pic name={s.avatar} className="p-face" /><div><h2>{s.name}, {s.age} tuổi</h2><p className="sub">Tên đăng nhập: {s.username}</p><p>{s.lessons} bài đã thêm{s.status === 'locked' ? ', đang tạm khóa' : ''}</p></div></section>
        ))}</div>}
      </main>
    </div>
  );
}
