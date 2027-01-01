/* Pictures for the reviews and the test of the spelling lessons. They fill the gaps that the lessons left: words with gh, ngh and gi. */
import { Art, Pen } from './art.js';

(() => {
  const { P, LN, C, O, R, LIMB, A, at, eyes, cheeks, smile, grin, face, turn, WOOD, LEAFY } = Pen, put = Art.put;

  /* ---------- lessons 1 to 10 ---------- */
  const leg = (x, y, h) => P(`M${x} ${y}h15l-2 ${h}h-11z`, ...WOOD);
  const chair = () => leg(28, 60, 74) + leg(85, 60, 74) + P('M28 92V22q0-10 10-10h52q10 0 10 10v70z', ...WOOD) + P('M42 28h44v50H42z', '#FFF1D6', WOOD[1]) + face(64, 48, 1.1) + P('M26 84h76l12 20H14z', '#F2C583', WOOD[1]) + R(11, 102, 106, 15, 7, '#D59658', WOOD[1]) + leg(17, 116, 42) + leg(96, 116, 42) + LN('M34 91h40', '#FFE6BC', 4);
  /* A buffalo calf, next to its mother so that it is clear who is the small one. */
  const HIDE = ['#A9B2C8', '#717C98'];
  const calf = () => `${A('tail', LN('M108 62q14 2 11 20', HIDE[1], 4) + O(119, 86, 4.5, 6, '#5E6884'), '0% 0%')}${[52, 66, 88, 101].map(x => R(x, 82, 12, 24, 5, ...HIDE) + P(`M${x} 99h12v5q0 3-3 3h-6q-3 0-3-3z`, '#5E6884')).join('')}${A('breathe', O(80, 68, 34, 24, ...HIDE))}
    ${A('nod', `${P('M17 38Q4 34 0 42q6 12 21 9z', ...HIDE)}${P('M69 38q13-4 17 4-6 12-21 9z', ...HIDE)}${P('M24 24q-6-8-3-15 9 2 12 11z', '#FFF0CC', '#C0A26A', 2.6)}${P('M62 24q6-8 3-15-9 2-12 11z', '#FFF0CC', '#C0A26A', 2.6)}${O(43, 46, 29, 27, ...HIDE)}${P('M34 22q3-9 9-9-1 5 3 6 5-4 9-1-6 7-21 4z', '#7C86A0', '#5E6884', 2.2)}${O(43, 60, 19, 12, '#E6EAF2', HIDE[1], 2.6)}${eyes(43, 42, 13, 5.6)}${cheeks(43, 52, 23, 5)}${O(37, 57, 2, 2.8, '#717C98')}${O(49, 57, 2, 2.8, '#717C98')}${smile(43, 62, 4)}`, '60% 90%')}`;
  const calfmum = () => `<g opacity=".55">${put('buffalo', 56, 0, .92)}</g>` + at(calf(), 2, 36, 1.06);

  /* ---------- lessons 11 to 20 ---------- */
  /* A swimming crab: a wide, pointed shell with white spots, slim claws and paddles at the back. The round red one is `crab`. */
  const SEA = ['#7FA8EA', '#4467B0'], pincer = (x, y, flip) => at(P('M0 30Q-12 24-12 6q0-20 12-28 1 12 2 18 6-8 12-8 4 22-4 34-4 8-10 8z', '#B79AF0', '#6E4FC0'), x, y, 1, flip);
  const bluecrab = () => A('wave', LIMB('M44 74Q14 74 20 46', '#B79AF0', '#6E4FC0', 6) + pincer(20, 30), '90% 90%') + LIMB('M132 74q30 0 24-28', '#B79AF0', '#6E4FC0', 6) + pincer(156, 30, true)
    + LN('M46 92q-18 4-24 16M56 100q-10 6-12 16M130 92q18 4 24 16M120 100q10 6 12 16', SEA[1], 5.4) + O(20, 112, 6, 10, ...SEA, 3, 30) + O(156, 112, 6, 10, ...SEA, 3, -30) + LN('M76 52V40M100 52V40', SEA[1], 6)
    + A('breathe', P('M18 74l24-8q14-18 46-18t46 18l24 8-24 10q-12 24-46 24T42 84z', ...SEA) + [[58, 64, 4], [70, 98, 3.4], [88, 58, 3.6], [118, 64, 4], [106, 98, 3.4], [44, 76, 3], [132, 76, 3]].map(([x, y, r]) => C(x, y, r, '#EAF2FF')).join('')) + C(76, 38, 9.5, '#fff', SEA[1], 2.6) + C(100, 38, 9.5, '#fff', SEA[1], 2.6) + eyes(88, 38, 12, 5) + cheeks(88, 82, 24, 5, '#FF9AB8') + grin(88, 78, 6.5);
  const TURM = ['#D98A3A', '#98561B'], cut = (x, y, rx, ry, tilt) => O(x, y, rx, ry, '#FF9A1F', TURM[1], 3, tilt) + O(x, y, rx * .58, ry * .58, '#FFC044', 'none', 0, tilt);
  const turmeric = () => LIMB('M34 74Q66 52 104 60', ...TURM, 30) + LIMB('M62 58Q58 36 42 24', ...TURM, 18) + LIMB('M88 54q12-20 30-26', ...TURM, 18) + LIMB('M58 72q-8 20-24 24', ...TURM, 16) + LN('M47 42q8-4 12-4M98 44q6 2 10 8M44 92q-2-8-6-10M30 62q6 6 6 18', '#A8631F', 3)
    + cut(122, 62, 11, 18, 0) + face(74, 62, 1.2) + cut(92, 102, 19, 11, 0) + cut(128, 106, 17, 10, 0);
  const REED = ['#F0C27A', '#B07A34'], handbasket = () => LN('M26 78Q28 12 76 12t50 66', REED[1], 12) + LN('M26 78Q28 12 76 12t50 66', REED[0], 6) + at(P('M0 0Q-12-20 4-34 16-18 8 0z', ...LEAFY), 52, 78) + at(P('M0 0Q-12-20 4-34 16-18 8 0z', ...LEAFY), 92, 78, 1, true) + put('mai', 52, 36, .5)
    + P('M16 74h120l-13 56q-2 8-12 8H41q-10 0-12-8z', ...REED) + LN('M22 96h108M27 116h98M48 78l6 58M76 78v58M104 78l-6 58', '#D39B50', 3) + R(10, 66, 132, 16, 8, '#FFDDA3', REED[1]) + face(76, 104, 1.3);

  /* ---------- lessons 21 to 30 ---------- */
  const DOWN = ['#FFFFFF', '#A9B4C6'], goose = () => LN('M70 140v16m-9 2h20M98 140v16m-9 2h20', '#EE8A3C', 5) + A('tail', P('M128 98q22-8 28-26 8 30-18 48z', ...DOWN), '0% 90%') + A('breathe', P('M40 104Q52 86 84 88q36-2 56 8 0 48-54 48-48 0-46-40z', ...DOWN)) + A('flap', P('M78 108q24-14 48-4-4 28-28 26-20-2-20-22z', '#EDF2F9', DOWN[1]), '0% 10%')
    + A('nod', P('M36 110Q24 74 32 40q2-18 20-20 20 0 20 22-4 30 4 52-8 24-24 24-12 0-16-8z', ...DOWN) + LN('M44 104q12 8 26-4', '#fff', 14) + P('M34 36Q16 36 4 46q8 10 32 8z', '#FFA95A', '#DB7430') + LN('M8 46q12 2 26 0', '#DB7430', 2.4) + C(36, 30, 7, '#FFA95A', '#DB7430', 2.6) + eyes(50, 38, 8, 5) + cheeks(50, 48, 13, 4), '60% 95%');
  const SHOE = ['#7CC4F5', '#3E8CC0'], shoe = () => P('M10 22Q8 8 22 8h26q2 16 18 20 26 4 30 22v8H10z', ...SHOE) + P('M68 29q24 4 28 21v8H78Q64 46 68 29z', '#FFF6DF', SHOE[1]) + LN('M46 20l12-7M52 28l12-8M60 34l10-9', '#fff', 5) + P('M6 54h94q4 14-8 14H14Q4 68 6 54z', '#fff', SHOE[1]) + LN('M16 24h16', '#FFD468', 6);
  const shoes = () => at(shoe(), 54, 2, 1) + at(shoe(), 6, 44, 1.16) + face(34, 84, 1);
  /* Two pieces on their way to each other: the sun is whole when they meet. */
  const joinpuzzle = () => {
    const pull = (x, flip) => at(LN('M0 0h22M14-8l9 8-9 8', '#FFA23D', 5), x, 18, 1, flip);
    return P('M6 36h78v28q20-12 22 9t-22 9v32H6z', '#9ADCF5', '#3E8CC0', 4) + P('M118 36h78v78h-78V82q20 12 22-9t-22-9z', '#FFB3C3', '#D9577F', 4) + face(42, 74, 1.4) + face(168, 74, 1.4) + A('pulse', pull(60) + pull(142, true), '50% 50%');
  };
  const listenkid = () => put('musicnotes', 102, 4, .42) + at(put('musicnotes', 0, 0, .3), 0, 26) + put('kid', 22, 8) + LN('M43 62Q40 28 74 27t31 35', '#7F5FCB', 10) + LN('M43 62Q40 28 74 27t31 35', '#C9B4F8', 5) + R(33, 50, 14, 26, 7, '#FF9FBB', '#D9577F') + R(101, 50, 14, 26, 7, '#FF9FBB', '#D9577F');

  /* ---------- lessons 31 to 40 ---------- */
  const pushpin = () => R(4, 20, 142, 130, 10, '#E3A768', '#A86B32', 4) + R(12, 28, 126, 114, 6, '#F6D3A0', 'none') + turn(P('M30 46h90v84H42l-12-12z', '#FFF6B8', '#DDB13A') + P('M30 118h12v12z', '#EBD77F', '#DDB13A', 2.6) + put('tuft', 52, 86, .5) + LN('M46 76h34M46 88h20', '#E2C560', 4), -4, 75, 88)
    + LN('M76 66l-4 14', '#8492A8', 5) + A('sway', P('M62 54h32l6 12q-22 8-44 0z', '#FF8A80', '#CC4B57') + P('M66 30h24l4 26q-16 5-32 0z', '#FF8A80', '#CC4B57') + O(78, 28, 20, 8, '#FFB0A6', '#CC4B57') + LN('M72 38l-1 12', '#FFD2CB', 4), '50% 90%');
  /* A dashed line shows where the tower should stand. */
  const pane = (x, y, c) => R(x, y, 17, 19, 4, c, '#3E8CC0', 2.8), leaning = () => R(0, 22, 72, 132, 6, '#A9DAF7', '#3E8CC0') + R(-7, 10, 86, 16, 6, '#FF9A8A', '#CC5B4D') + [0, 1, 2].flatMap(r => [8, 47].map((x, i) => pane(x, 36 + r * 30 + (r > 0 ? 8 : 0), (r + i) % 2 ? '#FFE588' : '#EAF7FF'))).join('') + R(24, 122, 24, 32, 6, '#D59658', '#A86B32') + face(36, 60, 1);
  const tilttower = () => O(98, 172, 92, 12, '#A6DE93', '#6DB86A') + put('house', 122, 104, .66) + `<path d="M34 168V14" fill="none" stroke="#8FA3BE" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 11"/>` + turn(at(leaning(), 34, 14), 15, 34, 168) + A('pulse', LN('M40 12q20-10 40-2M70 0l11 11-15 5', '#FFA23D', 5), '50% 50%');
  Art.add({
    chair: [128, 162, chair], calf: [204, 152, calfmum],
    bluecrab: [176, 126, bluecrab], turmeric: [152, 124, turmeric], handbasket: [152, 146, handbasket], goose: [164, 164, goose], shoes: [160, 130, shoes], joinpuzzle: [202, 120, joinpuzzle], listenkid: [150, 156, listenkid], pushpin: [150, 156, pushpin], tilttower: [200, 188, () => at(tilttower(), 4, 2)],
  });
})();
