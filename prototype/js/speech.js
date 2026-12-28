/* Text-to-speech with a silent fallback: when no voice exists, highlighting still runs on a timer. */
const Speech = (function () {
  const synth = window.speechSynthesis;
  let run = 0, voices = [], who = null; // who: whose voice settings to use (default: the signed-in student)
  const prof = () => state.voices[who || state.student] || {};
  const rate = () => prof().rate || 0.9;
  const refresh = () => { voices = synth ? synth.getVoices() : []; };
  if (synth) { refresh(); synth.addEventListener && synth.addEventListener('voiceschanged', () => { refresh(); document.dispatchEvent(new Event('voices')); }); }
  const isAndroid = /Android/i.test(navigator.userAgent);

  /* best voices first: exact accent, then natural-sounding ones */
  const rank = (v, lang) => (v.lang.replace('_', '-') === lang ? 2 : 0) + (/natural|google|enhanced|premium/i.test(v.name) ? 1 : 0);
  const list = lang => voices.filter(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2))).sort((a, b) => rank(b, lang) - rank(a, lang));
  const pick = lang => list(lang).find(v => v.name === prof()[lang]) || list(lang)[0] || null;
  const available = lang => !!pick(lang) || (isAndroid && !!synth);

  function stop() { run++; document.body.classList.remove('speaking'); if (synth) synth.cancel(); }

  function one(text, lang, rate, id) {
    return new Promise(resolve => {
      const wait = Math.max(450, text.length * 75 / rate);
      const talk = on => document.body.classList.toggle('speaking', on); // moves the mouth of bạn Cỏ
      if (state.muted || !available(lang)) { talk(!state.muted); return setTimeout(() => { if (id === run) talk(false); resolve(); }, wait); }
      const u = new SpeechSynthesisUtterance(text);
      const v = pick(lang);
      if (v) u.voice = v;
      u.lang = lang; u.rate = rate;
      let finished = false;
      const end = () => { if (!finished) { finished = true; clearTimeout(guard); if (id === run) talk(false); resolve(); } };
      const guard = setTimeout(end, wait * 2.5 + 2000);
      u.onstart = () => { if (id === run) talk(true); }; u.onend = end; u.onerror = end;
      if (id === run) synth.speak(u); else end();
    });
  }

  /* tapped: the text is the thing the child just touched. after: a message that waits until that thing has been read to the end.
     Resolves true when the text was read to the end, false when something else took over. */
  let tapped = null;
  async function say(text, opts = {}) {
    if (opts.after && tapped && tapped.id === run && !(await tapped.done)) return false;
    stop();
    const id = run, done = one(text, opts.lang || 'vi-VN', opts.rate || rate(), id).then(() => id === run);
    tapped = opts.tapped ? { id, done } : null;
    return done;
  }

  /* items: [{ say, on, off }] - each item is spoken separately so highlighting is exact */
  async function sequence(items, opts = {}) {
    stop();
    const id = run;
    for (const it of items) {
      if (id !== run) return false;
      it.on && it.on();
      await one(it.say, opts.lang || 'vi-VN', opts.rate || rate(), id);
      it.off && it.off();
      if (id !== run) return false;
      await new Promise(r => setTimeout(r, opts.gap ?? 180));
    }
    return id === run;
  }
  return { say, sequence, stop, list, available, rate, use(k) { who = k; } };
})();
