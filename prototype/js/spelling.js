/* Vietnamese spelling engine (prototype). Rules: docs/PLAN.md section 10. */
var Spelling = (function () {
  const MARKS = { '\u0300': 'huyền', '\u0301': 'sắc', '\u0309': 'hỏi', '\u0303': 'ngã', '\u0323': 'nặng' };
  const MARK_OF = Object.fromEntries(Object.entries(MARKS).map(([m, name]) => [name, m]));

  const ONSET_SOUND = {
    ngh: 'ngờ', ng: 'ngờ', nh: 'nhờ', gh: 'gờ', gi: 'giờ', kh: 'khờ', ph: 'phờ', th: 'thờ', tr: 'trờ',
    ch: 'chờ', qu: 'quờ', b: 'bờ', c: 'cờ', d: 'dờ', 'đ': 'đờ', g: 'gờ', h: 'hờ', k: 'cờ', l: 'lờ',
    m: 'mờ', n: 'nờ', p: 'pờ', r: 'rờ', s: 'sờ', t: 'tờ', v: 'vờ', x: 'xờ'
  };
  const ONSETS = Object.keys(ONSET_SOUND).sort((a, b) => b.length - a.length);
  const CODAS = ['ng', 'nh', 'ch', 'c', 'm', 'n', 'p', 't'];
  const STOPS = ['c', 'ch', 'p', 't'];
  const PAIRS = { 'iê': 'ia', 'yê': 'ia', 'uô': 'ua', 'ươ': 'ưa' };
  const VOWEL_SOUND = { 'ă': 'á', 'â': 'ớ', y: 'i' };

  function splitTone(word) {
    let tone = 'ngang', plain = '';
    for (const ch of word.toLowerCase().normalize('NFD')) {
      if (MARKS[ch]) tone = MARKS[ch]; else plain += ch;
    }
    return { base: plain.normalize('NFC'), tone };
  }

  function parse(word) {
    const { base, tone } = splitTone(word);
    let onset = ONSETS.find(o => base.startsWith(o)) || '';
    let rime = base.slice(onset.length);
    if (onset === 'gi' && !/^[aăâeoôơuư]/.test(rime)) rime = 'i' + rime;   // gì, giếng, gìn
    if (onset === 'qu' && rime === '') { onset = ''; rime = base; }
    return { word: word.toLowerCase(), base, tone, onset, rime };
  }

  function rimeUnits(rime) {
    const coda = CODAS.find(c => rime.length > c.length && rime.endsWith(c)) || '';
    const vowels = rime.slice(0, rime.length - coda.length);
    const units = [];
    for (let i = 0; i < vowels.length; i++) {
      const two = vowels.slice(i, i + 2);
      if (PAIRS[two]) { units.push({ show: two, say: PAIRS[two] }); i++; }
      else units.push({ show: vowels[i], say: VOWEL_SOUND[vowels[i]] || vowels[i] });
    }
    if (coda) units.push({ show: coda, say: ONSET_SOUND[coda] });
    return { units, coda };
  }

  /* Put a tone on a toneless syllable (used to voice -p -t -c -ch endings naturally). */
  function addTone(base, tone) {
    const { rime } = parse(base);
    const { coda } = rimeUnits(rime);
    const v = rime.slice(0, rime.length - coda.length);
    let at = Math.max(...['ê', 'ô', 'ơ', 'â', 'ă'].map(x => v.lastIndexOf(x)));
    if (at < 0) {
      if (coda) at = v.length - 1;
      else if (v.length === 1) at = 0;
      else if (v.length === 2) at = ['oa', 'oe', 'uy'].includes(v) ? 1 : 0;
      else at = 1;
    }
    const i = Math.max(0, base.length - rime.length + at);
    return (base.slice(0, i) + base[i] + MARK_OF[tone] + base.slice(i + 1)).normalize('NFC');
  }

  function spell(word) {
    const p = parse(word);
    const { units, coda } = rimeUnits(p.rime);
    const voiced = s => (STOPS.includes(coda) ? addTone(s, 'sắc') : s);
    const groups = [];

    if (units.length > 1) {
      groups.push({ title: 'Đánh vần vần', steps: [
        ...units.map(u => ({ ...u, part: 'rime' })),
        { show: p.rime, say: voiced(p.rime), part: 'rime', result: true }
      ] });
    }
    const steps = [];
    if (p.onset) {
      steps.push({ show: p.onset, say: ONSET_SOUND[p.onset], part: 'onset' });
      steps.push({ show: p.rime, say: units.length > 1 ? voiced(p.rime) : units[0].say, part: 'rime' });
      steps.push({ show: p.base, say: voiced(p.base), part: 'base', result: p.tone === 'ngang' });
    } else if (p.tone !== 'ngang') {
      steps.push({ show: p.base, say: voiced(p.base), part: 'rime' });
    }
    if (p.tone !== 'ngang') {
      steps.push({ show: p.tone, say: p.tone, part: 'tone' });
      steps.push({ show: p.word, say: p.word, part: 'word', result: true });
    }
    if (steps.length) groups.push({ title: 'Đánh vần tiếng', steps });
    return { ...p, groups };
  }

  function readable(word) {
    return spell(word).groups.map(g => g.steps.map(s => (s.part === 'onset' || CODAS.includes(s.show) ? s.say : (s.show.length === 1 ? s.say : s.show))).join(' – ')).join('; ');
  }

  return { parse, spell, readable, addTone, ONSET_SOUND };
})();
if (typeof module !== 'undefined') module.exports = Spelling;
