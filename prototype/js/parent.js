/* Parent area: shell, children report, library, voice settings. The home page is in parent-home.js. */
const chosen = new Set();
const filters = { subject: '', program: '', skill: '', set: '', status: '' };
const kids = Object.keys(STUDENTS);

function skillTotals(k) { // practice + comprehension only; games are kept apart
  const log = {}; // oldest -> newest, then keep the latest 20 per skill
  Object.entries(STUDENTS[k].skills).forEach(([s, [ok, n]]) => { log[s] = Array.from({ length: n }, (_, i) => Math.floor((i + 1) * ok / n) > Math.floor(i * ok / n)); });
  const latest = state.finished[k].filter((f, i, all) => all.findIndex(x => x.lesson === f.lesson) === i); // newest first: a replay replaces the earlier try
  latest.reverse().forEach(f => f.answers.forEach(([s, first]) => (log[s] ||= []).push(first)));
  return Object.fromEntries(Object.entries(log).map(([s, a]) => { const last = a.slice(-20); return [s, [last.filter(Boolean).length, last.length]]; }));
}
function level([ok, n]) {
  if (n < 8) return { key: 'few', label: 'Chưa đủ dữ liệu', pic: 'grow0' };
  const r = ok / n;
  return r >= .8 ? { key: 'strong', label: 'Đang vững', pic: 'grow3' } : r >= .6 ? { key: 'mid', label: 'Đang tiến bộ', pic: 'grow2' } : { key: 'need', label: 'Nên luyện thêm', pic: 'grow1' };
}
function assign(ids, whos) {
  let n = 0;
  ids.forEach(id => whos.forEach(w => { const a = (state.assigned[id] ||= []); if (!a.includes(w)) { a.push(w); n++; } }));
  Store.save(); return n;
}

const kidPicker = k => `<div class="seg faces" role="group" aria-label="Chọn học sinh">${kids.map(x => `<button type="button" data-k="${x}" aria-pressed="${x === k}"><span aria-hidden="true">${Art.pic(STUDENTS[x].avatar)}</span>${STUDENTS[x].name}, ${STUDENTS[x].age} tuổi</button>`).join('')}</div>`;

function parentArea(app, page) {
  const nav = { home: ['house', 'Trang chủ', parentHome], children: ['girl', 'Các con', overview], library: ['books', 'Thư viện', library], settings: ['gear', 'Cài đặt', voices] };
  if (!nav[page]) page = 'home';
  app.innerHTML = `<div class="par"><aside><a class="logo" href="#/parent">${Art.clover(46)}<span>Emma's Learning Hub<small>Khu phụ huynh</small></span></a>
    <nav aria-label="Khu vực phụ huynh">${Object.entries(nav).map(([k, [pic, name]]) => `<a href="#/parent/${k}" ${k === page ? 'aria-current="page"' : ''}><i aria-hidden="true">${Art.pic(pic)}</i>${name}</a>`).join('')}</nav><a class="p-btn sky to-kid" href="#/login/student"><i aria-hidden="true">${Art.pic('pupil')}</i>Vào khu học sinh</a><a class="leave" href="#/">Đăng xuất</a></aside><main></main></div>`;
  nav[page][2](app.querySelector('main'));
}

