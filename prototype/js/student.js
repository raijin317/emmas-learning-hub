/* Student home: subject tabs -> program -> a winding road of lesson islands. Labels follow the language of the open subject. */
let homeSubject = null, homeProgram = {};
const ISLES = ['sky', 'orange', 'grape', 'grass', 'berry', 'sun'];
/* a four-leaf clover fills up, one leaf for every quarter of the lesson */
const leavesOf = (n, total) => (n >= total ? 4 : Math.min(3, Math.ceil(n / total * 4)));
const purse = (stars, cups) => `<span>${Art.pic('star')}${stars}</span>${cups == null ? '' : `<span>${Art.pic('cup')}${cups}</span>`}`;

/* a decoration that would sit under an island or its name is left out */
function tidyDecor(app) {
  const isles = [...app.querySelectorAll('.land, .isle .name')].map(e => e.getBoundingClientRect());
  app.querySelectorAll('.decor').forEach(d => { const a = d.getBoundingClientRect(); if (isles.some(b => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top)) d.hidden = true; });
}

function studentHome(app) {
  const who = state.student, me = STUDENTS[who], prog = state.progress[who] || {};
  const mine = LESSONS.filter(l => (state.assigned[l.id] || []).includes(who)), subs = Object.keys(SUBJECTS).filter(s => mine.some(l => l.subject === s));
  if (!subs.length) { app.innerHTML = `<div class="kid gate tone-sky">${Art.sky()}${Art.meadow()}<main>${Art.mascot(170)}<p class="bubble">${UI.vi.empty}</p><a class="toy sun" href="#/">Thoát</a></main></div>`; return; }
  if (!subs.includes(homeSubject)) homeSubject = subs[0];
  const sub = SUBJECTS[homeSubject], lang = sub.lang, t = UI[lang], inSub = mine.filter(l => l.subject === homeSubject), progs = Object.keys(PROGRAMS).filter(p => inSub.some(l => l.program === p));
  const isDone = l => !!(prog[l.id] && prog[l.id].done);
  const active = progs.includes(homeProgram[homeSubject]) ? homeProgram[homeSubject] : (progs.find(p => inSub.some(l => l.program === p && !isDone(l))) || progs[0]);
  const list = inSub.filter(l => l.program === active).sort((a, b) => isDone(b) - isDone(a)), nextI = list.findIndex(l => !isDone(l)), stars = Object.values(prog).reduce((n, p) => n + (p.stars || 0), 0), cups = album(who).cups;
  const wide = window.innerWidth >= 760, ROW = 272, X = wide ? [50, 74, 50, 26] : [36, 64], H = list.length * ROW + 40, pts = list.map((_, k) => ({ x: X[k % X.length], y: k * ROW + 104 }));
  const line = nextI < 0 ? t.allDone : t.go(list[nextI].title);
  document.documentElement.lang = lang;
  app.innerHTML = `<div class="kid home tone-${sub.tone}">${Art.sky()}
    <header class="topbar"><span class="avatar" aria-hidden="true">${Art.pic(me.avatar)}</span><h1>${t.hello} ${me.name}!</h1><a class="stars" href="#/student/trophies" aria-label="${t.cups(stars, cups)}">${purse(stars, cups)}</a><button class="round mute" type="button" aria-label="${state.muted ? t.soundOn : t.soundOff}">${Art.icon(state.muted ? 'mute' : 'sound')}</button><button class="toy white small out" type="button">${t.logout}</button></header>
    <main><nav class="tabs" aria-label="${t.subjects}">${subs.map(s => `<button type="button" class="toy ${SUBJECTS[s].tone}" data-s="${s}" ${s === homeSubject ? 'aria-current="page"' : ''}><i aria-hidden="true">${Art.pic(SUBJECTS[s].icon)}</i><span>${SUBJECTS[s].names[lang]}</span></button>`).join('')}</nav>
      <div class="guide">${Art.mascot(124)}<p class="bubble">${esc(line)}</p></div>
      ${progs.length > 1 ? `<div class="levels" role="group" aria-label="${t.programs}">${progs.map(p => `<button type="button" class="chip" data-p="${p}" aria-pressed="${p === active}">${PROGRAMS[p][lang]}</button>`).join('')}</div>` : `<p class="levels"><span class="chip flat">${PROGRAMS[active][lang]}</span></p>`}</main>
    <section class="ground">${Art.hills()}<span class="flyer" aria-hidden="true">${Art.pic('butterfly')}</span><div class="map world" style="height:${H}px">${road(pts, H, nextI < 0 ? list.length - 1 : nextI)}
      ${list.map((l, k) => { const n = isDone(l) ? stopCount(l.id) : (prog[l.id] ? prog[l.id].stop : 0), total = stopCount(l.id), left = pts[k].x >= 50, near = wide ? (pts[k].x === 50 ? 9 : 22) : 1, d = sub.decor;
        return `<span class="decor" aria-hidden="true" style="top:${pts[k].y - 60}px;${left ? 'left' : 'right'}:${near}%">${Art.pic(d[k * 2 % d.length])}</span><span class="decor s" aria-hidden="true" style="top:${pts[k].y + 84}px;${left ? 'right' : 'left'}:${pts[k].x === 50 ? 13 : 3}%">${Art.pic(d[(k * 2 + 1) % d.length])}</span><span class="decor xs" aria-hidden="true" style="top:${pts[k].y + 120}px;${left ? 'left' : 'right'}:${wide ? 6 : 3}%">${Art.pic(k % 2 ? 'daisy' : 'cloverpatch')}</span>
        <div class="isle ${k === nextI ? 'here' : ''}" style="left:${pts[k].x}%;top:${pts[k].y}px"><button type="button" class="land ${ISLES[k % 6]}" data-open="${l.id}" aria-label="${esc(l.title)}, ${t.status(n, total)}"><span class="disc">${Art.cover(l.id)}</span><b class="num">${k + 1}</b><i class="leafs" aria-hidden="true">${Art.clover(50, leavesOf(n, total))}</i></button>
        <span class="name">${esc(l.title)}<button class="mini" type="button" data-say="${esc(l.title)}" aria-label="${t.listen}: ${esc(l.title)}">${Art.icon('sound')}</button></span>${k === nextI ? `<em class="start">${t.here}</em>` : ''}</div>`; }).join('')}</div></section></div>`;
  tidyDecor(app);
  const on = (q, f) => app.querySelectorAll(q).forEach(b => { b.onclick = () => f(b); });
  on('[data-s]', b => { homeSubject = b.dataset.s; studentHome(app); app.querySelector('[aria-current]').focus({ preventScroll: true }); Speech.say(SUBJECTS[homeSubject].names[SUBJECTS[homeSubject].lang], { lang: SUBJECTS[homeSubject].speech }); });
  on('[data-p]', b => { homeProgram[homeSubject] = b.dataset.p; studentHome(app); });
  on('[data-say]', b => Speech.say(b.dataset.say, { lang: sub.speech }));
  on('.mute', () => { state.muted = !state.muted; Store.save(); Speech.stop(); studentHome(app); });
  on('.out', () => { location.hash = '#/'; });
  on('[data-open]', b => { const l = lessonById(b.dataset.open); if (!l.built) { toast(t.notBuilt); Speech.say(t.notBuilt, { lang: sub.speech }); } else location.hash = `#/lesson/${l.id}`; });
  window.onresize = () => { if (location.hash.startsWith('#/student') && window.innerWidth >= 760 !== wide) studentHome(app); };
}
