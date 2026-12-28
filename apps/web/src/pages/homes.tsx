/* First version of the parent home: it proves that sign-in and permissions work end to end. The parent area (Phase 4) replaces it. */
import { useEffect, useState } from 'react';
import { call, type Me, type Result } from '../api.ts';
import { Pic } from '../Svg.tsx';

function useLoad<T>(path: string): [Result<T> | null, () => void] {
  const [data, setData] = useState<Result<T> | null>(null), [turn, setTurn] = useState(0);
  useEffect(() => { let live = true; void call<T>('GET', path).then(r => { if (live) setData(r); }); return () => { live = false; }; }, [path, turn]);
  return [data, () => { setData(null); setTurn(turn + 1); }];
}
interface Child { id: string; name: string; age: number; avatar: string; username: string; status: string; lessons: number }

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