/* ---------- overview ---------- */
let reportKid = null;
function overview(main) {
  reportKid ||= state.student;
  const k = reportKid, me = STUDENTS[k], fin = state.finished[k], tot = skillTotals(k);
  const mins = me.minutes.slice(); mins[6] += fin.reduce((t, f) => t + f.minutes, 0);
  const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], sum = mins.reduce((a, b) => a + b, 0), max = Math.max(...mins), top = Math.max(20, Math.ceil(max / 10) * 10);
  const rows = Object.entries(tot).map(([s, v]) => ({ s, v, l: level(v) }));
  const by = key => rows.filter(r => r.l.key === key);
  const names = list => list.map(r => SKILLS[r.s].toLowerCase()).join(', ');
  const [ok, all] = rows.reduce((a, r) => [a[0] + r.v[0], a[1] + r.v[1]], [0, 0]);
  const recent = [...fin, ...me.recent], done = Object.values(state.progress[k] || {}).filter(p => p.stars > 0).length;
  const want = [...by('need'), ...by('mid')].map(r => r.s);
  const sugg = want.map(s => LESSONS.find(l => l.skills[0] === s && !(state.assigned[l.id] || []).includes(k))).filter(Boolean).slice(0, 2);
  const group = p => rows.filter(r => r.s.startsWith(p));
  const plant = ({ s, v, l }) => `<li class="${l.key}"><span class="plant" aria-hidden="true">${Art.pic(l.pic)}</span><b>${SKILLS[s]}</b><span class="lv">${l.label}${me.trend[s] === 'up' && l.key !== 'few' ? ', đang tăng' : ''}</span>${l.key === 'few' ? '' : `<span class="bar" aria-hidden="true"><i style="width:${Math.round(v[0] / v[1] * 100)}%"></i></span>`}<small>${l.key === 'few' ? `Mới làm ${v[1]} câu` : `${v[0]}/${v[1]} câu đúng lần đầu`}</small></li>`;
  const block = (subject, p) => (group(p).length ? `<h3><i aria-hidden="true">${Art.pic(SUBJECTS[subject].icon)}</i>${SUBJECTS[subject].names.vi}</h3><ul class="garden">${group(p).map(plant).join('')}</ul>` : '');

  main.innerHTML = `<div class="head"><h1>Các con</h1>${kidPicker(k)}</div>
    <section class="p-hero kid-hero"><div><p class="lead">Trong 7 ngày qua, ${me.name} học ${mins.filter(Boolean).length} ngày, tổng cộng ${sum} phút.${by('strong').length ? ` Con đang vững ${names(by('strong'))}.` : ''}${by('need').length ? ` Tuần này nên luyện thêm ${names(by('need'))}.` : ''}</p>
      <dl class="p-stats"><div class="berry">${Art.pic('books')}<dd>${done}</dd><dt>Bài đã học xong</dt></div><div class="sky">${Art.pic('clock')}<dd>${sum}</dd><dt>Phút trong 7 ngày</dt></div><div class="grass">${Art.pic('star')}<dd>${Math.round(ok / all * 100)}%</dd><dt>Đúng ngay lần đầu</dt></div></dl></div><span class="p-hero-pic" aria-hidden="true">${Art.pic(me.avatar)}</span></section>
    <section class="p-card"><h2>Vườn kỹ năng</h2><p class="sub">Cây càng nhiều lá, con càng vững. Tính số câu đúng ngay lần đầu khi luyện tập và đọc hiểu, tối đa 20 câu gần nhất, không tính trò chơi.</p>
      <ul class="legend">${[['grow0', 'Chưa đủ dữ liệu'], ['grow1', 'Nên luyện thêm'], ['grow2', 'Đang tiến bộ'], ['grow3', 'Đang vững']].map(([pic, text]) => `<li>${Art.pic(pic)}${text}</li>`).join('')}</ul>
      ${block('vietnamese', 'vi-')}${block('math', 'math-')}${block('english', 'en-')}</section>
    <div class="cols even"><section class="p-card"><h2>Thời gian học mỗi ngày</h2><p class="sub">Phút, từ thứ Hai đến Chủ nhật</p>
        <div class="chart"><div class="axis" aria-hidden="true"><span>${top}</span><span>${top / 2}</span><span>0</span></div><div class="plot">${mins.map((m, i) => `<button type="button" class="col" aria-label="${days[i]}: ${m} phút" data-tip="${days[i]}: ${m} phút"><i style="height:${m / top * 100}%">${m === max && m ? `<b>${m}</b>` : ''}</i><span>${days[i]}</span></button>`).join('')}</div></div>
        <details><summary>Xem dạng bảng</summary><table><tr><th>Ngày</th><th>Phút</th></tr>${mins.map((m, i) => `<tr><td>${days[i]}</td><td>${m}</td></tr>`).join('')}</table></details></section>
      <section class="p-card"><h2>Bài gợi ý</h2>${sugg.length ? `<ul class="sugs">${sugg.map(l => `<li><span class="p-thumb" aria-hidden="true">${Art.cover(l.id)}</span><div><strong>${esc(l.title)}</strong><span>Luyện ${SKILLS[l.skills[0]].toLowerCase()}, ${l.minutes} phút</span></div><button class="p-btn small" type="button" data-add="${l.id}">Thêm cho ${me.name}</button></li>`).join('')}</ul>` : `<div class="quiet"><span aria-hidden="true">${Art.pic('grow0')}</span><p>${by('few').length ? `Hiện chưa đủ dữ liệu để gợi ý. ${me.name} cần học thêm vài bài nữa.` : 'Chưa có bài mới phù hợp trong thư viện.'}</p></div>`}</section></div>
    <section class="p-card"><h2>Bài học gần đây</h2><ul class="log">${recent.map(r => { const l = lessonById(r.lesson); return `<li><span class="p-thumb" aria-hidden="true">${Art.cover(l.id)}</span><div><strong>${esc(l.title)}</strong><span>${r.when}, học ${r.minutes} phút</span></div><dl><div><dt>Luyện tập</dt><dd>${r.practice[1] ? r.practice.join('/') : 'Không có'}</dd></div><div><dt>Thử lại</dt><dd>${r.retries} lần</dd></div><div><dt>Trò chơi</dt><dd>${r.game[1] ? r.game.join('/') : 'Không có'}</dd></div></dl></li>`; }).join('')}</ul><p class="sub">Luyện tập và trò chơi: số câu đúng ngay lần đầu trên tổng số câu.</p></section>`;
  main.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { reportKid = b.dataset.k; overview(main); });
  main.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { assign([b.dataset.add], [k]); toast(`Đã thêm "${lessonById(b.dataset.add).title}" cho ${me.name}`); overview(main); });
}

