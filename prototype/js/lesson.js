/* A lesson is a road of stops. Learning stops alternate with practice stops, so the child never studies long without trying. */
function openLesson(app, id, preview) {
  const lesson = lessonById(id), sub = SUBJECTS[lesson.subject], t = UI[sub.lang], stops = CONTENT[id], who = state.student, route = location.hash;
  const prog = preview ? { stop: 0, answers: [] } : ((state.progress[who] ||= {})[id] ||= { stop: 0, done: false });
  prog.answers ||= []; prog.tries ||= {}; const began = Date.now(), keep = () => { if (!preview) Store.save(); };
  document.documentElement.lang = sub.lang;
  const exit = () => { Speech.stop(); location.hash = preview ? '#/parent/library' : '#/student'; };
  const speak = s => Speech.say(s, { lang: sub.speech });
  const shell = (cls, inner) => { app.innerHTML = `<div class="kid tone-${sub.tone} ${cls}">${preview ? '<p class="preview-bar" lang="vi">Đang xem trước. Kết quả không được lưu.</p>' : ''}${inner}</div>`; };
  const muteBtn = () => `<button class="round mute" type="button" aria-label="${state.muted ? t.soundOn : t.soundOff}">${Art.icon(state.muted ? 'mute' : 'sound')}</button>`;
  const wireMute = () => { const b = app.querySelector('.mute'); b.onclick = () => { state.muted = !state.muted; Speech.stop(); Store.save(); b.innerHTML = Art.icon(state.muted ? 'mute' : 'sound'); b.setAttribute('aria-label', state.muted ? t.soundOn : t.soundOff); }; };

  /* ----- the road ----- */
  function map(from) {
    const here = Math.min(prog.stop, stops.length - 1), all = prog.done, cols = window.innerWidth >= 760 ? 4 : 2, rowH = cols === 4 ? 256 : 204, rows = Math.ceil(stops.length / cols), H = rows * rowH + 10;
    const pts = stops.map((_, i) => { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols; return { x: (c + .5) / cols * 100, y: r * rowH + 84 + (cols === 4 && c % 2 ? 34 : 0) }; });
    shell('trip', `${Art.sky()}<header class="topbar"><button class="round exit" type="button" aria-label="${t.home}">${Art.icon('back')}</button><h1 tabindex="-1">${esc(lesson.title)}</h1>${muteBtn()}</header>
      <main><div class="guide">${Art.mascot(108)}<p class="bubble"></p><span class="trip-cover" aria-hidden="true">${Art.cover(id)}</span></div></main>
      <section class="ground">${Art.hills()}<div class="map" style="height:${H}px">${road(pts, H, all ? stops.length - 1 : here)}
        ${stops.map((s, i) => { const st = all || i < here ? 'done' : i === here ? 'here' : 'later'; return `<button class="stop ${s.kind} ${st}" type="button" data-i="${i}" style="left:${pts[i].x}%;top:${pts[i].y}px" aria-label="${esc(t.stopName(i + 1, t.kinds[s.kind], s.title, st === 'done'))}"><span class="shape">${Art.stopShape(s.kind)}<span class="pic">${Art.pic(s.icon)}</span></span>${st === 'done' ? `<i class="tick">${Art.clover(38)}</i>` : ''}<span class="name"><small>${t.kinds[s.kind]}</small>${esc(s.title)}</span></button>`; }).join('')}
        ${all ? '' : `<div class="walker" style="left:${pts[from ?? here].x}%;top:${pts[from ?? here].y}px">${Art.mascot(74)}</div>`}</div>
        <button class="toy sun big cta" type="button">${all ? t.restart : here ? t.goOn : t.begin} ${Art.icon('next')}</button></section>`);
    const s = stops[here], line = t.line(all ? 'all' : !here ? 'first' : s.kind, s.title, stops.length);
    app.querySelector('.bubble').textContent = line; speak(line); wireMute();
    const w = app.querySelector('.walker'); if (w && from != null) requestAnimationFrame(() => setTimeout(() => { w.classList.add('walking'); w.style.left = `${pts[here].x}%`; w.style.top = `${pts[here].y}px`; setTimeout(() => w.classList.remove('walking'), 1200); }, 250));
    app.querySelector('.exit').onclick = exit;
    app.querySelector('.cta').onclick = () => { if (all) { Object.assign(prog, { done: false, stop: 0, answers: [], tries: {} }); map(); } else play(here); };
    app.querySelectorAll('.stop').forEach(b => b.onclick = () => { const i = Number(b.dataset.i); if (preview || all || i <= here) play(i); else { app.querySelector('.bubble').textContent = t.later; speak(t.later); } });
    app.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
    window.onresize = () => { if (location.hash === route && app.querySelector('.trip') && (window.innerWidth >= 760 ? 4 : 2) !== cols) map(); };
  }

  /* ----- one stop ----- */
  function play(k) {
    const stop = stops[k], again = prog.done || k < prog.stop; let i = 0;
    const draw = () => {
      const st = stop.steps[i], last = i === stop.steps.length - 1;
      shell(`player k-${stop.kind}`, `<header class="topbar"><button class="round exit" type="button" aria-label="${t.toMap}">${Art.icon('close')}</button>
        <div class="trail" role="img" aria-label="${esc(t.stopOf(k + 1, stops.length, stop.title))}">${stops.map((s, n) => `<i class="${n < k ? 'done' : n === k ? 'cur' : ''}">${n === k ? Art.pic(s.icon) : Art.clover(26, n < k ? 4 : 0)}</i>`).join('')}</div>${muteBtn()}</header>
        <main class="task"><div class="ask">${listenBtn(t.hearAsk)}<h1 tabindex="-1">${esc(st.ask)}</h1></div><div class="host act-${st.act}"></div></main>
        <footer class="pfoot">${Art.mascot(86)}<div class="feedback" aria-live="polite"></div><button class="toy grass go" type="button" disabled>${stop.kind === 'finish' ? t.finish : last ? t.goOn : t.nextQ} ${Art.icon('next')}</button></footer>`);
      const fb = app.querySelector('.feedback'), go = app.querySelector('.go'), cheerer = app.querySelector('.pfoot .mascot');
      const react = cls => { cheerer.classList.remove('yay', 'hmm'); void cheerer.getBoundingClientRect(); cheerer.classList.add(cls); };
      const say = (cls, text, quote) => { fb.className = `feedback show ${cls}`; fb.innerHTML = `<p>${esc(text)}</p>${quote ? `<blockquote>${esc(quote)}</blockquote>` : ''}`; };
      const aloud = s => (sub.lang === 'vi' ? s.replace(/\+/g, 'cộng').replace(/=/g, 'bằng') : s);
      const after = s => Speech.say(aloud(s), { lang: sub.speech, after: true });
      const api = {
        /* name: read the thing just tapped; praise and hints wait for it, so the last thing is never cut off */
        t, lang: sub.speech, speak, name: s => Speech.say(s, { lang: sub.speech, tapped: true }),
        /* open: the child may go on, nothing has to be finished first. ready: done, the button also beats */
        open() { go.disabled = false; }, ready() { go.disabled = false; go.classList.add('ready'); }, clear() { fb.className = 'feedback'; fb.innerHTML = ''; }, note(s) { say('hint', s); speak(s); },
        praise(s, said = s) { say('good', s); react('yay'); return said ? after(said) : null; }, hint(s, q) { say('hint', s, q); react('hmm'); after(q ? `${s} ${q}` : s); },
        /* q: which question of this step. Leaving and coming back never counts a question twice, and earlier misses are remembered */
        miss(q = 0) { const key = `${k}.${i}.${q}`; if (again || prog.answers.some(a => a.key === key)) return; prog.tries[key] = (prog.tries[key] || 0) + 1; keep(); },
        result(a, q = 0) { const key = `${k}.${i}.${q}`, n = prog.tries[key] || 0; if (again || prog.answers.some(x => x.key === key)) return; prog.answers.push({ ...a, key, first: !n, retries: n }); keep(); },
        answers: () => prog.answers, cover: () => Art.cover(id), task(s) { line = `${st.ask} ${s}`; }, // what the big listen button reads, for steps whose task changes
        finish() {
          if (preview) return null;
          if (again) return { fresh: false, cup: null };
          const before = album(who), answers = prog.answers;
          const score = src => { const a = answers.filter(x => src.includes(x.source)); return [a.filter(x => x.first).length, a.length]; };
          state.finished[who].unshift({ lesson: id, when: 'Vừa xong', minutes: Math.max(1, Math.round((Date.now() - began) / 60000)), practice: score(['practice', 'comprehension']), retries: answers.reduce((n, a) => n + a.retries, 0), game: score(['game']), answers: answers.filter(a => a.source !== 'game').map(a => [a.skill, a.first]) });
          Object.assign(prog, { done: true, stop: stops.length, stars: 3 }); Store.save();
          const now = album(who);
          return { fresh: now.count > before.count, cup: now.cups > before.cups ? now.pages[before.cups] : null, next: now.next };
        }
      };
      let line = st.ask;
      app.querySelector('.exit').onclick = () => { Speech.stop(); map(); };
      app.querySelector('.ask .listen').onclick = () => speak(line); wireMute();
      go.onclick = () => {
        Speech.stop();
        if (!last) { i++; draw(); return; }
        if (stop.kind === 'finish') { exit(); return; }
        if (again && !preview) { map(); return; }
        prog.stop = Math.max(prog.stop, k + 1); if (!preview) Store.save(); map(k);
      };
      const more = Activity[st.act](app.querySelector('.host'), api, st.data) || st.data.sound; if (more) line += ` ${more}`;
      speak(line);
      app.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0);
    };
    draw();
  }
  map();
}
