/* Drawing tools, the four-leaf clover, and the picture book every screen reads from.
   Style rule: no black ink. Every outline is a darker tint of its own fill, heads are big, bodies are small. */
export const INK = '#2B4A40';
export const Pen = (() => {
  let n = 0;
  const lag = () => `--d:-${((n++ * 37) % 50) / 10}s`; // spreads the loops so pictures never move in step
  const paint = (f, l = 'none', w = 3) => `fill="${f}" stroke="${l}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, l, w) => `<path d="${d}" ${paint(f, l, w)}/>`;
  const LN = (d, l, w = 3) => P(d, 'none', l, w);
  const C = (x, y, r, f, l, w) => `<circle cx="${x}" cy="${y}" r="${r}" ${paint(f, l, w)}/>`;
  const O = (x, y, rx, ry, f, l, w, turn) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${paint(f, l, w)}${turn ? ` transform="rotate(${turn} ${x} ${y})"` : ''}/>`;
  const R = (x, y, w, h, r, f, l, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${paint(f, l, sw)}/>`;
  const LIMB = (d, f, l, w = 8) => LN(d, l, w + 5) + LN(d, f, w);
  const T = (x, y, s, text, f = INK) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${f}">${text}</text>`;
  /* A(kind, inner, origin): an animated group. Never put a transform attribute on the same element. */
  const A = (kind, inner, o) => `<g class="a a-${kind}" style="${lag()}${o ? `;--o:${o}` : ''}">${inner}</g>`;
  const at = (inner, x, y, s = 1, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${inner}</g>`;
  const eye = (x, y, r = 4.6) => `<ellipse cx="${x}" cy="${y}" rx="${r * .84}" ry="${r}" fill="#3A2C32"/><circle cx="${x - r * .24}" cy="${y - r * .38}" r="${r * .37}" fill="#fff"/><circle cx="${x + r * .3}" cy="${y + r * .38}" r="${r * .18}" fill="#fff"/>`;
  const eyes = (x, y, gap, r) => A('blink', eye(x - gap, y, r) + eye(x + gap, y, r), '50% 50%');
  const cheeks = (x, y, gap, r = 5, c = '#FF9AA9') => `<g opacity=".7"><ellipse cx="${x - gap}" cy="${y}" rx="${r}" ry="${r * .66}" fill="${c}"/><ellipse cx="${x + gap}" cy="${y}" rx="${r}" ry="${r * .66}" fill="${c}"/></g>`;
  const smile = (x, y, w = 5, c = '#8A4248') => LN(`M${x - w} ${y}q${w} ${w * 1.15} ${w * 2} 0`, c, 2.4);
  const grin = (x, y, w = 6) => P(`M${x - w} ${y}q${w} 1.500 ${w * 2} 0-1 ${w * 1.5}-${w} ${w * 1.5}t-${w}-${w * 1.5}z`, '#D9556B', '#8A4248', 2);
  const face = (x, y, s = 1) => eyes(x, y, 9 * s, 4 * s) + cheeks(x, y + 7 * s, 15 * s, 4 * s) + smile(x, y + 5 * s, 4 * s);
  const fluff = (list, f, l, w = 6) => list.map(([x, y, r]) => C(x, y, r, f, l, w)).join('') + list.map(([x, y, r]) => C(x, y, r, f)).join('');
  const turn = (inner, deg, x, y) => `<g transform="rotate(${deg} ${x} ${y})">${inner}</g>`; // round the point x, y
  const who = (name, inner) => `<g data-who="${name}">${inner}</g>`; // a thing in a scene that moves when its word is read
  const wall = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}H${x}z" fill="${c}"/>`;
  const WOOD = ['#E3A768', '#A86B32'], LEAFY = ['#8FD98A', '#3E9A50'], STEEL = ['#E3ECF5', '#8492A8']; // fill, outline
  return { P, LN, C, O, R, LIMB, T, A, at, eye, eyes, cheeks, smile, grin, face, fluff, turn, who, wall, WOOD, LEAFY, STEEL };
})();

export const LEAF = 'M0 0C-5-10-26-17-27-37-27-54-9-59 0-49 9-59 27-54 27-37 26-17 5-10 0 0z';
export const Art = {
  book: {}, // name -> [width, height, draw()]
  add(pages) { Object.assign(Art.book, pages); },
  svg(w, h, inner, cls = '', more = '') { return `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" ${more}>${inner}</svg>`; },
  pic(name, cls = '') { const [w, h, draw] = Art.book[name]; return Art.svg(w, h, draw(), `p-${name} ${cls}`); },
  put(name, x, y, s = 1, flip) { return Pen.at(Art.book[name][2](), flip ? x + Art.book[name][0] * s : x, y, s, flip); },

  /* ---------- the four-leaf clover: page icon, guide and progress mark ---------- */
  leaves(x, y, s, filled = 4) {
    const { P, LN } = Pen;
    return [45, 135, 225, 315].map((d, i) => `<g transform="translate(${x} ${y}) rotate(${d}) scale(${s})"><g class="leaf4 ${i < filled ? 'on' : ''}">${i < filled
      ? P(LEAF, '#79D07A', '#3E9A50', 3.6) + P('M-6-17C-13-21-20-27-20-37-19-47-10-48-6-41z', '#A9E79F', 'none') + LN('M0-12V-34', '#4FAE5C', 3)
      : P(LEAF, '#fff', '#B9CDB9', 3.6)}</g></g>`).join('');
  },
  clover(size = 40, filled = 4, cls = '') { return `<svg class="clover ${cls}" viewBox="0 0 120 130" width="${size}" height="${Math.round(size * 130 / 120)}" aria-hidden="true">${Pen.LN('M60 62q2 40 20 60', filled < 4 ? '#B9CDB9' : '#3E9A50', 9)}${Art.leaves(60, 58, 1.04, filled)}</svg>`; },
  /* Bạn Cỏ. All four leaves stay in view; the mouth moves while the page is speaking. */
  mascot(size = 96, cls = '') {
    const { P, LN, C, O, LIMB, A, eyes, cheeks, smile } = Pen, green = '#A6E39B', line = '#3E9A50';
    return `<svg class="mascot ${cls}" viewBox="0 0 150 176" width="${size}" height="${Math.round(size * 176 / 150)}" aria-hidden="true">
      <g class="m-legs">${LIMB('M66 140v18', green, line, 8)}${LIMB('M84 140v18', green, line, 8)}${O(63, 166, 11, 6.5, '#FFB15C', '#D9762A')}${O(87, 166, 11, 6.5, '#FFB15C', '#D9762A')}</g>
      ${LIMB('M60 122q-16 2-22 16', green, line, 7)}${A('wave', LIMB('M90 122q18-2 28-20', green, line, 7), '5% 95%')}
      ${P('M61 110q14-8 28 0l5 34q-19 9-38 0z', green, line)}${P('M57 114q18 11 36 0l1 9q-19 12-38 0z', '#FF93AE', '#D9577F', 2.6)}${P('M70 124l-9 17 11 2 5-17z', '#FF93AE', '#D9577F', 2.6)}
      <g class="m-head">${A('nod', `${Art.leaves(75, 62, 1.2)}${C(75, 63, 25, '#E4F9DA', '#3E9A50', 3)}${eyes(75, 60, 10.5, 5.6)}${cheeks(75, 70, 17, 4.6)}
        <g class="m-smile">${smile(75, 70, 5)}</g><g class="m-talk">${P('M69 70q6-3 12 0-1 10-6 10t-6-10z', '#D9556B', '#8A4248', 2)}</g>`, '50% 90%')}</g></svg>`;
  },

  /* ---------- lesson road: every kind of stop keeps its own outline, so a child can tell them apart without reading ---------- */
  stopShape(kind) {
    const p = {
      warm: '<path d="M50 5l9 12 14-5 2 15 15 2-5 14 12 9-12 9 5 14-15 2-2 15-14-5-9 12-9-12-14 5-2-15-15-2 5-14-12-9 12-9-5-14 15-2 2-15 14 5z"/>',
      learn: '<circle cx="50" cy="51" r="44"/>',
      practice: '<path d="M50 4l14 27 31 5-22 22 5 32-28-14-28 14 5-32L5 36l31-5z"/>',
      read: '<path d="M50 20Q32 6 6 13v68q26-6 44 8 18-14 44-8V13Q68 6 50 20z"/><path d="M50 20v69" fill="none"/>',
      quiz: '<path d="M22 8h56q18 0 18 18v32q0 18-18 18H54L34 95V76H22Q4 76 4 58V26Q4 8 22 8z"/>',
      game: '<path d="M27 9h46l23 42-23 42H27L4 51z"/>',
      finish: '<path d="M50 4q20 12 42 10 4 56-42 82Q4 70 8 14q22 2 42-10z"/>'
    }[kind];
    return `<svg class="outline" viewBox="-8 -6 116 116" aria-hidden="true"><g fill="var(--deep)" stroke="var(--deep)" stroke-width="13" stroke-linejoin="round" transform="translate(0 5)">${p}</g><g fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round">${p}</g><g fill="var(--fill)" stroke="var(--fill)" stroke-width="3" stroke-linejoin="round">${p}</g></svg>`;
  },
  hills(cls = '') { return `<svg class="hills ${cls}" viewBox="0 0 1200 150" preserveAspectRatio="none" aria-hidden="true"><path d="M0 74Q170-10 400 62T830 44t370 34v72H0z" fill="var(--far)"/><path d="M0 104Q200 44 470 100T900 84t300 22v44H0z" fill="var(--near)"/></svg>`; },
  clouds() { return `<div class="clouds" aria-hidden="true">${[1, 2, 3, 4].map(i => Art.pic('cloud', `c${i}`)).join('')}</div>`; },
  sky() { return `<div class="sky-box" aria-hidden="true">${Art.pic('sun', 'the-sun')}${Art.clouds()}</div>`; },

  icon(name) {
    const line = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, horn = '<path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/>';
    const p = {
      sound: horn + line('M16.500 8.500q3 3.500 0 7M19.500 5.500q5.500 6.500 0 13'), mute: horn + line('M17 9.500l5 5M22 9.500l-5 5'),
      close: line('M6 6l12 12M18 6L6 18', 3.2), next: line('M9 4.500l8 7.500-8 7.500', 3.6), back: line('M15 4.500L7 12l8 7.500', 3.6), check: line('M4.500 12.500l5 5 10-11', 3.8), plus: line('M12 5v14M5 12h14', 3.4),
      play: '<path d="M7 4.500v15l12.500-7.500z" fill="currentColor" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/>', eyeoff: line('M3 12q9-11 18 0-9 11-18 0z', 2.3) + line('M4 20L20 4')
    };
    return `<svg class="icon" viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${p[name]}</svg>`;
  }
};

/* Road through a list of points ({x: percent, y: px}); the piece from point k to the next one is painted as travelled when `walked(k)`. */
export function road(pts, height, walked) {
  const bend = (p, k) => {
    const a = pts[k - 1];
    if (Math.abs(a.y - p.y) < 70) return `C${(a.x + p.x) / 2} ${a.y} ${(a.x + p.x) / 2} ${p.y} ${p.x} ${p.y}`;
    const out = Math.abs(a.x - p.x) < 12 ? (a.x > 50 ? 16 : -16) : 0; // bulge outwards when the road turns a corner
    return `C${a.x + out} ${a.y + (p.y - a.y) * .5} ${p.x + out} ${p.y - (p.y - a.y) * .5} ${p.x} ${p.y}`;
  };
  const start = p => `M${p.x} ${p.y}`, d = pts.map((p, k) => (k ? bend(p, k) : start(p))).join(''), done = pts.map((p, k) => (k && walked(k - 1) ? (k > 1 && walked(k - 2) ? '' : start(pts[k - 1])) + bend(p, k) : '')).join('');
  const line = (path, color, w, more = '') => `<path d="${path}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" ${more}/>`;
  return `<svg class="road" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${line(d, 'var(--road-edge)', 46)}${line(d, '#FFF6DF', 34)}${done ? line(done, '#FFD468', 34) : ''}${line(d, '#E9D3A4', 6, 'stroke-dasharray="1 20"')}${done ? line(done, '#fff', 6, 'stroke-dasharray="1 20"') : ''}</svg>`;
}
