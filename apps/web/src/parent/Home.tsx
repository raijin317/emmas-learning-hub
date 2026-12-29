/* "Trang chủ" of the parent area. */
import { Art } from '../art/index.js';
import { go } from '../router.ts';
import { Pic, Svg } from '../Svg.tsx';
import { useFamily } from './ui.tsx';

export function Home() {
  const { me, kids } = useFamily();
  return (
    <div className="p-home">
      <header className="p-hero"><div><h1>Chào {me.name}!</h1><p>{kids.length ? 'Hôm nay các con học gì nào?' : 'Bạn tạo tài khoản cho bé trước nhé.'}</p>{!kids.length && <button className="p-btn sun" type="button" onClick={() => go('/parent/children')}>Thêm bé</button>}</div><span className="p-hero-pic" aria-hidden="true"><Svg draw={Art.family()} /></span></header>
      <div className="p-kids">{kids.map(k => (
        <article key={k.id} className="p-card p-row"><Pic name={k.avatar} className="p-face" /><div><h2>{k.name}, {k.age} tuổi</h2><p className="sub">{k.lessons} bài đã thêm{k.status === 'locked' ? ', đang tạm khóa' : ''}</p><button className="p-btn small" type="button" onClick={() => go(`/parent/children/${k.id}`)}>Xem chi tiết</button></div></article>
      ))}</div>
    </div>
  );
}
