/* Parent home: how each child is doing, what to do next, and the newest lessons. Every number comes from the saved results. */
function parentHome(main) {
  const fresh = LESSONS.filter(l => l.isNew), waiting = fresh.filter(l => !(state.assigned[l.id] || []).length).length;
  const card = k => {
    const me = STUDENTS[k], prog = state.progress[k] || {}, a = album(k), mine = LESSONS.filter(l => (state.assigned[l.id] || []).includes(k));
    const subs = Object.keys(SUBJECTS).filter(s => mine.some(l => l.subject === s)), todo = mine.filter(l => !(prog[l.id] && prog[l.id].done)), next = todo.find(l => prog[l.id] && prog[l.id].stop) || todo[0];
    const mins = me.minutes.reduce((x, y) => x + y, 0) + state.finished[k].reduce((t, f) => t + f.minutes, 0), stars = Object.values(prog).reduce((n, p) => n + (p.stars || 0), 0);
    const marks = Object.entries(skillTotals(k)).map(([s, v]) => [s, level(v).key]), need = marks.filter(m => m[1] === 'need'), strong = marks.filter(m => m[1] === 'strong');
    const tags = (list, pic) => list.slice(0, 3).map(([s]) => `<span class="p-tag">${Art.pic(pic)}${SKILLS[s]}</span>`).join('');
    return `<article class="p-card p-kid ${me.tone}"><header><span class="p-face" aria-hidden="true">${Art.pic(me.avatar)}</span><div><h2>${me.name} <small>${me.age} tuổi</small></h2><p class="p-subs">${subs.map(s => `<span title="${SUBJECTS[s].names.vi}">${Art.pic(SUBJECTS[s].icon)}<span>${SUBJECTS[s].names.vi}</span></span>`).join('') || 'Chưa có bài nào'}</p></div></header>
      <dl class="p-stats"><div class="sun">${Art.pic('star')}<dd>${stars}</dd><dt>Sao</dt></div><div class="sky">${Art.pic('clock')}<dd>${mins}</dd><dt>Phút trong 7 ngày</dt></div><div class="orange">${Art.pic('cup')}<dd>${a.cups}</dd><dt>Cúp</dt></div></dl>
      <div class="p-next">${next ? `<span class="p-thumb" aria-hidden="true">${Art.cover(next.id)}</span><div><small>Bài tiếp theo</small><b>${esc(next.title)}</b><span>${todo.length > 1 ? `Sau đó còn ${todo.length - 1} bài đang chờ` : 'Đây là bài cuối đang chờ'}</span></div>` : `<span class="p-thumb" aria-hidden="true">${Art.pic('cup')}</span><div><b>${me.name} đã học hết bài được thêm.</b></div>`}</div>
      <div class="p-next"><span class="p-cup" aria-hidden="true">${cupArt(a.next, 62)}</span><div><small>Cúp kế tiếp</small><b>${esc(a.next.name)}</b><div class="p-bar" role="progressbar" aria-label="Huy hiệu cho cúp kế tiếp" aria-valuemin="0" aria-valuemax="${a.next.size}" aria-valuenow="${a.next.got.length}">${Array.from({ length: a.next.size }, (_, i) => `<i>${Art.clover(26, i < a.next.got.length ? 4 : 0)}</i>`).join('')}<span>${a.next.got.length}/${a.next.size} huy hiệu</span></div></div></div>
      <ul class="p-lines">${strong.length ? `<li><b>Đang vững</b><span class="p-tags">${tags(strong, 'grow3')}</span></li>` : ''}<li><b>Nên luyện thêm</b><span class="p-tags">${need.length ? tags(need, 'grow1') : marks.some(m => m[1] !== 'few') ? 'Chưa có' : 'Chưa đủ dữ liệu'}</span></li></ul>
      <footer><button class="p-btn main" type="button" data-kid="${k}">Xem chi tiết</button><button class="p-btn" type="button" data-more="${k}">Thêm bài cho ${me.name}</button></footer></article>`;
  };
  main.innerHTML = `<div class="p-home"><header class="p-hero"><div><h1>Chào bố mẹ!</h1><p>${waiting ? `Có ${waiting} bài mới chưa thêm cho bạn nào.` : 'Các bài mới đều đã được thêm cho con.'}</p><button class="p-btn sun" type="button" data-new>${Art.icon('plus')} Thêm bài cho con</button></div><span class="p-hero-pic" aria-hidden="true">${Art.family()}</span></header>
    <div class="p-kids">${kids.map(card).join('')}</div>
    <section class="p-card"><header class="p-head"><h2>Bài mới trong thư viện</h2><button class="p-btn" type="button" data-all>Xem cả thư viện</button></header>
      <ul class="p-new">${fresh.map(l => { const sub = SUBJECTS[l.subject], has = state.assigned[l.id] || []; return `<li><span class="p-cover" aria-hidden="true">${Art.cover(l.id)}</span><div><h3>${esc(l.title)}</h3><p>${sub.names.vi}, ${PROGRAMS[l.program].vi}, ${l.minutes} phút</p><div class="p-give">${kids.map(k => (has.includes(k) ? `<span class="p-tag">${Art.icon('check')}Đã thêm cho ${STUDENTS[k].name}</span>` : `<button class="p-btn small" type="button" data-give="${l.id}|${k}" aria-label="Thêm bài ${esc(l.title)} cho ${STUDENTS[k].name}">${Art.icon('plus')} ${STUDENTS[k].name}</button>`)).join('')}</div></div></li>`; }).join('')}</ul></section></div>`;
  const on = (q, f) => main.querySelectorAll(q).forEach(b => { b.onclick = () => f(b.dataset); });
  const toLibrary = status => { Object.keys(filters).forEach(f => { filters[f] = ''; }); filters.status = status; location.hash = '#/parent/library'; };
  on('[data-kid]', d => { reportKid = d.kid; location.hash = '#/parent/children'; });
  on('[data-more]', d => toLibrary(`-${d.more}`));
  on('[data-new]', () => toLibrary('new'));
  on('[data-all]', () => toLibrary(''));
  on('[data-give]', d => { const [id, k] = d.give.split('|'); assign([id], [k]); toast(`Đã thêm "${lessonById(id).title}" cho ${STUDENTS[k].name}`); parentHome(main); });
}