/* ---------- library ---------- */
function library(main) {
  const opt = (key, all, items) => `<label>${all}<select data-f="${key}"><option value="">Tất cả</option>${items.map(([v, t]) => `<option value="${v}" ${filters[key] === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  main.innerHTML = `<div class="head"><div><h1>Thư viện bài học</h1><p class="sub">Bài mới chỉ đến với con sau khi bạn thêm.</p></div></div>
    <div class="subs" role="group" aria-label="Lọc theo môn">${[['', 'Tất cả', null], ...Object.entries(SUBJECTS).map(([k, x]) => [k, x.names.vi, x.icon])].map(([k, name, pic]) => `<button type="button" class="${k ? `tone-${SUBJECTS[k].tone}` : 'sun'}" data-sub="${k}" aria-pressed="${filters.subject === k}"><i aria-hidden="true">${pic ? Art.pic(pic) : Art.clover(38)}</i>${name}</button>`).join('')}</div>
    <div class="filters">${opt('program', 'Chương trình', Object.entries(PROGRAMS).map(([k, p]) => [k, p.vi]))}${opt('skill', 'Kỹ năng', Object.entries(SKILLS))}${opt('set', 'Bộ bài học', Object.entries(SETS).map(([k, s]) => [k, `${s.name} (${s.date})`]))}${opt('status', 'Trạng thái', [['new', 'Mới'], ['none', 'Chưa thêm cho bạn nào'], ...kids.flatMap(k => [[`+${k}`, `Đã thêm cho ${STUDENTS[k].name}`], [`-${k}`, `Chưa thêm cho ${STUDENTS[k].name}`]])])}</div>
    <div class="list-head"><label class="pick"><input type="checkbox" class="all"> <span class="n"></span></label></div><ul class="lib"></ul>
    <div class="bulk" hidden><span></span><button class="p-btn small clear" type="button">Bỏ chọn</button><button class="p-btn sun main" type="button">Thêm cho học sinh</button></div><dialog class="give"></dialog>`;
  const ul = main.querySelector('.lib'), bulk = main.querySelector('.bulk'), allBox = main.querySelector('.all'), dlg = main.querySelector('dialog');
  const shown = () => LESSONS.filter(l => {
    const a = state.assigned[l.id] || [], s = filters.status;
    return (!filters.subject || l.subject === filters.subject) && (!filters.program || l.program === filters.program) && (!filters.skill || l.skills.includes(filters.skill)) && (!filters.set || l.set === filters.set)
      && (!s || (s === 'new' ? l.isNew : s === 'none' ? !a.length : s[0] === '+' ? a.includes(s.slice(1)) : !a.includes(s.slice(1))));
  }).sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  const draw = () => {
    const list = shown();
    ul.innerHTML = list.map(l => { const sub = SUBJECTS[l.subject], a = state.assigned[l.id] || []; return `<li class="${chosen.has(l.id) ? 'picked' : ''}"><div class="lib-pic" aria-hidden="true">${Art.cover(l.id)}</div>${l.isNew ? '<span class="new-tag">Mới</span>' : ''}<label class="pick"><input type="checkbox" data-c="${l.id}" ${chosen.has(l.id) ? 'checked' : ''} aria-label="Chọn bài ${esc(l.title)}"></label>
      <div class="info"><h2>${esc(l.title)}</h2><p>${esc(l.about)}</p><p class="meta"><span class="p-tag tone-${sub.tone}">${Art.pic(sub.icon)}${sub.names.vi}</span> ${PROGRAMS[l.program].vi}, ${l.minutes} phút</p><p class="meta">Bộ "${SETS[l.set].name}". ${SETS[l.set].from}</p></div>
      <div class="given">${a.length ? a.map(k => `<span class="kidchip"><i aria-hidden="true">${Art.pic(STUDENTS[k].avatar)}</i>${STUDENTS[k].name}<button type="button" data-rm="${l.id}|${k}" aria-label="Bỏ bài ${esc(l.title)} của ${STUDENTS[k].name}">${Art.icon('close')}</button></span>`).join('') : '<span class="sub">Chưa thêm cho bạn nào</span>'}</div>
      <div class="acts"><button class="p-btn small" type="button" data-see="${l.id}">${Art.icon('play')} Xem trước</button><button class="p-btn small sky" type="button" data-give="${l.id}">${Art.icon('plus')} Thêm cho...</button></div></li>`; }).join('') || `<li class="empty"><span aria-hidden="true">${Art.pic('lens')}</span>Không có bài nào khớp bộ lọc. Thử bỏ bớt một điều kiện.</li>`;
    main.querySelector('.n').textContent = `${list.length} bài`;
    allBox.checked = list.length > 0 && list.every(l => chosen.has(l.id));
    bulk.hidden = !chosen.size; bulk.querySelector('span').textContent = `Đã chọn ${chosen.size} bài`;
    ul.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { c.checked ? chosen.add(c.dataset.c) : chosen.delete(c.dataset.c); draw(); });
    ul.querySelectorAll('[data-see]').forEach(b => b.onclick = () => { if (lessonById(b.dataset.see).built) location.hash = `#/lesson/${b.dataset.see}/preview`; else toast('Bản mẫu chỉ dựng sẵn ba bài: Phiên chợ của bà, Đi đò trên hồ và Animals on the farm.'); });
    ul.querySelectorAll('[data-give]').forEach(b => b.onclick = () => give([b.dataset.give]));
    ul.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const [id, k] = b.dataset.rm.split('|'); state.assigned[id] = state.assigned[id].filter(x => x !== k); Store.save(); toast(`Đã bỏ bài của ${STUDENTS[k].name}. Kết quả đã học vẫn được giữ.`); draw(); });
  };
  const give = ids => {
    const has = k => ids.every(id => (state.assigned[id] || []).includes(k));
    dlg.innerHTML = `<form method="dialog"><h2>${ids.length === 1 ? `Thêm "${esc(lessonById(ids[0]).title)}"` : `Thêm ${ids.length} bài`}</h2><p class="sub">Chọn một hoặc nhiều bạn.</p>${kids.map(k => `<label class="pick row"><input type="checkbox" value="${k}" ${has(k) ? 'checked disabled' : ''}><i class="give-face" aria-hidden="true">${Art.pic(STUDENTS[k].avatar)}</i>${STUDENTS[k].name}, ${STUDENTS[k].age} tuổi ${has(k) ? '<small>đã có</small>' : ''}</label>`).join('')}<div class="acts"><button class="p-btn small" value="no">Đóng</button><button class="p-btn sun" value="ok">Thêm</button></div></form>`;
    dlg.onclose = () => {
      if (dlg.returnValue !== 'ok') return;
      const w = [...dlg.querySelectorAll('input:checked:not(:disabled)')].map(x => x.value);
      if (!w.length) { toast('Bạn chưa chọn học sinh nào.'); return; }
      const n = assign(ids, w); chosen.clear();
      toast(`Đã thêm ${n === ids.length * w.length ? '' : `${n} lượt, bỏ qua bài đã có, `}${ids.length} bài cho ${w.map(k => STUDENTS[k].name).join(' và ')}`); draw();
    };
    dlg.returnValue = ''; dlg.showModal();
  };
  main.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { filters[s.dataset.f] = s.value; draw(); });
  main.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { filters.subject = b.dataset.sub; main.querySelectorAll('[data-sub]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  allBox.onchange = () => { shown().forEach(l => (allBox.checked ? chosen.add(l.id) : chosen.delete(l.id))); draw(); };
  bulk.querySelector('.clear').onclick = () => { chosen.clear(); draw(); };
  bulk.querySelector('.main').onclick = () => give([...chosen]);
  draw();
}

/* ---------- voices: one setting per student ---------- */
let voiceKid = null;
const SAMPLES = { // text to test a voice with, and its picture
  'vi-VN': [['bà', 'grandma'], ['đò', 'boat'], ['nhỏ', 'smallfish'], ['nghỉ', 'moon'], ['quả bưởi', 'pomelo'], ['con chuồn chuồn', 'dragonfly'], ['Bà và bé đi đò.', 'ferry'], ['Mưa rơi trên mái nhà, cả nhà ngồi bên bếp lửa.', 'raincloud']],
  'en-US': [['cow', 'cow'], ['sheep', 'sheep'], ['three ducks', 'duck'], ['Hello, how are you?', 'girl'], ['The hen is in the yard.', 'hen']]
};
function voices(main) {
  voiceKid ||= state.student; const k = voiceKid, me = STUDENTS[k], v = (state.voices[k] ||= { rate: .9 }); Speech.use(k);
  const block = (lang, title) => {
    const all = Speech.list(lang);
    return `<section class="p-card"><h2>${title}</h2>${all.length ? `<label class="field">Giọng đọc<select data-v="${lang}">${all.map(x => `<option ${v[lang] === x.name ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>`
      : `<p class="warn">${Art.icon('mute')}<span>Trình duyệt này không báo có giọng ${lang === 'vi-VN' ? 'tiếng Việt' : 'tiếng Anh'}. ${/Android/i.test(navigator.userAgent) ? 'Trên Android điều này vẫn có thể bình thường, bạn cứ bấm nghe thử.' : /iPad|iPhone/i.test(navigator.userAgent) ? 'Trên iPad, iPhone: vào Cài đặt, Trợ năng, Nội dung được đọc để tải thêm giọng.' : 'Trên Windows, hãy mở trang này bằng Microsoft Edge khi có mạng.'}</span></p>`}
      <h3>Nghe thử</h3><div class="samples">${SAMPLES[lang].map(([t, pic]) => `<button class="sample" type="button" data-t="${lang}"><i aria-hidden="true">${Art.pic(pic)}</i><span lang="${lang.slice(0, 2)}">${t}</span>${Art.icon('sound')}</button>`).join('')}</div></section>`;
  };
  main.innerHTML = `<div class="head"><h1>Cài đặt giọng đọc</h1>${kidPicker(k)}</div><p class="lead">Chọn giọng và tốc độ riêng cho ${me.name}. Mỗi thiết bị có giọng khác nhau, nên bạn hãy nghe thử trên đúng máy con sẽ học.</p>
    <section class="p-card"><h2>Tốc độ đọc</h2><div class="speeds" role="group" aria-label="Tốc độ đọc">${[[.7, 'Chậm', 'Bé mới tập đọc', 'turtle'], [.9, 'Vừa', 'Phù hợp với đa số bé', 'duck'], [1.1, 'Nhanh', 'Bé đã đọc trôi chảy', 'rabbit']].map(([r, t, note, pic]) => `<button type="button" data-r="${r}" aria-pressed="${v.rate === r}"><i aria-hidden="true">${Art.pic(pic)}</i><b>${t}</b><small>${note}</small></button>`).join('')}</div></section>
    <div class="cols even">${block('vi-VN', 'Tiếng Việt')}${block('en-US', 'Tiếng Anh')}</div>`;
  const on = (q, f) => main.querySelectorAll(q).forEach(f);
  on('[data-k]', b => { b.onclick = () => { voiceKid = b.dataset.k; Speech.stop(); voices(main); }; });
  on('[data-r]', b => { b.onclick = () => { v.rate = Number(b.dataset.r); Store.save(); voices(main); Speech.say(SAMPLES['vi-VN'][6][0]); }; });
  on('[data-v]', s => { s.onchange = () => { v[s.dataset.v] = s.value; Store.save(); Speech.say(SAMPLES[s.dataset.v].find(([t]) => /[.?]$/.test(t))[0], { lang: s.dataset.v }); }; });
  on('[data-t]', b => { b.onclick = () => Speech.say(b.textContent, { lang: b.dataset.t }); });
}
document.addEventListener('voices', () => { const m = document.querySelector('.par main'); if (m && location.hash === '#/parent/settings') voices(m); });
