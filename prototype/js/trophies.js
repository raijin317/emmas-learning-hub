/* Trophies: one reward ladder built only from finished lessons.
   Finish a lesson -> 3 stars and that lesson's badge. A full page of badges -> a trophy. Replays and previews add nothing. */
const TROPHY_PAGES = [ // Vietnamese name, English name, picture, colour
  ['Vườn nhà bà', "Grandma's garden", 'mango', 'grass'], ['Ao cá nhà em', 'Fish pond', 'fish', 'sky'], ['Đồng lúa', 'Rice field', 'rice', 'sun'], ['Đêm Trung thu', 'Lantern night', 'lanternstar', 'orange'], ['Đường đến trường', 'Way to school', 'backpack', 'berry'],
  ['Biển xanh', 'Blue sea', 'shell', 'sky'], ['Rừng xanh', 'Green forest', 'elephant', 'grass'], ['Bản làng trên núi', 'Mountain village', 'mountain', 'grape'], ['Ngày Tết', 'Tet holiday', 'peach', 'berry'], ['Trời sao', 'Starry sky', 'star', 'grape']
];
const pageSize = i => [3, 4][i] || 5; // the first trophies come early, then every page holds 5 badges
const METALS = { bronze: ['#F7B98C', '#C9753F', 'Cúp đồng', 'Bronze trophy'], silver: ['#E9F0F7', '#94A8BD', 'Cúp bạc', 'Silver trophy'], gold: ['#FFDD6E', '#DE9A1B', 'Cúp vàng', 'Gold trophy'] };
const metalOf = i => (i < 3 ? 'bronze' : i < 7 ? 'silver' : 'gold');
const pageName = (p, lang = 'vi') => (lang.startsWith('en') ? p.nameEn : p.name);

/* Lessons this child has finished, oldest first. `stars` stays after a lesson is replayed, so a badge is never lost. */
function earnedLessons(k) {
  const prog = state.progress[k] || {}, logs = [...STUDENTS[k].recent].reverse().concat([...state.finished[k]].reverse()).map(r => r.lesson);
  return [...new Set([...logs, ...Object.keys(prog)])].filter(id => prog[id] && prog[id].stars > 0);
}
function badgeOf(id) {
  const l = lessonById(id), end = (CONTENT[id] || []).find(s => s.kind === 'finish');
  return { id, name: end ? end.steps[0].data.badge : l.title, speech: SUBJECTS[l.subject].speech };
}
const medal = id => `<span class="medal" aria-hidden="true">${Art.cover(id)}</span>`;
/* There is always one unfinished page at the end, so a child always has a next trophy to walk towards. */
function album(k) {
  const all = earnedLessons(k), pages = []; let at = 0;
  for (let i = 0; i < TROPHY_PAGES.length || pages[i - 1].done; i++) {
    const [name, nameEn, icon, tone] = TROPHY_PAGES[i % TROPHY_PAGES.length], round = Math.floor(i / TROPHY_PAGES.length), size = pageSize(i), got = all.slice(at, at + size), more = round ? ` ${round + 1}` : '';
    at += size; pages.push({ i, name: name + more, nameEn: nameEn + more, icon, tone, size, got, done: got.length === size, upTo: at });
  }
  const cups = pages.filter(p => p.done).length;
  return { count: all.length, cups, pages, next: pages[cups] };
}

function cupArt(p, size = 96) {
  const [fill, dark] = METALS[metalOf(p.i)], { P, LN, R, C, T, at } = Pen, [w, h, draw] = Art.book[p.icon], s = Math.min(40 / w, 40 / h);
  const handles = 'M30 27C2 21 4 63 38 63M90 27c28-6 26 36-8 36';
  return `<svg class="cup" viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}" aria-hidden="true">${LN(handles, dark, 11)}${LN(handles, fill, 5.5)}
    ${P('M52 76h16l5 18H47z', dark, dark)}${P('M25 17h70c2 36-10 64-35 64S23 53 25 17z', fill, dark)}${R(19, 9, 82, 13, 6.5, fill, dark)}${C(60, 47, 24, '#fff')}${at(draw(), 60 - w * s / 2, 47 - h * s / 2, s)}${LN('M32 30q0 16 5 26', '#fff', 5)}
    ${R(36, 92, 48, 12, 5, fill, dark)}${R(26, 104, 68, 22, 8, '#D9A06A', '#9C6A3C')}${T(60, 120.5, 15, p.i + 1, '#4A2C14')}</svg>`;
}

/* ---------- the moment a trophy is won ---------- */
let audio = null;
function fanfare() {
  if (state.muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    [[523, 0, .16], [659, .14, .16], [784, .28, .16], [1047, .42, .6], [784, .42, .6]].forEach(([f, at, len]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
    });
  } catch (e) { /* no sound device: the picture and the voice still tell the story */ }
}
function cupParty(p, replay, speech = 'vi-VN') {
  const en = speech.startsWith('en'), t = UI[en ? 'en' : 'vi'], d = document.createElement('dialog'), line = t.cupSay(pageName(p, speech), p.upTo, replay);
  d.className = 'cup-party'; d.setAttribute('aria-labelledby', 'cup-title');
  d.innerHTML = `<div class="shine" aria-hidden="true"><div class="rays"></div>${confetti(18)}</div>
    <h2 id="cup-title">${replay ? t.cupMine : t.cupNew}</h2><div class="drop">${cupArt(p, 200)}</div><p class="cup-name">${METALS[metalOf(p.i)][en ? 3 : 2]} "${esc(pageName(p, speech))}"</p><p>${t.lessonsDone(p.upTo)}</p>
    <div class="won-row" aria-hidden="true">${p.got.map(medal).join('')}</div><button class="toy grass big" type="button">${t.great}</button>`;
  document.body.append(d);
  d.querySelector('button').onclick = () => d.close();
  d.onclose = () => { clearTimeout(talk); Speech.stop(); d.remove(); };
  window.addEventListener('hashchange', () => d.open && d.close(), { once: true });
  d.showModal(); fanfare();
  const talk = setTimeout(() => Speech.say(line, { lang: speech }), state.muted ? 0 : 950);
}

