/* Reusable activities. A lesson only declares data; nothing here knows about a specific lesson.
   Words come from api.t, so the same activity works in every language. */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const listenBtn = (label = 'Nghe') => `<button class="round listen" type="button" aria-label="${esc(label)}">${Art.icon('sound')}</button>`;
/* 'fish' or 'fishpink small': a picture name, then an optional class */
const pics = list => `<span class="pics" aria-hidden="true">${list.map(p => Art.pic(...p.split(' '))).join('')}</span>`;
const hello = (root, name) => { const g = root.querySelector(`[data-who="${name}"]`); if (!g) return; g.classList.remove('hello'); void g.getBoundingClientRect(); g.classList.add('hello'); };
const confetti = n => `<div class="confetti" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37) % 24 + (i % 2) * 74}%;animation-delay:${(i % 8) * .32}s">${i % 3 === 1 ? Art.pic('star') : i % 3 === 2 ? Art.pic('flower') : Art.clover(38)}</i>`).join('')}</div>`;

const Activity = {
  /* ----- learn ----- */
  countTap(host, api, d) { // pick oranges from the tree, one count per orange
    const names = ['Một', 'Hai', 'Ba', 'Bốn', 'Năm', 'Sáu'], spots = [[35, 36], [48, 15], [59, 42], [73, 26], [47, 46], [62, 14]];
    const ui = el(`<div class="stage orchard">${Art.scene('market')}${spots.slice(0, d.count).map(([x, y], i) => `<button class="fruit" type="button" style="left:${x}%;top:${y}%" aria-label="Quả cam ${i + 1}">${Art.pic('orange')}</button>`).join('')}<div class="big-basket" aria-hidden="true">${Art.svg(200, 92, Art.wicker())}<b></b></div></div>`);
    host.append(ui); let n = 0;
    ui.querySelectorAll('.fruit').forEach(b => b.onclick = () => {
      if (b.classList.contains('on')) return;
      b.classList.add('on'); b.disabled = true; b.style.left = `${50 + (n - (d.count - 1) / 2) * 6}%`; b.style.top = '71%';
      ui.querySelector('.big-basket b').textContent = ++n; ui.querySelector('.big-basket').classList.remove('bump'); void ui.offsetWidth; ui.querySelector('.big-basket').classList.add('bump');
      api.name(names[n - 1]); if (n === d.count) { api.praise(d.praise); api.ready(); }
    });
  },
  merge(host, api, d) {
    const pile = (n, who, c) => `<div class="pile ${c}">${Art.basketOf(n)}<strong>${n}</strong></div>`;
    const ui = el(`<div class="stage yard"><span class="buddy l">${Art.pic('grandma')}</span><div class="merge">${pile(d.a, 'grandma', 'l')}<span class="op">+</span>${pile(d.b, 'kid', 'r')}</div><span class="buddy r">${Art.pic('kid')}</span></div>`);
    const btn = el('<button class="toy sun" type="button">Gộp hai rổ lại</button>');
    host.append(ui, btn);
    btn.onclick = () => {
      ui.querySelector('.merge').classList.add('joined'); btn.replaceWith(el(`<p class="equation">${d.a} + ${d.b} = <b>${d.a + d.b}</b></p>`)); api.praise(d.praise); api.ready();
      setTimeout(() => { ui.querySelector('.merge').innerHTML = `<div class="pile sum">${Art.basketOf(d.a + d.b)}<strong>${d.a + d.b}</strong></div>`; ui.querySelectorAll('.buddy').forEach(b => b.classList.add('yay')); }, 520);
    };
  },
  hop(host, api, d) { // count on along the lily pads
    const names = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín', 'mười'];
    let at = d.from; const end = d.from + d.by;
    const ui = el(`<div class="line-wrap"><div class="stage pond"><span class="pond-duck" aria-hidden="true">${Art.pic('duck')}</span><span class="pond-lotus" aria-hidden="true">${Art.pic('lotus')}</span><div class="line">${names.map((_, n) => `<span class="pad ${n === d.from ? 'start-pad' : ''}">${n}</span>`).join('')}<i class="frog" aria-hidden="true">${Art.pic('frog')}</i></div></div><p class="equation"><span>${d.from} + ${d.by} = </span><b>?</b></p><button class="toy grass" type="button">Nhảy 1 bước</button></div>`);
    host.append(ui);
    const frog = ui.querySelector('.frog'), put = () => { frog.style.left = `${(at + .5) / 11 * 100}%`; };
    put();
    ui.querySelector('.toy').onclick = e => {
      if (at >= end) return;
      at++; put(); frog.classList.remove('jump'); void frog.offsetWidth; frog.classList.add('jump'); ui.querySelectorAll('.pad')[at].classList.add('on');
      api.name(names[at]); if (at === end) { e.currentTarget.disabled = true; ui.querySelector('.equation b').textContent = end; api.praise(d.praise); api.ready(); }
    };
  },
  scene(host, api, d) { // find things in a picture; the found one jumps
    const ui = el(`<div class="stage find">${Art.scene(d.scene)}${d.spots.map(([w, x, y]) => `<button class="spot" type="button" data-w="${w}" style="left:${x}%;top:${y}%" aria-label="${api.t.find}"><span>${w}</span></button>`).join('')}</div>`);
    const left = el(`<p class="count">${api.t.spots(d.spots.length)}</p>`); host.append(ui, left);
    let n = d.spots.length;
    ui.querySelectorAll('.spot').forEach(b => b.onclick = () => {
      const w = b.dataset.w; hello(ui, w); api.name(w);
      if (!b.classList.contains('on')) { b.classList.add('on'); b.setAttribute('aria-label', w); left.textContent = api.t.spots(--n); if (!n) { api.praise(d.praise); api.ready(); } }
    });
  },
  words(host, api, d) { // whole-word reading cards
    let i = 0; const seen = new Set();
    const ui = el(`<div class="cards"><div class="card"></div><div class="thumbs">${d.words.map(([w, pic], k) => `<button class="thumb" type="button" data-k="${k}">${Art.pic(pic)}<span>${w}</span></button>`).join('')}</div></div>`);
    host.append(ui);
    const show = (k, quiet) => {
      i = k; seen.add(k); const [w, pic, note] = d.words[k];
      ui.querySelector('.card').innerHTML = `<button class="round step prev" type="button" aria-label="${api.t.prevWord}" ${k ? '' : 'disabled'}>${Art.icon('back')}</button><button class="face" type="button" aria-label="${esc(api.t.hearWord(w))}"><span class="blob">${Art.pic(pic)}</span><strong>${w}</strong>${note ? `<span class="note">${note}</span>` : ''}</button><button class="round step next" type="button" aria-label="${api.t.nextWord}" ${k < d.words.length - 1 ? '' : 'disabled'}>${Art.icon('next')}</button>`;
      const face = ui.querySelector('.face');
      const speak = () => { face.classList.add('say'); api.name(w).then(() => face.classList.remove('say')); };
      face.onclick = speak; ui.querySelector('.prev').onclick = () => show(i - 1); ui.querySelector('.next').onclick = () => show(i + 1);
      ui.querySelectorAll('.thumb').forEach((c, n) => { c.setAttribute('aria-pressed', n === k); c.classList.toggle('seen', seen.has(n)); });
      if (!quiet) speak();
      if (seen.size === d.words.length) { if (!quiet) api.praise(d.praise, ''); api.ready(); }
    };
    ui.querySelectorAll('.thumb').forEach(c => c.onclick = () => show(Number(c.dataset.k)));
    show(0, true);
  },
  sentences(host, api, d) { // one sentence per card, word-by-word highlight. Listening is a help, never a condition to go on
    let i = 0; const heard = new Set();
    const draw = () => {
      const [text, art] = d.items[i], last = i === d.items.length - 1; host.innerHTML = '';
      const ui = el(`<div class="sentence-card"><div class="stage yard show-pics">${pics(art)}</div><div class="big-sentence">${readable(text, d.newWords)}</div><div class="row"><button class="toy sun play" type="button">${Art.icon('sound')} ${api.t.hearSentence}</button>${last ? '' : `<button class="toy white more" type="button">${api.t.nextSentence} ${Art.icon('next')}</button>`}</div><p class="count">${api.t.sentenceOf(i + 1, d.items.length)}</p></div>`);
      host.append(ui); wireWords(ui, api, d.newWords);
      ui.querySelector('.play').onclick = async () => {
        const ok = await Speech.sequence([...ui.querySelectorAll('.syl')].map(b => ({ say: b.textContent, on: () => b.classList.add('hot'), off: () => b.classList.remove('hot') })), { gap: 30, lang: api.lang });
        if (!ok) return; ui.querySelector('.pics').classList.add('yay'); if (!(await api.speak(text))) return;
        heard.add(i); if (last) { if (heard.size === d.items.length) api.praise(d.praise); api.ready(); }
      };
      if (last) api.open(); else ui.querySelector('.more').onclick = () => { Speech.stop(); i++; draw(); };
    };
    draw();
  },
  passage(host, api, d) {
    const ui = el(`<div class="reading"><div class="stage">${Art.scene(d.scene)}</div><div class="row"><button class="toy sun all" type="button">${Art.icon('sound')} Nghe cả đoạn</button><button class="toy white self" type="button" aria-pressed="false">${Art.icon('eyeoff')} Con tự đọc</button></div>
      <div class="passage">${d.sentences.map(s => `<span class="sent">${readable(s, d.newWords)}</span>`).join('')}</div><p class="count tip"></p></div>`);
    host.append(ui); api.open(); // the child may go on without hearing the whole passage
    const sents = [...ui.querySelectorAll('.sent')], tip = ui.querySelector('.tip'), help = 'Chạm vào một từ để nghe. Từ có gạch chân là từ mới.';
    tip.textContent = help; wireWords(ui, api, d.newWords);
    let timers = []; const stopTimers = () => { timers.forEach(clearTimeout); timers = []; };
    const clear = () => { stopTimers(); ui.querySelectorAll('.hot,.now').forEach(x => x.classList.remove('hot', 'now')); };
    ui.querySelector('.all').onclick = async () => {
      clear();
      const ok = await Speech.sequence(sents.map((s, i) => ({
        say: d.sentences[i],
        on() { s.classList.add('now'); [...s.querySelectorAll('.syl')].forEach((b, k, all) => timers.push(setTimeout(() => { all.forEach(x => x.classList.remove('hot')); b.classList.add('hot'); hello(ui, b.textContent.toLowerCase()); }, k * 330 / Speech.rate()))); },
        off() { stopTimers(); s.classList.remove('now'); s.querySelectorAll('.hot').forEach(x => x.classList.remove('hot')); }
      })), { gap: 350, lang: api.lang });
      if (ok) api.ready(); else stopTimers();
    };
    ui.querySelector('.self').onclick = e => {
      const on = ui.classList.toggle('solo'); e.currentTarget.setAttribute('aria-pressed', on); Speech.stop(); clear(); api.clear();
      tip.textContent = on ? 'Con đọc to cho bố mẹ nghe nhé. Bấm lại "Con tự đọc" khi cần trợ giúp.' : help; if (on) api.ready();
    };
  },

  /* ----- practice ----- */
  choose(host, api, d) {
    let tries = 0;
    if (d.baskets) host.append(el(`<div class="stage yard ask-pic">${d.baskets.map(n => Art.basketOf(n)).join('<span class="op" aria-hidden="true">+</span>')}</div>`));
    if (d.prompt) host.append(el(`<p class="equation">${d.prompt}</p>`));
    if (d.sound) { const b = el(`<button class="toy sun hear" type="button"><span class="pics" aria-hidden="true">${Art.pic('ear')}</span>${api.t.again}</button>`); b.onclick = () => api.name(d.sound); host.append(b); }
    const box = el(`<div class="options n${d.options.length}"></div>`), tones = ['sky', 'orange', 'grape'];
    d.options.forEach((o, i) => {
      const wrap = el(`<div class="opt-wrap"><button class="opt ${tones[i % 3]}" type="button">${o.pics ? pics(o.pics) : ''}${o.text ? `<span>${esc(o.text)}</span>` : ''}</button>${o.say ? listenBtn(`${api.t.listen}: ${o.say}`) : ''}</div>`);
      const btn = wrap.querySelector('.opt');
      if (!o.text) btn.setAttribute('aria-label', o.label);
      if (o.say) wrap.querySelector('.listen').onclick = () => api.name(o.say);
      btn.onclick = () => {
        if (i === d.answer) {
          if (d.reveal) btn.prepend(el(pics([d.reveal])));
          btn.classList.add('right'); btn.append(el(`<i class="mark">${Art.clover(46)}</i>`)); box.querySelectorAll('.opt').forEach(b => { b.disabled = true; });
          api.result({ skill: d.skill, source: d.source || 'practice' }); api.praise(d.praise); api.ready();
        } else { btn.classList.add('tried'); btn.disabled = true; api.hint(d.hints[Math.min(tries, d.hints.length - 1)], d.quote); tries++; api.miss(); }
      };
      box.append(wrap);
    });
    host.append(box);
  },
  fillDrag(host, api, d) {
    let tries = 0;
    const box = el(`<div class="egg-tray" aria-hidden="true">${Array.from({ length: d.total }, (_, i) => `<span class="${i < d.have ? '' : 'empty'}">${Art.pic('orange')}</span>`).join('')}</div>`);
    const eq = el(`<p class="equation">${d.before} <span class="slot" aria-label="Ô trống"></span> ${d.after}</p>`), tray = el(`<div class="tray">${d.pieces.map(p => `<button class="piece" type="button">${p}</button>`).join('')}</div>`);
    host.append(box, eq, tray); const slot = eq.querySelector('.slot');
    const place = b => {
      if (Number(b.textContent) === d.answer) {
        slot.textContent = b.textContent; slot.classList.add('filled'); b.classList.add('gone'); tray.querySelectorAll('.piece').forEach(x => { x.disabled = true; }); box.querySelectorAll('.empty').forEach((x, i) => { x.style.animationDelay = `${i * .16}s`; x.className = 'full'; });
        api.result({ skill: d.skill, source: 'practice' }); api.praise(d.praise); api.ready();
      } else { api.hint(d.hints[Math.min(tries, d.hints.length - 1)]); tries++; api.miss(); }
    };
    tray.querySelectorAll('.piece').forEach(b => dragOrTap(b, slot, () => place(b)));
  },
  order(host, api, d) { // put words in order (also the core of the bridge-builder game)
    const answer = d.answer;
    const ui = el(`<div class="order"><div class="stage yard show-pics">${pics(d.pics)}</div><div class="slots">${answer.map(() => '<span class="gap"></span>').join('')}</div><div class="tray">${d.tiles.map(w => `<button class="word-tile" type="button">${w}</button>`).join('')}</div></div>`);
    host.append(ui); const gaps = [...ui.querySelectorAll('.gap')], tray = ui.querySelector('.tray');
    ui.querySelectorAll('.word-tile').forEach(b => b.onclick = () => {
      if (b.parentElement !== tray) { tray.append(b); return; }
      const g = gaps.find(x => !x.firstChild); if (!g) return; g.append(b); api.name(b.textContent);
      if (gaps.some(x => !x.firstChild)) return;
      const bad = gaps.filter((x, i) => x.textContent !== answer[i]);
      if (bad.length) { api.miss(); api.hint(d.hint); bad.forEach(x => tray.append(x.firstChild)); }
      else { ui.classList.add('ok'); ui.querySelector('.pics').classList.add('yay'); ui.querySelectorAll('.word-tile').forEach(x => { x.disabled = true; }); api.result({ skill: d.skill, source: 'practice' }); api.praise(d.praise); api.ready(); }
    });
  },
  pairs(host, api, d) { // matching; as "lamps" it is the lantern-pairs game
    let picked = null, left = d.pairs.length; const lamps = d.look === 'lamps';
    const item = (v, key, side) => { const isPic = side === 'b' && d.pics; return `<button class="${lamps ? 'lamp' : 'match'}" type="button" data-key="${key}" data-side="${side}" ${isPic ? `aria-label="${api.t.picture}"` : ''}>${lamps ? Art.lamp() : ''}${isPic ? pics([v]) : `<span>${v}</span>`}</button>`; };
    const ui = el(`<div class="pairs ${lamps ? 'stage lamps' : ''}">${lamps ? Art.scene('night') : ''}<div class="pair-row">${d.pairs.map((p, i) => item(p[0], i, 'a')).join('')}</div><div class="pair-row">${d.order.map(i => item(d.pairs[i][1], i, 'b')).join('')}</div></div>`);
    host.append(ui);
    ui.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (b.classList.contains('lit')) return;
      if (d.pics && b.dataset.side === 'a') api.name(b.textContent);
      if (!picked || picked.dataset.side === b.dataset.side) { picked && picked.classList.remove('sel'); picked = b; b.classList.add('sel'); return; }
      const k = (picked.dataset.side === 'a' ? picked : b).dataset.key; picked.classList.remove('sel');
      if (picked.dataset.key === b.dataset.key) {
        [picked, b].forEach(x => { x.classList.add('lit'); x.dataset.pair = Number(k) % 4; });
        api.result({ skill: d.skill, source: lamps ? 'game' : 'practice' }, k);
        const good = d.good(d.pairs[k]); if (--left) api.praise(good); else { api.praise(d.praise, `${good} ${d.praise}`); api.ready(); }
      } else { api.miss(k); api.hint(d.hint(d.pairs[k])); }
      picked = null;
    });
  },

  /* ----- game: load-the-boat. Items are baskets of oranges (they must add up to the goal) or pictures (they must be the ones asked for) ----- */
  boat(host, api, d) {
    let round = 0;
    const animals = d.look === 'animals', plainOf = r => d.title(r).replace(/<[^>]+>/g, '');
    const draw = () => {
      const r = d.rounds[round], title = d.title(r), plain = plainOf(r); host.innerHTML = ''; if (round) { api.clear(); api.task(plain); }
      const ui = el(`<div class="river ${animals ? 'animals' : ''}"><p class="goal">${listenBtn(api.t.listen)}<span>${title}</span></p><div class="stage water"><p class="count">${api.t.roundOf(round + 1, d.rounds.length)}</p><span class="bank" aria-hidden="true">${Art.pic('bamboo')}${Art.pic('house')}</span><span class="river-sun" aria-hidden="true">${Art.pic('sun')}</span>
        <div class="boat"><div class="load"></div><span class="rower" aria-hidden="true">${Art.pic(animals ? 'kidhat' : 'grandma')}</span>${Art.svg(226, 78, Art.book.boat[2](), 'hull')}</div><i class="wave" aria-hidden="true">${Art.wave()}</i></div>
        <div class="tray crates">${r.items.map(v => (animals ? `<button class="crate" type="button" data-n="${v}" aria-label="${v}">${Art.pic(v)}</button>` : `<button class="crate" type="button" data-n="${v}" aria-label="${d.item(v)}">${Art.basketOf(v)}<b>${v}</b></button>`)).join('')}</div><button class="toy grass run" type="button">${api.t.sail}</button></div>`);
      host.append(ui);
      const load = ui.querySelector('.load'), crates = ui.querySelector('.crates'), go = ui.querySelector('.run'), list = () => [...load.children].map(c => c.dataset.n), sum = () => list().reduce((n, v) => n + Number(v), 0);
      const settle = () => ui.querySelector('.boat').style.setProperty('--sink', animals ? `${load.children.length * 3}px` : `${Math.max(-8, Math.min(18, (sum() - r.goal) * 3))}px`); settle();
      ui.querySelectorAll('.crate').forEach(c => c.onclick = () => { (c.parentElement === load ? crates : load).append(c); settle(); api.clear(); });
      ui.querySelector('.listen').onclick = () => api.speak(plain); if (round) api.speak(plain);
      go.onclick = () => {
        const s = sum(), right = animals ? list().length === r.goal.length && r.goal.every(g => list().includes(g)) : s === r.goal;
        if (right) {
          go.disabled = true; ui.querySelectorAll('.crate').forEach(c => { c.disabled = true; }); ui.querySelector('.boat').classList.add('sail'); api.result({ skill: d.skill, source: 'game' }, round); const said = api.praise(d.good(r, list()));
          Promise.all([said, new Promise(ok => setTimeout(ok, 2100))]).then(() => { if (!host.isConnected) return; if (++round < d.rounds.length) draw(); else api.ready(); }); // the next round never cuts the message off
        } else { api.miss(round); api.hint(!load.children.length ? api.t.emptyBoat : animals ? `${d.hint} ${plain}` : s < r.goal ? d.less(s, r.goal - s) : d.more(s)); }
      };
    };
    draw(); return plainOf(d.rounds[0]);
  },

  /* ----- finish ----- */
  wrap(host, api, d) {
    const won = api.finish(), fixed = api.answers().filter(a => !a.first).length, t = api.t;
    const reasons = [t.walked, d.effort, fixed ? t.fixed(fixed) : t.perfect];
    host.append(el(`<div class="party">${confetti(16)}<div class="cast yay">${pics(d.cast)}</div>
      <div class="stars3">${reasons.map((r, i) => `<div style="animation-delay:${i * .25}s">${Art.pic('star')}<p>${esc(r)}</p></div>`).join('')}</div><div class="badge"><span class="medal" aria-hidden="true">${api.cover()}</span><p>${won && !won.fresh ? t.myBadge : t.newBadge}<strong>${esc(d.badge)}</strong>${won && won.fresh && !won.cup ? `<small>${esc(t.toCup(won.next.size - won.next.got.length, pageName(won.next, api.lang)))}</small>` : ''}</p></div></div>`));
    if (won && won.cup) setTimeout(() => { if (/^#\/(lesson|student)/.test(location.hash)) cupParty(won.cup, false, api.lang); api.ready(); }, 1800); else api.ready();
  }
};

/* Text split into tappable words; punctuation stays attached. */
function readable(text, news = {}) {
  return text.split(' ').map(chunk => `<span class="keep">${chunk.replace(/\p{L}+/gu, w => `<button class="syl${news[w.toLowerCase()] ? ' new' : ''}" type="button">${w}</button>`)}</span>`).join(' ');
}
function wireWords(ui, api, news = {}) {
  ui.querySelectorAll('.syl').forEach(b => b.onclick = () => {
    if (ui.classList.contains('solo')) return;
    ui.querySelectorAll('.hot').forEach(x => x.classList.remove('hot')); b.classList.add('hot');
    const w = b.textContent.toLowerCase(), note = news[w]; hello(ui, w);
    if (note) api.note(`${note}`); else api.speak(w).then(() => b.classList.remove('hot'));
  });
}
/* Pointer drag with a tap alternative (tap = place straight into the single slot). */
function dragOrTap(btn, slot, onPlace) {
  let sx, sy, moved = false, active = false;
  btn.addEventListener('pointerdown', e => { if (btn.disabled) return; active = true; moved = false; sx = e.clientX; sy = e.clientY; btn.setPointerCapture(e.pointerId); });
  btn.addEventListener('pointermove', e => { if (!active) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) > 8) moved = true; if (moved) { btn.style.transform = `translate(${dx}px,${dy}px) scale(1.060)`; btn.classList.add('drag'); } });
  btn.addEventListener('pointerup', e => {
    if (!active) return; active = false; btn.style.transform = ''; btn.classList.remove('drag'); if (!moved) return;
    const r = slot.getBoundingClientRect(); if (e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30) onPlace();
  });
  btn.addEventListener('pointercancel', () => { active = false; btn.style.transform = ''; });
  btn.addEventListener('click', () => { if (!moved) onPlace(); moved = false; });
}