/* ---------- the trophy cabinet ---------- */
let cupPage = null;
function trophyRoom(app, keep) {
  const who = state.student, me = STUDENTS[who], a = album(who), stars = Object.values(state.progress[who] || {}).reduce((n, p) => n + (p.stars || 0), 0);
  if (!keep) cupPage = a.next.i;
  const p = a.pages[cupPage] || a.next, left = a.next.size - a.next.got.length;
  const line = a.cups || a.next.got.length ? `Học xong ${left} bài nữa là con được cúp ${a.next.name}!` : `Con học xong ${a.next.size} bài là được chiếc cúp đầu tiên!`;
  const rows = Array.from({ length: Math.ceil(a.pages.length / 5) }, (_, r) => a.pages.slice(r * 5, r * 5 + 5));
  app.innerHTML = `<div class="kid cup-room tone-grape">${Art.sky()}<header class="topbar"><a class="round" href="#/student" aria-label="Về con đường bài học">${Art.icon('back')}</a><h1 tabindex="-1">Tủ cúp của ${me.name}</h1><span class="stars" aria-label="${stars} sao">${purse(stars)}</span></header>
    <main><div class="guide">${Art.mascot(116)}<p class="bubble">${esc(line)}</p>${listenBtn()}</div></main><section class="ground">${Art.hills()}<div class="cup-wrap">
      <section class="cabinet" aria-label="Tủ cúp: ${a.cups} cúp">${rows.map(r => `<div class="shelf">${r.map(x => `<button type="button" data-c="${x.i}" class="${x.done ? 'won' : 'ahead'}" aria-pressed="${x.i === p.i}" aria-label="Cúp ${x.i + 1}, ${esc(x.name)}: ${x.done ? 'đã nhận' : `${x.got.length} trên ${x.size} huy hiệu`}">${cupArt(x, 92)}</button>`).join('')}</div>`).join('')}</section>
      <section class="page ${p.tone}" aria-label="${esc(p.name)}"><header><button class="round" type="button" data-go="-1" aria-label="Trang trước" ${p.i ? '' : 'disabled'}>${Art.icon('back')}</button><span class="page-pic" aria-hidden="true">${Art.pic(p.icon)}</span><h2>${esc(p.name)}</h2><b class="tally">${p.got.length}/${p.size}</b><button class="round" type="button" data-go="1" aria-label="Trang sau" ${p.i < a.pages.length - 1 ? '' : 'disabled'}>${Art.icon('next')}</button></header>
        <ul class="badge-grid">${Array.from({ length: p.size }, (_, i) => { const b = p.got[i] && badgeOf(p.got[i]); return b ? `<li><button type="button" data-b="${i}">${medal(b.id)}<em lang="${b.speech.slice(0, 2)}">${esc(b.name)}</em></button></li>` : `<li class="open"><span aria-hidden="true">${Art.clover(70, 0)}</span><em>Học xong 1 bài</em></li>`; }).join('')}</ul>
        <div class="goal-cup ${p.done ? 'won' : 'ahead'}">${cupArt(p, 118)}<div><p>${p.done ? `Con đã nhận ${METALS[metalOf(p.i)][2].toLowerCase()} này!` : p.i === a.next.i ? `Còn ${left} huy hiệu nữa là đầy trang.` : 'Cúp này ở phía trước, mình đi từng chặng nhé.'}</p>${p.done ? '<button class="toy sun" type="button" data-again>Mở lại lúc nhận cúp</button>' : '<a class="toy grass" href="#/student">Đi học tiếp</a>'}</div></div></section></div></section></div>`;
  const on = (q, f) => app.querySelectorAll(q).forEach(b => { b.onclick = () => f(b); });
  const show = (i, focus) => { cupPage = i; trophyRoom(app, true); Speech.say(a.pages[i].name); (app.querySelector(focus) || app.querySelector(`[data-c="${i}"]`)).focus({ preventScroll: true }); };
  on('[data-c]', b => show(Number(b.dataset.c), `[data-c="${b.dataset.c}"]`));
  on('[data-go]', b => show(p.i + Number(b.dataset.go), `[data-go="${b.dataset.go}"]:not(:disabled)`));
  on('[data-b]', b => { const x = badgeOf(p.got[b.dataset.b]); Speech.say(x.name, { lang: x.speech }); });
  on('[data-again]', () => cupParty(p, true));
  on('.guide .listen', () => Speech.say(line));
  if (!keep) { app.querySelector('h1').focus({ preventScroll: true }); Speech.say(line); }
}
