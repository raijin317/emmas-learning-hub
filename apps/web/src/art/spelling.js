/* Pictures for the spelling lessons (học vần): every word gets a picture of exactly that thing, every sentence one picture that tells it,
   and every lesson a scene of its own. The rules of art.js hold here too: no black ink, soft shapes, friendly faces. */
import { Art, Pen } from './art.js';

(() => {
  const { P, LN, C, O, R, LIMB, A, at, eyes, cheeks, smile, grin, face, fluff, turn, who, wall, WOOD, LEAFY, STEEL } = Pen, put = Art.put;
  const drops = (list, s = 1) => list.map(([x, y]) => at(P('M0 0q9 13 0 16-9-3 0-16z', '#8CCBF3', '#3F8DBF', 2.4), x, y, s)).join('');

  /* ---------- ia, oa ---------- */
  /* One stalk of sugar cane, h long, with its joints; cut() is the pale end where it was cut. */
  const stalk = (x, y, h, joints = 4) => R(x - 8, y, 16, h, 7, '#C98FBF', '#8B4F85') + LN(`M${x - 3} ${y + 12}v${h - 24}`, '#E3B7DB', 3.4) + Array.from({ length: joints }, (_, i) => y + h * (i + 1) / (joints + 1)).map(j => R(x - 10, j - 4, 20, 8, 4, '#F3DDEE', '#8B4F85', 2.4)).join('') ;
  const cut = (x, y) => O(x, y, 8, 5, '#FFF8DC', '#8B4F85', 2.4);
  const blade = (d, c = LEAFY[0]) => P(d, c, LEAFY[1], 2.6);
  const crown = (x, y, s = 1) => at(blade('M-3 6Q-26-4-36 12-26-16-2-10z') + blade('M3 6Q26-4 36 12 26-16 2-10z') + blade('M-4 4Q-22-14-20-32 0-22 3 0z', '#A6E39B') + blade('M4 4Q22-14 20-32 0-22-3 0z', '#A6E39B') + blade('M-4 6Q-7-20 0-38 7-20 4 6z'), x, y, s);
  const cane = () => A('sway', turn(stalk(40, 40, 92) + cut(40, 131) + crown(40, 42, .8), -8, 40, 132) + turn(stalk(80, 40, 92) + cut(80, 131) + crown(80, 42, .8), 8, 80, 132) + stalk(60, 36, 98) + cut(60, 133) + crown(60, 40), '50% 100%') + P('M30 88q30 10 60 0v13q-30 10-60 0z', '#FFD468', '#D99A1B', 2.6) + C(60, 99, 6, '#FF9FBB', '#D9577F', 2.4);
  /* A peeled bite of cane, lying on its side. */
  const bite = (x, y, deg = 0) => turn(R(x, y, 30, 16, 7, '#FFF3C4', '#D3AC4E', 2.6) + LN(`M${x + 11} ${y + 5}h9M${x + 14} ${y + 10}h9`, '#E8CB7E', 2.2) + O(x + 4, y + 8, 4.4, 7.4, '#FFFDF0', '#D3AC4E', 2.4), deg, x + 15, y + 8);
  const dish = (more = '') => P('M8 58q4 30 58 30t58-30z', '#A9DBF7', '#3F8DBF') + O(66, 56, 60, 27, '#fff', '#3F8DBF') + O(66, 55, 43, 17, '#F1FAFF', '#B9DCEF', 2.6) + [[18, 50], [38, 38], [66, 34], [94, 38], [114, 50]].map(([x, y]) => C(x, y, 2.6, '#FF9FBB')).join('') + more;
  const spoon = () => turn(P('M39 60l-4 54q7 9 14 0l-4-54z', ...STEEL) + LN('M42 74v34', '#fff', 3) + O(42, 36, 25, 32, ...STEEL) + O(42, 38, 18, 24, '#F8FBFE', '#C3D0DE', 2.4) + face(42, 36, 1), 14, 42, 62);
  const speaker = () => A('twinkle', LN('M12 44q-9 14 0 28M102 44q9 14 0 28', '#FFC63D', 5), '50% 50%') + R(22, 8, 70, 100, 16, '#C9B4F8', '#7F5FCB') + R(30, 108, 14, 7, 3, '#7F5FCB') + R(70, 108, 14, 7, 3, '#7F5FCB') + C(57, 32, 13, '#F4EEFF', '#7F5FCB') + C(57, 32, 5, '#FF9FBB', '#D9577F', 2.4)
    + A('pulse', C(57, 76, 26, '#F4EEFF', '#7F5FCB') + C(57, 76, 18, '#E4D8FD', '#A48CDD', 2.4) + eyes(57, 72, 8, 4.4) + cheeks(57, 80, 13, 3.6) + smile(57, 79, 4), '50% 50%') + C(32, 18, 2.6, '#7F5FCB') + C(82, 18, 2.6, '#7F5FCB');
  const windows = (xs, ys, w = 12, h = 13) => ys.flatMap((y, r) => xs.map((x, c) => R(x, y, w, h, 3, (r + c) % 3 ? '#E4F5FE' : '#FFE588', '#3F8DBF', 2.2))).join('');
  const tower = () => P('M4 146h132', 'none', '#8CC77D', 7) + R(80, 52, 46, 94, 7, '#FFD9B0', '#C98A4B') + windows([88, 106], [64, 86, 108]) + R(76, 46, 54, 11, 5, '#FFB98A', '#C98A4B') + R(18, 14, 66, 132, 9, '#A9DBF7', '#3F8DBF') + R(12, 8, 78, 13, 6, '#FF9A85', '#CB5A4A') + LN('M51 8V-2', '#CB5A4A', 3.4) + P('M51-4l15 5-15 6z', '#FFD34D', '#D99A1B', 2.2)
    + windows([26, 45, 64], [28, 74, 94]) + face(51, 54, 1.15) + R(40, 116, 22, 30, 6, WOOD[0], WOOD[1], 2.6) + C(57, 132, 2, '#FFD34D') + fluff([[8, 142, 7], [98, 143, 6], [134, 142, 6]], '#A5E08F', '#57A85B', 4);
  const key = () => A('swing', LN('M34 34Q14 14 30 4t18 14', '#8492A8', 4) + turn(LN('M58 40h54', '#D99A1B', 17) + P('M88 44h9v15h-9zM103 44h9v19h-9z', '#FFD34D', '#D99A1B', 3) + LN('M58 40h54', '#FFD34D', 11) + C(40, 40, 27, '#FFD34D', '#D99A1B') + C(40, 40, 18, '#FFF1B8', '#E5B437', 2.4) + LN('M62 37h46', '#FFF1B8', 3) + eyes(40, 37, 7.5, 4.2) + cheeks(40, 45, 12, 3.4) + smile(40, 44, 3.6), 24, 40, 40), '30% 10%');
  const bloom = (x, y, s, c, l, mid = '#FFD34D') => at([0, 72, 144, 216, 288].map(d => `<g transform="rotate(${d})">${P('M0-3Q-15-12-9-27 0-33 9-27 15-12 0-3z', c, l, 2.6)}</g>`).join('') + C(0, 0, 7, mid, l, 2.2), x, y, s);
  const vase = () => A('sway', LN('M56 92Q50 60 28 42M56 92V34M56 92q8-34 30-46', LEAFY[1], 4.6) + blade('M46 74Q24 74 18 60q18-4 28 14z') + blade('M66 72q20 2 28-12-18-6-28 12z') + bloom(28, 38, .82, '#FFFDF6', '#D9C9A0') + bloom(86, 42, .82, '#FFDD5E', '#D9921B', '#F2784B') + bloom(56, 28, .98, '#FF9FBB', '#D9577F'), '50% 100%')
    + P('M42 84h30q-2 12 10 24 10 14 0 30-8 10-25 10t-25-10q-10-16 0-30 12-12 10-24z', '#8CCBF3', '#3F8DBF') + R(37, 79, 40, 10, 5, '#BFE6FA', '#3F8DBF') + face(57, 114, 1.05) + LN('M38 136q19 8 38 0', '#fff', 3.4);
  const notebook = () => R(16, 10, 82, 104, 9, '#fff', '#C9B79C') + LN('M94 20v84', '#E3D7C3', 2.4) + R(12, 6, 80, 104, 9, '#FF9FBB', '#D9577F') + R(12, 6, 15, 104, 7, '#F27C9E', '#D9577F') + R(36, 22, 48, 26, 7, '#fff', '#D9577F', 2.6) + LN('M43 31h34M43 39h22', '#E7B6C6', 3) + bloom(60, 78, .72, '#FFE588', '#D9921B', '#FF8A80') + [[40, 60], [82, 62], [40, 98], [82, 98]].map(([x, y]) => C(x, y, 2.8, '#FFD6E1')).join('');
  /* The canvas of the painter shows the very building of the lesson. */
  const easel = () => LN('M22 118L42 22M98 118L78 22M60 22v90', WOOD[1], 6) + R(8, 14, 104, 80, 6, '#fff', WOOD[1]) + R(4, 90, 112, 9, 4, WOOD[0], WOOD[1], 2.6) + `<path d="M14 72h92v16H14z" fill="#C9EDB4"/>` + C(94, 30, 7, '#FFDD6E', '#F0AC2B', 2.4) + at(tower(), 36, 22, .46);
  const painter = () => at(easel(), 112, 40, 1.05) + put('kid', 6, 26, 1) + at(P('M20 22q4-24 34-22 30 2 30 20-32 12-64 2z', '#FF8A80', '#CB4A55') + LN('M52 0q0-8 6-10', '#CB4A55', 4), 6, 34) + turn(LN('M88 92l30-14', WOOD[1], 5) + P('M116 72l14-6-4 14-8 3z', '#8CCBF3', '#3F8DBF', 2.4), -4, 90, 92) + at(put('palette', 0, 0, .34), 8, 120);
  const gift = () => at(cane(), 102, 66, .62) + turn(stalk(88, 24, 66, 2) + cut(88, 26), 14, 88, 88) + put('grandma', 0, 4, 1) + turn(stalk(255, 40, 56, 2) + cut(255, 42), 12, 255, 96) + put('kid', 174, 28, .92);
  const spoonplate = () => at(dish(), 0, 10) + at(turn(spoon(), 34, 42, 62), 42, 14, .64);
  /* a stall with pineapples; grandma has just bought one */
  const market = () => LN('M124 40v100M250 40v100', WOOD[1], 6) + [132, 168, 204].map(x => at(pineapple(), x, 42, .42)).join('') + R(116, 94, 142, 54, 8, ...WOOD) + LN('M118 112h138M118 130h138', '#C2844A', 3) + P('M118 10h138l12 32q-13 12-26 0-13 12-26 0-13 12-26 0-13 12-26 0-13 12-26 0-13 12-26 0z', '#FFF6DF', '#D9577F') + [0, 2, 4].map(i => P(`M${118 + i * 23} 10h23l${(i - 2) * 1 + 1} 32q-12 11-25 0z`, '#FF9FBB', '#D9577F', 2.6)).join('') + put('grandma', 0, 6, 1) + at(pineapple(), 72, 74, .36);
  const homekey = () => put('house', 84, 4, .86) + put('mum', 0, 8, 1) + at(key(), 88, 74, .74);

  /* ---------- ua, ưa ---------- */
  const claw = (x, y, flip) => at(P('M0 26Q-20 20-18 0q2-16 18-18-6 10 0 16 8-2 10-14 12 10 8 24-6 14-18 18z', '#FF9A7A', '#CF5A3E'), x, y, .92, flip);
  const crab = () => A('wave', LN('M30 62Q14 56 16 42', '#CF5A3E', 9) + LN('M30 62Q14 56 16 42', '#FF9A7A', 4) + claw(16, 24), '90% 90%') + LN('M108 62q16-6 14-20', '#CF5A3E', 9) + LN('M108 62q16-6 14-20', '#FF9A7A', 4) + claw(122, 24, true)
    + LN('M34 78q-14 2-20 12M40 88q-10 4-14 14M104 78q14 2 20 12M98 88q10 4 14 14', '#CF5A3E', 6) + LN('M54 46V32M84 46V32', '#CF5A3E', 6) + A('breathe', P('M69 42q42 0 42 28-4 30-42 30T27 70q0-28 42-28z', '#FF9A7A', '#CF5A3E') + P('M38 60q6-10 20-12', 'none', '#FFC9B5', 6)) + C(54, 28, 10, '#fff', '#CF5A3E', 2.6) + C(84, 28, 10, '#fff', '#CF5A3E', 2.6) + eyes(69, 28, 15, 5.4) + cheeks(69, 76, 25, 5.4, '#FF6F6F') + grin(69, 74, 7);
  const stick = (x, y) => at(P('M96-6q8 0 8 8L6 92q-6 2-6-4z', '#E8705E', '#A93F33') + LN('M84 4l9 9M74 13l9 9', '#FFD468', 4.6), x, y);
  const sticks = () => stick(4, 12) + stick(24, 24) + R(6, 86, 66, 22, 11, '#8CCBF3', '#3F8DBF') + face(39, 94, 1);
  const tomato = () => P('M52 26q12-8 26-4 22 8 20 34-4 36-46 38Q10 92 6 56 4 30 26 22q14-4 26 4z', '#FF7F70', '#C9443F') + P('M18 46q3-10 13-13', 'none', '#FFC2B8', 6) + P('M52 30Q40 40 30 34q8-4 10-10-10 2-16-4 12-4 22 0-2-8 4-14 6 6 4 14 10-6 22-2-6 8-16 6 2 8 12 10-10 6-20-4z', ...LEAFY) + LN('M52 20q0-10 6-14', LEAFY[1], 5) + eyes(52, 60, 13, 5.2) + cheeks(52, 70, 22, 5, '#FFB3AB') + smile(52, 69, 5);
  const melon = () => C(58, 52, 46, '#8FD98A', '#3E8A48') + LN('M58 9q-9 12-4 24t-4 26 4 36M36 14q-12 14-8 26t-6 22 6 22M80 14q12 14 8 26t6 22-6 22', '#4FA65A', 6) + LN('M58 8q2-8 10-8', '#8A6A3A', 4.4);
  const slice = () => P('M4 14h84q-4 40-42 42T4 14z', '#8FD98A', '#3E8A48') + P('M10 14h72q-4 32-36 34T10 14z', '#E9F9D8') + P('M15 12h62q-4 28-31 30T15 12z', '#FF8A8A', '#E0606A', 2.6) + [[26, 20], [66, 20], [46, 37]].map(([x, y]) => O(x, y, 2.2, 3.4, '#5A3A3A')).join('') + eyes(46, 21, 8, 4) + cheeks(46, 27, 13, 3.4, '#FFC2C8') + smile(46, 27, 3.6);
  const watermelon = () => at(melon(), 4, 0) + at(slice(), 58, 54, .98);
  const coconut = () => LN('M66 24l16-24h12', '#FF9FBB', 6) + P('M58 20q40 0 44 40 0 46-46 46T10 62q2-42 48-42z', '#9ED879', '#5C9A3E') + P('M22 48q6-16 20-20', 'none', '#CDEFB0', 6) + O(60, 28, 24, 9, '#FFFDF2', '#5C9A3E', 2.6) + O(60, 28, 15, 5, '#D9F2FB') + LN('M66 28l6-10', '#FF9FBB', 6) + eyes(56, 62, 13, 5.2) + cheeks(56, 72, 21) + smile(56, 71, 5)
    + at(P('M2 20q0 26 28 26t28-26z', '#B98454', '#7E5430') + O(30, 20, 28, 12, '#FFFDF2', '#7E5430', 2.6) + O(30, 20, 18, 7, '#EAF6FA'), 74, 66, .92);
  const pineapple = () => A('sway', blade('M48 44Q26 38 16 20q22 0 30 14z') + blade('M52 44q22-6 32-24-22 0-30 14z') + blade('M48 44Q30 26 32 6q18 8 20 30z', '#A6E39B') + blade('M52 44Q70 26 68 6 50 14 48 36z', '#A6E39B') + blade('M50 44Q38 20 50 0q12 20 0 44z'), '50% 100%')
    + P('M50 40q32 0 34 42-2 44-34 44T16 82q2-42 34-42z', '#FFC94F', '#C98A1E') + LN('M24 58l50 56M18 78l38 46M38 42l44 50M76 58l-50 56M82 78l-38 46M62 42L18 92', '#E8A834', 2.6) + O(50, 82, 25, 19, '#FFDA7C') + face(50, 80, 1.15);
  const COAT = ['#E8B384', '#9C6642'], MANE = ['#A9653F', '#7A4329'];
  const horse = () => `${A('tail', P('M112 58q20 0 20 24 0 16-8 24-2-12-6-16-4-14-14-20z', ...MANE, 2.8), '0% 10%')}${[54, 68, 94, 107].map(x => P(`M${x - 7} 90h14v26q-7 4-14 0z`, ...COAT) + P(`M${x - 7} 110h14v7q-7 4-14 0z`, MANE[0], MANE[1], 2.4)).join('')}${A('breathe', O(80, 76, 38, 27, ...COAT) + O(76, 92, 14, 6, '#F6D3B0'))}
    ${A('nod', `${P('M56 14q22 6 24 34 0 16-8 24-12-8-14-24z', ...MANE)}${P('M28 26q-6-12-2-20 10 4 14 16z', ...COAT)}${P('M56 24q2-14 10-18 4 12-4 24z', ...COAT)}${P('M44 18q26 0 27 26 0 14-9 22-4 22-22 22T18 66Q12 56 16 42 20 18 44 18z', ...COAT)}${P('M36 14q14-6 18 4 0 14-8 22-4-10-12-12z', ...MANE, 2.6)}${O(40, 74, 20, 14, '#FBE3CB', '#9C6642', 2.8)}${C(33, 72, 2.2, '#9C6642')}${C(47, 72, 2.2, '#9C6642')}${eyes(43, 50, 13, 5.4)}${cheeks(43, 61, 21, 4.6)}${smile(40, 79, 5)}`, '60% 90%')}`;
  const canopy = (w = 124) => A('sway', P(`M0 56Q6 2 ${w / 2} 0q${w / 2 - 6} 2 ${w / 2} 56-10-12-${w / 6}-12t-${w / 6} 12q-10-12-${w / 6}-12t-${w / 6} 12q-10-12-${w / 6}-12T0 56z`, '#FF9FBB', '#D9577F') + P(`M${w / 2} 0Q${w / 3 - 4} 14 ${w / 3} 48q8 2 ${w / 6} 8 8-8 ${w / 6}-8Q${w * 2 / 3 + 4} 14 ${w / 2} 0z`, '#FFE588', '#D9577F', 2.6) + LN(`M${w / 2} 0v-8`, '#D9577F', 5), '50% 100%');
  const PUFF = [[30, 44, 19], [54, 32, 25], [82, 38, 21], [98, 50, 14], [62, 50, 20]];
  const storm = () => A('drop', drops([[24, 84], [46, 94], [70, 86], [94, 94], [118, 84], [140, 92], [34, 112], [58, 120], [82, 112], [106, 120], [130, 114]], 1.1), '50% 0%') + at(fluff(PUFF, '#B9CDDF', '#7E9AB4', 6), 42, -4, .98) + at(fluff(PUFF, '#DCE8F3', '#7E9AB4', 6), 0, 12, 1) + face(62, 54, 1.25);
  const rainkid = () => drops([[4, 86], [18, 122], [152, 86], [136, 124], [152, 142]], 1.1) + LN('M108 116V22', '#A86B32', 6) + put('kid', 22, 46, 1) + LN('M108 122V96', '#A86B32', 6) + C(107, 126, 6, '#FFE2CA', '#D79C7B', 2.6) + at(canopy(148), 6, 10, .98);
  const ball = (x, y, s) => at(C(0, 0, 20, '#fff') + P('M0-20Q20-14 18 9 10-6 0-20z', '#FF9FBB') + P('M0-20Q-20-14-18 9-10-6 0-20z', '#8CCBF3') + P('M0-20Q9 2 5 19H-5Q-9 2 0-20z', '#FFE588') + C(0, 0, 20, 'none', '#D9577F'), x, y, s);
  const splash = (x, y) => LN(`M${x} ${y}q-4-10-12-12M${x + 8} ${y - 3}q0-10 4-16M${x + 16} ${y}q6-8 14-8`, '#5FB7E0', 4);
  const playmates = () => O(132, 112, 128, 26, '#9ADCF5', '#5FB7E0') + at(Art.book.turtle[2](), 122, 14, .92, true) + at(crab(), 150, 22, .8) + A('bob', ball(131, 22, .9)) + LN('M14 112q12-8 24 0t24 0M150 122q12-8 24 0t24 0 24 0', '#fff', 4) + splash(20, 96) + splash(236, 98);
  const cart = () => at(melon(), 8, -14, .56) + at(melon(), 46, -14, .56) + at(melon(), 27, -46, .56) + P('M0 34h112l-10 34H10z', ...WOOD) + LN('M6 50h100', '#C2844A', 3) + A('spin', C(56, 76, 21, '#F2C583', '#A86B32', 4) + LN('M56 57v38M37 76h38M43 62l26 28M69 62L43 90', '#A86B32', 3.4), '50% 50%') + C(56, 76, 5, '#A86B32');
  const wagon = () => at(cart(), 152, 50, 1) + at(horse(), 0, 26, 1) + LN('M84 104h74', WOOD[1], 7) + LN('M84 104h74', WOOD[0], 2.6) + LN('M82 77q12 12 10 48', '#D9577F', 6) + C(92, 104, 5, '#FFD34D', '#D99A1B', 2.6);

  /* ---------- scenes: 600 x 360, like the others in scenes.js ---------- */
  /* Grandma's room: everything that is named has "ia" or "oa" in it. */
  const kitchen = () => `${wall(0, 0, 600, 268, '#FFF1D2')}${[40, 120, 200, 280, 360, 440, 520].map(x => `<path d="M${x} 0v268" stroke="#FBE3B4" stroke-width="16"/>`).join('')}${wall(0, 262, 600, 98, '#E9BE8C')}${LN('M0 264h600', '#C98A4B', 5)}${LN('M0 300h600M0 334h600M90 264l-26 96M230 264l-10 96M400 264l14 96M530 264l30 96', '#D9A76F', 3)}
    ${R(150, 26, 138, 112, 14, '#BFE9FA', '#C98A4B', 6)}${P('M156 118q34-24 66-8t60-6v26q0 2-4 2H160q-4 0-4-4z', '#B4E49E')}${put('sun', 236, 30, .26)}${put('tree', 160, 58, .44)}${LN('M219 28v108M152 82h134', '#C98A4B', 5)}${P('M138 18h162v14q-14 14-27 0-14 14-27 0-14 14-27 0-14 14-27 0-14 14-27 0-14 14-27 0-14 14-27 0z', '#FF9FBB', '#D9577F')}
    ${R(408, 118, 168, 13, 5, ...WOOD)}${P('M426 131v16h12zM558 131v16h-12z', WOOD[0], WOOD[1], 2.6)}${who('loa', put('speaker', 424, 24, .8))}${put('teddy', 522, 66, .44)}
    ${R(322, 34, 62, 16, 7, ...WOOD)}${C(353, 48, 4, '#8492A8')}${who('chìa khóa', at(turn(key(), 58, 30, 8), 322, 46, .7))}
    ${who('mía', put('sugarcane', 6, 138, 1.42))}
    ${who('bà', put('grandma', 240, 114, 1.06))}${who('bé', put('kid', 376, 134, .98))}
    ${P('M140 250h400l22 66H118z', '#FFFDF6', '#D3B98C')}${P('M118 316h444v22q-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0-18 14-37 0z', '#FF9FBB', '#D9577F')}${LN('M158 262h362M140 304h400', '#F6DDE4', 4)}
    ${who('hoa', put('vase', 164, 154, .86))}${who('đĩa', put('caneplate', 284, 220, .98))}${who('thìa', at(turn(spoon(), 74, 42, 62), 436, 222, .84))}`;
  const palm = () => P('M58 250Q46 150 78 84l14 6Q72 160 84 250z', '#D9A06A', '#9C6A3C') + LN('M58 210l26-2M60 176l22 0M66 142l18 4M74 112l14 6', '#B9804C', 3.4) + A('sway', blade('M84 84Q50 58 4 86q34-54 82-10z') + blade('M84 84Q60 34 18 30q52-24 72 46z', '#A6E39B') + blade('M86 82Q92 30 134 14q-6 40-40 66z', '#A6E39B') + blade('M88 84q44-28 84 6-36-46-82-14z') + blade('M86 84q42-2 56 40-36-14-60-34z'), '50% 90%');
  const nut = (x, y) => C(x, y, 15, '#9ED879', '#5C9A3E') + P(`M${x - 9} ${y - 3}q2-7 8-8`, 'none', '#CDEFB0', 4);
  const door = () => R(0, 0, 40, 62, 8, '#8CCBF3', '#3F8DBF') + R(8, 9, 24, 18, 4, '#E4F5FE', '#3F8DBF', 2.4) + C(32, 38, 3, '#FFD34D', '#D99A1B', 2);
  const home = () => R(20, 78, 146, 104, 10, '#FFF6DF', '#D6AE74') + P('M92 8L186 84q-6 12-20 6L92 34 20 90q-14 6-20-6z', '#FF9A85', '#CB5A4A') + R(116, 104, 34, 32, 7, '#BFE6FA', '#3F8DBF') + LN('M133 104v32M116 120h34', '#3F8DBF', 2.6) + who('cửa', at(door(), 50, 118));
  const RAIN = Array.from({ length: 34 }, (_, i) => [(i * 97) % 590 + 6, 74 + (i * 61) % 236]);
  /* Rain at the lake: everything that is named has "ua" or "ưa" in it. */
  const rainlake = () => `${wall(0, 0, 600, 360, '#D5E6F3')}${P('M0 190q60-74 130-70 60 4 110 60 50-60 120-54 70 8 110 58 60-40 130-20v60H0z', '#BCD9D6')}${P('M0 186Q150 150 320 178T600 168v192H0z', '#B4E49E')}${P('M0 214Q170 186 330 214T600 204v156H0z', '#A6DE93')}
    ${A('drift', at(fluff(PUFF, '#B9CDDF', '#8FA9C0', 6), 150, 0, 1.25))}${who('mưa', at(fluff(PUFF, '#DCE8F3', '#7E9AB4', 6), 246, -6, 1.42) + face(334, 56, 1.7))}${A('drift', at(fluff(PUFF, '#C9D9E7', '#8FA9C0', 6), 18, 4, .95))}
    ${at(home(), 404, 62, 1)}
    <ellipse cx="196" cy="296" rx="216" ry="62" fill="#9ADCF5" stroke="#5FB7E0" stroke-width="4"/>${LN('M60 316q13-9 26 0t26 0M210 338q13-9 26 0t26 0M300 306q13-9 26 0t26 0', '#fff', 4)}
    ${who('dừa', at(palm(), 0, 22) + nut(70, 114) + nut(100, 120) + nut(86, 136))}
    ${who('rùa', A('bob', at(Art.book.turtle[2](), 196, 212, .92, true)))}${who('cua', at(crab(), 206, 230, .82))}${splash(66, 306)}${splash(304, 318)}${A('bob', ball(206, 214, .9))}
    ${who('ngựa', at(horse(), 552, 224, .96, true))}${LN('M382 300h92', WOOD[1], 7)}${LN('M382 300h92', WOOD[0], 2.6)}${who('dưa', at(cart(), 344, 246, .84))}
    ${A('drop', drops(RAIN, .74), '50% 0%')}${put('tuft', 520, 326, .8)}${put('lotus', 20, 300, .56)}${put('tuft', 34, 252, .7)}${put('tuft', 78, 258, .5)}${put('cloverpatch', 336, 188, .4)}`;
  Object.assign(Art.stage, { kitchen, rainlake });

  /* ---------- ai, oi, ôi ---------- */
  /* A pea whistle; the mouthpiece points to the right, its end lies at (114, 40). */
  const whistle = () => A('swing', LN('M22 86Q2 104 14 116t30 2', '#3F8DBF', 7) + LN('M22 86Q2 104 14 116t30 2', '#8CCBF3', 3), '40% 0%') + C(22, 84, 8, '#fff', '#C98A1E', 3) + P('M50 26h60q6 0 6 6v16q0 6-6 6H86q2 44-36 46-36-2-36-37 0-34 36-37z', '#FFC94F', '#C98A1E') + P('M56 26h22l-5 15H60z', '#A86B32', '#8A5524', 2.6) + LN('M90 34h16', '#FFF1B8', 4) + C(49, 64, 24, '#FFDA7C') + face(49, 64, 1.15);
  const toot = (x, y, s = 1) => at(A('twinkle', LN('M0-14q9 14 0 28M12-22q14 22 0 44', '#FF9FBB', 5), '0% 50%'), x, y, s);
  const pear = (x, y, s = 1, mood = true) => at(LN('M0-26q0-8 5-12', '#8A6A3A', 4) + P('M0-27q15 0 22 11 10 10 9 23-3 25-31 25T-31 7q-1-13 9-23 7-11 22-11z', '#B9E27C', '#6A9A34') + LN('M-19 0q2-7 7-10', '#E6F7C2', 5) + (mood ? face(0, 8, 1) : ''), x, y, s);
  const half = (x, y, s = 1) => at(C(0, 0, 25, '#B9E27C', '#6A9A34') + C(0, 0, 19, '#FFF4EA') + C(0, 0, 13.5, '#FF9DA6') + [0, 60, 120, 180, 240, 300].map(d => turn(O(0, -8, 1.8, 2.8, '#FFE9A8', '#D98A5A', 1), d, 0, 0)).join(''), x, y, s);
  const guava = () => blade('M56 16Q66-2 92 6 82 26 56 16z') + pear(50, 58, 1.32) + half(98, 78, 1);
  /* Sticky rice: a golden heap with grains, w wide at its foot. */
  const GRAINS = [[-40, -4], [-36, -14], [-28, -6], [-28, -24], [-20, -14], [-18, -32], [-10, -26], [-6, -38], [2, -30], [8, -42], [14, -34], [20, -26], [26, -34], [24, -14], [32, -20], [38, -14], [30, -6], [42, -6], [-14, -2], [12, -1], [-24, -1], [-2, -46]];
  const heap = (x, y, s = 1, mood = true) => at(fluff([[-34, -10, 14], [-18, -22, 17], [2, -30, 18], [22, -20, 17], [36, -10, 13], [0, -10, 18]], '#FFDF7E', '#D39A22', 6) + wall(-44, -12, 88, 12, '#FFDF7E') + GRAINS.map(([a, b], i) => LN(`M${a} ${b}l${i % 2 ? 4 : 3} ${i % 3 ? -3 : 3}`, i % 3 ? '#FFF9E0' : '#E9A92E', 4)).join('') + (mood ? face(0, -14, 1) : ''), x, y, s);
  const steam = (x, y) => A('steam', LN(`M${x} ${y}q-7-7 0-14t0-13M${x + 20} ${y - 4}q-7-7 0-14t0-13`, '#C6D6E4', 4.4), '50% 100%');
  const ricedish = (mood = true) => steam(62, 32) + O(72, 92, 66, 18, '#fff', '#3F8DBF') + P('M14 88q26-18 58-16t58 14q-24 18-58 17-36 0-58-15z', ...LEAFY) + LN('M22 88h98', '#BDEBB0', 2.6) + heap(72, 90, 1.12, mood);
  const RED = ['#FF9A92', '#C9505A'];
  const potbody = () => LN('M16 62Q0 60 4 74t16 10M124 62q16-2 12 12t-16 10', RED[1], 9) + LN('M16 62Q0 60 4 74t16 10M124 62q16-2 12 12t-16 10', '#FFC3BD', 3.4) + P('M18 52h104v38q0 26-26 26H44q-26 0-26-26z', ...RED) + LN('M30 66v20q0 10 6 15', '#FFC9C4', 5) + R(12, 46, 116, 12, 6, '#FFC3BD', RED[1]) + face(74, 82, 1.3);
  const lidpot = () => C(70, 12, 8, '#FFD34D', '#D99A1B') + P('M20 46q4-28 50-28t50 28z', '#FFC3BD', RED[1]) + LN('M38 36q8-9 22-10', '#fff', 4) + potbody();
  const ricepot = () => steam(62, 24) + heap(70, 58, 1.08, false) + potbody();
  const bottle = () => R(24, 4, 24, 16, 5, '#FF9FBB', '#D9577F') + P('M27 20h18v12q0 6 8 12 9 7 9 18v62q0 12-12 12H22q-12 0-12-12V62q0-11 9-18 8-6 8-12z', '#DDF3FD', '#3F8DBF') + P('M13 70h46v52q0 11-11 11H24q-11 0-11-11z', '#8FD6F2') + LN('M15 70q11-7 21 0t21 0', '#fff', 3.4) + LN('M20 60q1-7 7-11', '#fff', 5) + face(36, 96, 1.2);
  const parcel = () => R(10, 38, 112, 78, 9, '#C9B4F8', '#7F5FCB') + [[28, 56], [48, 72], [28, 100], [88, 54], [106, 72], [86, 102], [108, 100], [46, 52]].map(([x, y]) => C(x, y, 3.6, '#EFE6FF')).join('') + R(58, 38, 16, 78, 1, '#FFDD6E', '#D99A1B', 2.6) + R(10, 80, 112, 13, 1, '#FFDD6E', '#D99A1B', 2.6) + P('M66 36Q34 40 28 22 30 2 48 8q14 6 18 28z', '#FFDD6E', '#D99A1B') + P('M66 36q32 4 38-14-2-20-20-14-14 6-18 28z', '#FFDD6E', '#D99A1B') + LN('M44 20q8 2 14 10M88 20q-8 2-14 10', '#D99A1B', 2.6) + R(57, 27, 18, 16, 6, '#FFC63D', '#D99A1B');
  const pillow = () => P('M18 10q54 14 108 0 12-2 10 10-8 34 0 66 2 12-10 10-54-12-108 0-12 2-10-10 8-32 0-66-2-12 10-10z', '#A9DBF7', '#3F8DBF') + LN('M34 24q38 7 76 0M34 82q38-7 76 0', '#E4F5FE', 5) + [[34, 42], [34, 64], [110, 42], [110, 64]].map(([x, y]) => bloom(x, y, .3, '#fff', '#8CC4E4', '#FFD34D')).join('') + face(72, 51, 1.5);
  /* The tiled roof is the thing to see, so the house under it is small. */
  const tiles = (rows, top, h, l, w, grow) => rows.map((c, r) => { const y = top + r * h, left = l - grow * (r + .5), wide = w + grow * (2 * r + 1), n = Math.round(wide / 17), step = wide / n; return Array.from({ length: n }, (_, i) => P(`M${left + i * step} ${y}h${step}v${h - 2}q${-step / 2} 11 ${-step} 0z`, c[i % 2], '#B2553A', 2.4)).join(''); }).reverse().join('');
  const TILE = [['#FF9E7C', '#FFB294'], ['#FFB294', '#FF9E7C']];
  const roof = () => R(38, 84, 116, 62, 6, '#FFF6DF', '#D6AE74') + R(56, 104, 28, 28, 6, '#BFE6FA', '#3F8DBF') + LN('M70 104v28M56 118h28', '#3F8DBF', 2.6) + R(106, 102, 30, 44, 6, WOOD[0], WOOD[1], 2.6) + C(129, 126, 2.4, '#FFD34D') + tiles([TILE[0], TILE[1], TILE[0], TILE[1]], 18, 18, 46, 100, 9) + R(38, 8, 116, 14, 7, '#F2825F', '#B2553A');
  /* The elephant of cast.js with its trunk up; the trunk ends at (4, -14). */
  const BLUE = ['#BCD2F2', '#7F9CC8'];
  const picker = (load = '', trunk = 'M47 57Q16 74 8 40T5-10') => A('tail', LN('M110 66q12 6 10 20', '#8AA5CE', 4), '0% 0%') + [58, 74, 90, 102].map(x => R(x - 7, 80, 14, 27, 6, ...BLUE)).join('') + A('breathe', O(80, 70, 34, 27, ...BLUE)) + O(18, 46, 17, 22, '#CFE0F7', BLUE[1]) + O(82, 46, 17, 22, '#CFE0F7', BLUE[1]) + C(50, 48, 29, ...BLUE) + eyes(50, 44, 14, 5.4) + cheeks(50, 57, 21, 5) + smile(58, 63, 5) + LIMB(trunk, BLUE[0], BLUE[1], 11) + (trunk.startsWith('M47 57Q16') ? LN('M22 58l6-7M10 46l9-3M7 28l9-1M7 12l9 1', BLUE[1], 2.4) : '') + load;
  /* The girl with the whistle in her mouth and in her raised hand. */
  const tooter = () => put('girl', 0, 0, 1) + at(whistle(), 94, 62, .36, true);
  const branch = () => LN('M4 6Q60 26 132 14', '#9C6A3C', 10) + LN('M4 6Q60 26 132 14', '#D9A06A', 5) + blade('M26 14Q8 26 4 46q22-6 22-32z') + blade('M64 20Q60 2 76-8q10 16-12 28z', '#A6E39B') + blade('M118 16q22-14 36-2-14 16-36 2z') + blade('M92 18q-6 16 8 26 8-14-8-26z');
  const guavapick = () => at(branch(), 62, 14) + pear(82, 60, .6, false) + pear(190, 50, .56, false) + at(picker(pear(3, -16, .56)), 116, 70, 1.02) + put('girl', 0, 36, 1);
  const henpot = () => turn(put('hen', 14, 8, 1), 14, 60, 112) + at(ricepot(), 84, 48, .9);
  const presents = () => put('grandma', 0, 0, 1) + put('girl', 146, 6, .98, true) + at(parcel(), 85, 58, .6);
  const whistlegirl = () => tooter() + toot(104, 78, 1) + at(picker(), 134, 30, 1.06);

  const crownTree = () => P('M84 262q10-70-4-130h34q-10 62 6 130z', '#D9A06A', '#9C6A3C') + A('breathe', fluff([[44, 104, 34], [84, 58, 44], [136, 56, 42], [172, 100, 34], [108, 110, 44]], '#A5E08F', '#57A85B', 7) + C(70, 44, 9, '#C6F0B0') + C(152, 76, 8, '#C6F0B0'));
  /* A picnic on the grassy hill: everything that is named has "ai", "oi" or "ôi" in it. */
  const hill = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 268, 10, .62)}${A('drift', put('cloud', 356, 20, .66))}${P('M330 210q60-96 150-92 76 6 130 74v60H330z', '#CBE9DD')}
    ${P('M0 214Q150 150 330 176T600 186v174H0z', '#CDEEB6')}${P('M0 250Q170 206 340 222T600 220v140H0z', '#B0E29A')}${at(roof(), 462, 94, .66)}
    ${at(crownTree(), 0, 0)}${who('ổi', pear(58, 104, .66) + pear(104, 76, .72) + pear(150, 110, .62, false))}
    ${who('voi', at(picker(pear(3, -16, .42, false)), 188, 140, 1.4))}${who('bà', put('grandma', 372, 128, 1.04))}
    ${who('bé', put('girl', 26, 152, 1.04))}${who('còi', at(whistle(), 124, 216, .4, true))}${toot(134, 236, .9)}
    ${P('M316 276h222l18 68H292z', '#FFFDF6', '#D9577F')}${LN('M366 279l-12 62M428 279v62M490 279l12 62M307 310h238', '#FFC1D3', 6)}
    ${who('xôi', at(ricedish(), 292, 226, .84))}${who('chai', at(bottle(), 456, 230, .68))}${who('gà mái', put('hen', 158, 246, .86))}
    ${put('daisy', 100, 308, .56)}${put('tuft', 8, 318, .7)}${put('cloverpatch', 548, 244, .6)}${put('tuft', 560, 324, .6)}`;
  Object.assign(Art.stage, { hill });

  /* ---------- ơi, ui, ưi ---------- */
  const spark = (x, y, s = 1) => at(A('twinkle', P('M0-11Q2-2 11 0 2 2 0 11-2 2-11 0-2-2 0-11z', '#FFE588', '#E5B437', 2), '50% 50%'), x, y, s);
  const heart = (x, y, s = 1) => at(P('M0 5Q-8-8-14-2-18 7 0 18 18 7 14-2 8-8 0 5z', '#FF8AA3', '#D9577F', 2.6), x, y, s);
  const LETTER = ['#FFFDF6', '#C9A66B'];
  const letter = () => R(2, 2, 66, 46, 6, ...LETTER) + LN('M4 46l22-22M66 46L44 24', '#E5CFA3', 2.6) + P('M4 5h62L38 29q-3 2-6 0z', '#FFF3D3', LETTER[1], 2.6) + heart(35, 20, .62);
  const mailbox = () => R(33, 84, 18, 50, 4, ...WOOD) + P('M4 32Q4 4 42 4t38 28v50q0 7-7 7H11q-7 0-7-7z', '#FFC94F', '#C98A1E') + LN('M14 32Q16 14 38 14', '#FFF1B8', 4) + R(16, 34, 52, 10, 5, '#8A5524', '#6E4218', 2);
  const posted = (x, y) => at(P('M0 0h44v22q0 4-4 4H4q-4 0-4-4z', ...LETTER) + LN('M2 24l14-15M42 24L28 9', '#E5CFA3', 2.4) + heart(22, 3, .5), x, y);
  /* The rabbit puts a letter into the box. */
  const sendletter = () => at(mailbox(), 104, 12) + posted(124, 52) + put('rabbit', 0, 18, 1) + LIMB('M72 114Q98 116 120 84', '#FFFAF8', '#D9B2B6', 10);
  const BAT = ['#C9B9F6', '#7A62C0'], WING = ['#A491E3', '#6A52B0'];
  const batwing = () => P('M72 64Q60 22 5 12q13 18 7 42 14-7 25 4 2 13-1 20 17-7 36 6z', ...WING) + LN('M12 54Q36 34 60 44M37 58q14-10 26-8', '#8A75CF', 2.6);
  const BATFACE = {
    happy: () => eyes(85, 57, 11.5, 6) + cheeks(85, 67, 20, 5) + grin(85, 66, 7) + P('M79 66.500l2 5 2.500-4.500zM91 66.500l-2 5-2.500-4.500z', '#fff'),
    sad: () => eyes(85, 60, 11.5, 5.6) + LN('M68 50l11-5M102 50l-11-5', '#5B4790', 3) + cheeks(85, 70, 20, 5) + LN('M79 77q6-7 12 0', '#8A4248', 2.6) + drops([[69, 66], [101, 66]], .74),
    shut: () => LN('M67 58q6 6 12 0M91 58q6 6 12 0', '#5B4790', 3) + cheeks(85, 67, 20, 5) + smile(85, 67, 4)
  };
  /* w: how far the wings spread. With short wings the face is large, for a question about how the bat feels. */
  const bat = (mood = 'happy', w = 1) => A('flap', at(batwing(), 72 - 72 * w, 60 - 60 * w, w), '100% 60%') + A('flap', at(batwing(), 98 + 72 * w, 60 - 60 * w, w, true), '0% 60%') + LN('M76 98v8M94 98v8', BAT[1], 5) + P('M64 46Q55 22 62 10q15 7 19 24z', ...BAT) + P('M65 34q-3-9-1-14 6 3 9 10z', '#FFC4CF') + P('M106 46q9-24 2-36-15 7-19 24z', ...BAT) + P('M105 34q3-9 1-14-6 3-9 10z', '#FFC4CF')
    + A('breathe', O(85, 66, 30, 34, ...BAT) + O(85, 84, 17, 12, '#EFE8FE')) + BATFACE[mood]();
  const batletter = () => at(bat(), 4, 0) + at(letter(), 57, 88, .92) + heart(14, 92, .7) + heart(162, 88, .55);
  /* Asleep, hanging by its feet with the wings folded. The feet lie at (34, 0). */
  const napbat = () => A('swing', turn(LN('M28 92v10M40 92v10', BAT[1], 5) + O(34, 60, 25, 34, ...BAT) + P('M14 34Q-4 56 8 80q8 14 26 16Q24 66 30 40z', ...WING) + P('M54 34q18 22 6 46-8 14-26 16 10-30 4-56z', ...WING) + P('M16 18Q8 2 16-8q12 6 15 18z', ...BAT) + P('M52 18q8-16 0-26-12 6-15 18z', ...BAT) + O(34, 26, 24, 22, ...BAT) + LN('M19 26q6 6 11 0M38 26q6 6 11 0', '#5B4790', 3) + cheeks(34, 34, 16, 4.6) + smile(34, 33, 4), 180, 34, 51), '50% 0%');
  const zz = (x, y, s = 1) => at(A('steam', LN('M0 0h11L0 13h11M16-16h9l-9 10h9', '#7F95BE', 3.6), '50% 100%'), x, y, s);
  const bigmount = () => P('M6 172L84 28q14-20 28 0l28 50 14-22q10-14 20 0l56 116z', '#A9D8C4', '#5C9E8C') + P('M66 60l18-32q14-20 28 0l18 32-14 9-16-11-16 12z', '#fff', '#5C9E8C', 2.6);
  const batsleep = () => bigmount() + P('M50 172q-6-108 52-110t54 110z', '#A9B7DB', '#5B6F9E') + P('M60 172q-4-98 42-100t44 100z', '#7F91BF') + at(napbat(), 71, 72, .86) + zz(174, 96, 1);
  /* Swimming: the water hides the legs. */
  const CAP = P('M17 45Q12-1 50-1t33 46q-33-13-66 0z', '#FF9A85', '#CB5A4A') + LN('M50 1v36', '#fff', 5);
  const RING = P('M8 98q44 30 88 0 10 26-10 34-34 12-68 0-20-8-10-34z', '#FFE588', '#D99A1B') + P('M28 107q10 5 18 6l-2 24q-10-1-20-5zM76 107q-10 5-18 6l2 24q10-1 20-5z', '#FF9FBB', '#D9577F', 2.4);
  const swimmer = () => Art.cast.kid({ hat: CAP, arms: [['M35 85q-18 6-30-2', 4, 82], ['M65 85q18 6 30-2', 96, 82]] }) + RING;
  const water = (x, y, rx, ry) => O(x, y, rx, ry, '#9ADCF5', '#5FB7E0');
  const ripples = (...list) => list.map(([x, y]) => LN(`M${x} ${y}q9-8 18 0t18 0`, '#fff', 4)).join('');
  const front = (x, y, w, h) => P(`M${x} ${y}q${w / 8}-9 ${w / 4} 0t${w / 4} 0 ${w / 4} 0 ${w / 4} 0q0 ${h}-${w / 2} ${h}T${x} ${y}z`, '#9ADCF5', '#5FB7E0');
  const swimkid = () => water(82, 116, 78, 26) + A('bob', at(swimmer(), 30, 0)) + front(6, 122, 152, 24) + ripples([20, 134], [104, 136]) + splash(8, 102) + splash(136, 104);
  const swimdad = () => water(124, 112, 120, 34) + A('bob', at(Art.cast.dad({ arms: [['M35 85q-18 6-30-2', 4, 82], ['M65 85q18 2 30-6', 96, 78]] }), 18, 6, .98)) + A('bob', at(swimmer(), 124, 10, .9)) + front(6, 118, 236, 34) + ripples([24, 132], [104, 138], [186, 132]) + splash(4, 100) + splash(218, 100);
  const car = () => P('M6 34q0-10 12-12l8-14q3-6 10-6h24q7 0 10 6l8 14q14 2 14 14v10H6z', '#FF9A85', '#CB5A4A') + P('M30 21l5-9q1-3 5-3h7v12zM53 9h7q4 0 5 3l5 9H53z', '#E4F5FE', '#CB5A4A', 2.4) + C(26, 47, 10, '#7A86A8', '#525C7C') + C(72, 47, 10, '#7A86A8', '#525C7C') + C(26, 47, 3.6, '#fff') + C(72, 47, 3.6, '#fff') + C(88, 34, 3, '#FFE588');
  const toys = () => put('teddy', 32, 0, .74) + at(put('kite', 0, 0, .5), 108, -2) + at(put('boaticon', 0, 0, .5), 4, 26) + P('M10 74h140l-9 58q-1 8-9 8H28q-8 0-9-8z', '#8CCBF3', '#3F8DBF') + R(4, 66, 152, 15, 7, '#BFE6FA', '#3F8DBF') + at(put('star', 0, 0, .42), 60, 90) + ball(20, 130, .96) + at(car(), 84, 100, .78);
  const bag = () => LN('M34 52V30q0-22 24-22t24 22v22', '#C97A34', 9) + LN('M34 52V30q0-22 24-22t24 22v22', '#FFC98F', 3.6) + P('M16 44h84l9 78q1 10-9 10H16q-10 0-9-10z', '#FFB067', '#D97A30') + P('M16 44h84l2 16H14z', '#FFC98F', '#D97A30', 2.6) + R(33, 66, 50, 46, 9, '#FFF3DC', '#D97A30', 2.6) + face(58, 88, 1.15) + C(26, 52, 2.6, '#FFF3DC') + C(90, 52, 2.6, '#FFF3DC');
  /* A close-up: the finger shows the nose. */
  const nose = () => O(12, 72, 11, 13, '#FFD3B4', '#D79C7B') + O(120, 72, 11, 13, '#FFD3B4', '#D79C7B') + O(66, 68, 54, 54, '#FFE2CA', '#D79C7B') + P('M12 62Q8 8 66 6t54 56q-10-18-26-24-12 12-32 10-18 0-28-8-14 8-22 22z', '#5A4038', '#3E2A25', 2.6) + eyes(66, 64, 24, 7) + cheeks(66, 86, 36, 8) + LN('M56 103q10 9 20 0', '#8A4248', 3) + O(66, 82, 14, 12, '#FF8FA0', '#D9577F') + O(61, 78, 4, 3, '#FFD0D8') + LN('M43 78l-7-3M46 91l-6 4M66 62v-7', '#FFB52E', 4) + LIMB('M134 124Q104 118 82 93', '#FFE2CA', '#D79C7B', 11) + LIMB('M137 116l-9 14', '#FF9FBB', '#D9577F', 15);
  const tallbloom = (x, y, h, s = 1) => LN(`M${x} ${y}q-6 ${h / 2} 0 ${h}`, LEAFY[1], 5) + blade(`M${x - 2} ${y + h * .62}q-20 0-24-16 20-2 24 16z`) + blade(`M${x - 2} ${y + h * .72}q18-2 22-18-18 0-22 18z`) + A('sway', bloom(x, y, s, '#FF9FBB', '#D9577F'), '50% 90%');
  const scent = (x, y, s = 1) => at(A('steam', LN('M0 0q7-6 0-12t0-12M12-4q7-6 0-12t0-12', '#FFB0C6', 3.8), '50% 100%'), x, y, s);
  const sniffer = () => Art.cast.girl({ shut: true, open: false, arms: [['M35 85q-12 6-14 18', 20, 105], ['M65 85q12 10 24 8', 91, 92]] });
  const sniffgirl = () => turn(sniffer(), 5, 52, 140) + tallbloom(104, 76, 66, 1.05) + scent(86, 46, .9);
  const sniffvoi = () => P('M0 150Q50 96 130 104T260 150z', '#C6EBAE', '#7DBB63') + tallbloom(48, 62, 62, 1.1) + at(picker('', 'M47 57Q34 90 4 76T-34 44'), 112, 26, 1.05) + scent(56, 32, .9) + put('tuft', 214, 112, .5);
  const fallleaf = () => LN('M4 12Q40 24 74 8', '#A86B32', 9) + LN('M4 12Q40 24 74 8', '#E3A768', 4) + blade('M34 16Q14 20 10 42q24 0 24-26z', '#FFD468') + blade('M62 12Q74-4 96 2 90 22 62 12z', '#FFD468') + LN('M84 26q26 6 12 22M22 74q-14 12-2 28M128 66q12 14 2 30', '#A9C9DD', 4.4) + turn(P('M20 120q16-14 34 0-16 16-34 0z', '#FFD468', '#D9921B', 2.6) + LN('M54 120h8', '#D9921B', 3), -8, 36, 120)
    + A('swing', at(turn(P('M70 44Q118 54 112 102 108 128 74 130 34 130 34 98q2-40 36-54z', '#FFB067', '#D9762A') + LN('M70 46Q66 26 78 20', '#D9762A', 5) + LN('M71 52q4 34 2 70M72 82q-16-2-24-12M74 82q16-4 22-16M73 106q-14 0-24-8M74 106q14-2 24-10', '#F08E44', 3) + face(72, 92, 1.2), 14, 72, 88), 22, 34, .76), '50% 0%');
  const hills = () => at(bigmount(), 18, -18, .82) + face(98, 66, 1.05) + P('M0 146Q22 88 70 92q32 4 48 28 24-44 66-42 40 6 46 68z', '#BFE9A6', '#6DB35E') + P('M0 146q40-34 92-26t74 26z', '#A5DE8C', '#6DB35E') + put('tree', 164, 62, .4) + put('tuft', 34, 112, .5) + put('tuft', 122, 118, .4);
  const turtlebag = () => put('turtle', 78, 10, 1.02) + at(bag(), 2, 32, .66) + spark(14, 24, .9) + spark(76, 14, .7) + spark(6, 60, .6);
  const POSTCAP = P('M20 34Q20 4 50 4t30 30q-30-12-60 0z', '#FFC94F', '#C98A1E') + P('M22 33q28-11 56 0-6 9-28 9t-28-9z', '#A86B32', '#7E5430', 2.6) + C(50, 17, 5, '#fff', '#C98A1E', 2.4);
  /* At the post office: mum hands her parcel over the counter. */
  const sendparcel = () => put('mum', 0, 6, 1) + at(Art.cast.dad({ hat: POSTCAP, top: ['#FFDD7E', '#C98A1E'], trim: LN('M50 82v26', '#C98A1E', 2.4), arms: [['M35 85q-14 4-20 8', 12, 92], ['M65 85q12 6 14 18', 80, 105]] }), 140, 0) + at(parcel(), 88, 38, .5) + R(84, 98, 152, 14, 6, '#F2C583', WOOD[1]) + R(92, 112, 136, 40, 6, ...WOOD) + at(letter(), 138, 116, .62);
  const turtlepost = () => water(94, 104, 90, 24) + A('bob', put('turtle', 26, 6, 1.02) + turn(at(letter(), 82, 4, .72), 8, 100, 20)) + front(12, 104, 164, 22) + ripples([30, 116], [116, 116]) + splash(4, 92);

  /* The letter for the bat: the rabbit posts it, the turtle swims over with it, the bat waits on the other side. */
  const postlake = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 20, 14, .6)}${A('drift', put('cloud', 120, 26, .56))}${A('drift', put('cloud', 520, 14, .5))}
    ${P('M380 214L470 92q12-14 24 0l106 122z', '#BFE3D6')}${who('núi', at(bigmount(), 172, 8, 1.12) + face(292, 122, 1.5))}
    ${P('M0 206Q80 150 200 182t200 0 200 0v178H0z', '#CDEEB6')}${P('M0 240Q140 200 300 214T600 220v140H0z', '#B0E29A')}
    ${water(328, 278, 150, 52)}${ripples([194, 270], [404, 262], [300, 318])}
    ${who('thỏ', who('gửi thư', at(sendletter(), 12, 126, 1.04)))}${who('túi', at(bag(), 62, 256, .6))}
    ${who('rùa', who('bơi', A('bob', at(put('turtle', 0, 0, .98, true) + turn(at(letter(), 24, -4, .62), -8, 44, 10), 246, 204)) + P('M236 290q18-9 36 0t36 0 36 0 36 0q-10 24-72 24t-72-24z', '#9ADCF5') + LN('M236 290q18-9 36 0t36 0 36 0 36 0', '#5FB7E0', 4) + splash(222, 288)))}
    ${who('dơi', at(bat(), 404, 58, 1.08))}${who('bé', who('ngửi hoa', at(sniffgirl(), 462, 200, .98)))}
    ${put('tuft', 6, 312, .8)}${put('daisy', 146, 304, .5)}${put('tuft', 410, 322, .7)}${put('cloverpatch', 548, 176, .5)}${put('tuft', 218, 330, .5)}`;
  Object.assign(Art.stage, { postlake });

  /* ---------- ay, ây, uy ---------- */
  const plane = () => P('M84 44L62 12h18l34 32z', '#BFE6FA', '#3F8DBF') + P('M10 16h16l22 28-26 6z', '#FF9FBB', '#D9577F') + P('M12 46q28-10 60-10h50q38 2 40 26-4 22-44 22H70Q28 80 12 46z', '#fff', '#3F8DBF') + P('M20 57q26 8 60 8h80q-6 19-42 19H70Q38 82 20 57z', '#CDEBFB') + P('M124 38q22 2 32 14h-28q-6-6-4-14z', '#8CCBF3', '#3F8DBF', 2.6)
    + [56, 76, 96].map(x => C(x, 52, 6, '#8CCBF3', '#3F8DBF', 2.6)).join('') + face(134, 66, 1) + P('M66 66h32l-28 34H52z', '#FF9FBB', '#D9577F');
  const stitch = (x, y, r) => C(x, y, r, '#FF7F70', '#C9443F', r > 12 ? 3.4 : 2.4) + (r > 5 ? C(x, y, r * .7, 'none', '#FFB0A6', r * .1) : '') + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => C(x + a * r * .25, y + b * r * .25, r * .13, '#A93F33')).join('');
  const button = () => stitch(76, 38, 30).replaceAll('#FF7F70', '#FFD468').replaceAll('#C9443F', '#D99A1B').replaceAll('#FFB0A6', '#FFF1B8').replaceAll('#A93F33', '#A86B32') + stitch(50, 66, 44);
  /* A dress with n red buttons; its top edge is the collar. */
  const dress = (n = 2) => P('M36 22L8 40l12 22 18-10zM80 22l28 18-12 22-18-10z', '#FFE588', '#D99A1B') + P('M34 20q24 12 48 0l4 42q14 26 22 58-50 20-100 0 8-32 22-58z', '#FFE588', '#D99A1B') + LN('M32 64q26 9 52 0', '#D99A1B', 3) + P('M8 120q50 20 100 0l-3-13q-47 18-94 0z', '#FF9FBB', '#D9577F', 2.6) + P('M34 20q4 14 24 12 20 2 24-12-4-8-10-8-4 8-14 8t-14-8q-6 0-10 8z', '#fff', '#D99A1B', 2.6)
    + [[30, 92], [86, 92], [44, 104], [72, 104]].map(([x, y]) => C(x, y, 3.4, '#fff')).join('') + (n === 1 ? [58] : n === 2 ? [46, 82] : [44, 70, 96]).map(y => stitch(58, y, 9.5)).join('');
  const FINGERS = ['M34 70V30', 'M50 64V16', 'M66 64V18', 'M82 70V34', 'M34 96Q16 88 8 70'];
  const hand = () => P('M30 116h54l4 24H26z', '#FF9FBB', '#D9577F') + FINGERS.map(d => LN(d, '#D79C7B', 21)).join('') + R(25, 58, 66, 62, 24, '#FFE2CA', '#D79C7B') + FINGERS.map(d => LN(d, '#FFE2CA', 15.500)).join('') + face(58, 90, 1.2);
  const grip = (x, y, deg) => turn(R(x - 7, y, 14, 40, 6, '#FF8A80', '#CB4A55') + LN(`M${x - 6} ${y + 12}h12M${x - 6} ${y + 22}h12`, '#FFC9B8', 3), deg, x, y);
  const roped = d => LN(d, '#C98A1E', 9) + LN(d, '#FFD468', 4.6);
  const rope = () => roped('M22 48Q20 8 58 10t42 42q0 44-40 46T22 66q0-28 34-30t38 32q-6 40 22 42') + grip(22, 44, 14) + grip(114, 106, -64);
  /* A thick row of bamboo, w wide; the leaves bend over at the top. */
  const culm = (x, y, h, lean, c) => turn(R(x - 6, y, 12, h, 5, c, '#5C9E55', 2.6) + Array.from({ length: Math.floor(h / 30) }, (_, i) => LN(`M${x - 6} ${y + 24 + i * 30}h12`, '#5C9E55', 3)).join(''), lean, x, y + h);
  const spray = (x, y, s = 1, flip) => at(blade('M0 0Q18-14 40-8 24 8 0 0z') + blade('M0 0q6-22 26-28 2 22-26 28z', '#A6E39B') + blade('M0 0q20 4 28 24-24-2-28-24z', '#A6E39B'), x, y, s, flip);
  const hedge = () => P('M4 150q100-26 212 0z', '#A5DE8C', '#6DB35E') + A('sway', fluff([[34, 44, 26], [70, 28, 28], [112, 22, 30], [152, 28, 28], [188, 46, 25], [92, 50, 26], [136, 52, 26]], '#9BD98A', '#57A85B', 5) + [[24, 38, 104, -7], [48, 26, 118, -5], [72, 36, 110, -3], [96, 20, 126, -1], [120, 32, 114, 1], [144, 22, 124, 3], [168, 34, 112, 5], [194, 42, 100, 7]].map(([x, y, h, l], i) => culm(x, y, h, l, i % 2 ? '#A9DC8C' : '#C2E8A8')).join('')
    + [[20, 46, .9, 1], [44, 34, 1, 1], [66, 22, 1, 1], [104, 20, 1.05], [140, 24, 1], [170, 36, 1], [192, 52, .9], [84, 58, .8, 1], [126, 62, .8], [156, 72, .7], [50, 76, .7, 1], [100, 90, .7]].map(([x, y, s, f]) => spray(x, y, s, f)).join(''), '50% 100%');
  const SAILCAP = C(50, -1, 6, '#FF8A80', '#CB4A55') + P('M13 19Q15 2 50 2t37 17q-4 10-12 10H25q-8 0-12-10z', '#fff', '#7FA6C4') + R(20, 21, 60, 12, 6, '#3F8DBF', '#2F6E99', 2.6);
  const SAILTOP = LN('M31 96q19 6 38 0M28 105q22 7 44 0', '#3F8DBF', 4.4) + P('M35 80l15 10 15-10 4 7-19 13-19-13z', '#3F8DBF', '#2F6E99', 2.6) + P('M50 98l-7 11 7-3 7 3z', '#FF8A80', '#CB4A55', 2.4) + C(50, 98, 3.4, '#FF8A80', '#CB4A55', 2.4);
  const sailor = () => Art.cast.dad({ top: ['#fff', '#7FA6C4'], legs: ['#fff', '#7FA6C4'], shoe: '#3F8DBF', trim: SAILTOP, hat: SAILCAP, open: true });
  const seawave = (x, y, n) => LN(`M${x} ${y}q12-9 24 0${'t24 0'.repeat(n)}`, '#fff', 4.4);
  const ship = () => LN('M206 88V22', WOOD[1], 6) + A('wave', P('M206 22h-38l10 12-10 12h38z', '#FF8A80', '#CB4A55'), '100% 50%') + P('M150 96V66h44v30z', '#fff', '#3F8DBF') + C(172, 80, 8, '#BFE6FA', '#3F8DBF', 2.6) + at(sailor(), 34, -20, 1) + P('M8 92h226l-22 56H34z', '#8CCBF3', '#3F8DBF') + P('M8 92h226l-5 14H13z', '#fff', '#3F8DBF', 2.6) + [70, 120, 170].map(x => C(x, 124, 7, '#fff', '#3F8DBF', 2.6)).join('') + P('M0 142q15-10 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v24H0z', '#9ADCF5') + seawave(0, 142, 9) + seawave(14, 156, 7);
  const rooster = () => A('sway', LN('M104 82Q146 84 148 40', '#3F8DBF', 17) + LN('M104 82Q146 84 148 40', '#8CCBF3', 11) + LN('M102 76Q132 66 130 26', '#3E9A50', 17) + LN('M102 76Q132 66 130 26', '#8FD98A', 11) + LN('M98 70Q116 54 110 22', '#CB4A55', 17) + LN('M98 70Q116 54 110 22', '#FF9A85', 11), '0% 100%') + LN('M68 116v18m-9 3l9-3 9 3M90 114v20m-9 3l9-3 9 3', '#EE9A3C', 5)
    + P('M52 40q14-8 26 2 4 22 28 26 14 6 10 26-8 24-38 24-30-2-34-32-2-26 8-46z', '#FFB067', '#C9702E') + A('flap', P('M70 80q22-8 38 6-8 22-28 18-14-6-10-24z', '#FF9A6B', '#C9702E'), '0% 20%') + P('M44 58q-12-12-8-26 8-16 24-14 18 4 20 22 2 10 8 18-6 8-14 4-4 8-12 4-6 6-18-8z', '#FFE588', '#D99A1B') + P('M42 20Q34 4 46 6 50-6 58 4 68-4 70 8 80 6 76 20 62 14 42 20z', '#FF7F8E', '#CB4A66')
    + P('M37 30L12 16q2 14 22 24z', '#FFB04D', '#D97A1E', 2.6) + P('M36 40L14 44q8 10 24 4z', '#FFB04D', '#D97A1E', 2.6) + O(44, 58, 6, 10, '#FF7F8E', '#CB4A66', 2.6) + LN('M50 32q5-6 10 0', '#3A2C32', 3.4) + O(62, 42, 5, 3.4, '#FFB0A0');
  const crowing = (x, y, s = 1) => at(A('twinkle', LN('M0-2q-10-12 0-24M-12 6q-16-20 0-40', '#FF9FBB', 5), '100% 50%'), x, y, s);
  const cock = () => crowing(20, 34) + at(rooster(), 16, 8);
  /* A stork on its way to the nest, where two little ones wait. */
  const flyer = () => LN('M62 62L12 74M64 68L20 84', '#FF9F4F', 5) + A('flap', P('M92 46Q104 16 80 0q-14 26-8 50z', '#E4EDF4', '#93AEC2'), '50% 100%') + P('M50 60q10-22 42-21 26 0 36 12-12 27-44 26-28 0-34-17z', '#fff', '#93AEC2') + LIMB('M118 54Q142 54 150 38', '#fff', '#93AEC2', 13) + P('M166 26l30 9-29 8z', '#FFB04D', '#D97A1E') + C(154, 33, 15, '#fff', '#93AEC2') + P('M146 19q-12-6-16 4 8-1 11 5z', '#7C8CAB', '#566583', 2.4) + Pen.eye(159, 31, 5.2) + O(153, 40, 4.6, 3, '#FFB0BC')
    + A('flap', P('M86 56Q82 18 40 6q-10 34 22 54 16 8 24-4z', '#fff', '#93AEC2') + P('M40 6q-7 22 8 42l20-18Q58 12 40 6z', '#7C8CAB', '#566583', 2.6), '80% 100%');
  const chick = (x, y) => at(C(0, 0, 11, '#fff', '#93AEC2', 2.6) + P('M-9-3l-13 1 12 6z', '#FFB04D', '#D97A1E', 2.2) + Pen.eye(-3, -2, 3.4) + O(2, 4, 3, 2, '#FFB0BC'), x, y);
  const nesthome = () => at(flyer(), 0, 4) + P('M208 156l4-44h10l4 44z', ...WOOD) + blade('M222 138q22-14 36 0-14 16-36 0z') + chick(204, 84) + chick(228, 80) + P('M182 90h68q-4 28-34 28t-34-28z', '#E3A768', '#A86B32') + LN('M190 98l22 6M206 94l28 12M244 94l-26 10M200 110l28-4', '#A86B32', 2.6);
  const palmtree = () => at(P('M20 250q50-26 116 0z', '#A5DE8C', '#6DB35E') + palm() + [[70, 92], [100, 96], [86, 112]].map(([x, y]) => nut(x, y)).join(''), 0, 0, .66);
  const planecloud = () => put('cloud', 0, 6, .7) + A('bob', at(plane(), 48, 26, .92)) + put('cloud', 122, 92, .56) + put('cloud', 178, 6, .42) + LN('M20 72h22M10 58h24', '#BFD6E6', 4);
  const lid = (x, y, deg) => turn(at(C(70, 12, 8, '#FFD34D', '#D99A1B') + P('M20 46q4-28 50-28t50 28z', '#FFC3BD', RED[1]) + LN('M38 36q8-9 22-10', '#fff', 4), x, y, .9), deg, x + 63, y + 20);
  const coverpot = () => at(ricepot(), 96, 56, .92) + at(Art.cast.mum({ arms: [['M35 85q-12 6-14 18', 20, 105], ['M65 85q34-14 62-46', 128, 38]] }), 0, 12) + lid(98, 26, -14);
  /* The girl skips: the rope is over her head, her feet are off the ground. */
  const skipper = () => O(84, 184, 36, 6, '#8CC77D') + LN('M35 119C-30-28 200-28 135 119', '#C98A1E', 8) + LN('M35 119C-30-28 200-28 135 119', '#FFD468', 4) + at(Art.cast.girl({ arms: [['M35 85q-12 10-22 12', 12, 98], ['M65 85q12 10 22 12', 88, 98]] }), 34, 22) + turn(R(36, 115, 12, 25, 5, '#FF8A80', '#CB4A55', 2.6), -43, 42, 127) + turn(R(124, 115, 12, 25, 5, '#FF8A80', '#CB4A55', 2.6), 43, 130, 127);
  const ballgirl = () => at(Art.cast.girl({ arms: [['M35 85q-14-2-20-14', 14, 68], ['M65 85q14-2 20-14', 86, 68]] }), 0, 44) + A('bob', ball(54, 24, 1.05));
  /* Grandma at her sewing: the needle in her hand draws the red thread out of the dress on its stand. */
  const stand = () => LN('M58 126v44M36 172h44', WOOD[1], 7) + C(58, 8, 8, '#F2C583', '#A86B32') + LN('M58 14v10', WOOD[1], 7);
  const sewgran = () => at(stand() + dress(2), 104, 2, 1) + at(Art.cast.grandma({ arms: [['M35 85q-12 6-14 18', 20, 105], ['M65 85q14 2 24-8', 92, 76]] }), 0, 22) + LN('M104 88q8 22 24 10t20-12', '#C9443F', 2.8) + LN('M92 100l16-18', '#8492A8', 3.4);
  const buttontray = () => P('M4 34h104l-10 26H14z', ...WOOD) + O(56, 34, 54, 13, '#F2C583', '#A86B32') + stitch(34, 26, 15) + stitch(62, 22, 17) + stitch(86, 28, 13);

  /* By the bamboo hedge: grandma sews, the girl skips. Everything that is named has "ay", "ây" or "uy" in it. */
  const sewyard = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 408, 4, .52)}${who('máy bay', who('bay', A('bob', turn(at(plane(), 48, 20, .84), -6, 120, 60))))}${LN('M8 92h30M18 76h22', '#fff', 5)}
    ${who('mây', put('cloud', 256, 14, .92) + face(312, 58, 1.35))}
    ${P('M0 204Q150 168 320 188T600 182v178H0z', '#CDEEB6')}${who('lũy tre', who('tre', at(hedge(), 380, 62, 1)))}${P('M0 246Q160 206 330 224T600 210v150H0z', '#B0E29A')}
    ${at(crownTree(), -62, 102, .8)}
    ${who('váy', at(stand() + dress(2), 206, 122, 1.02))}${who('bà', at(Art.cast.grandma({ arms: [['M35 85q-12 6-14 18', 20, 105], ['M65 85q14 2 24-8', 92, 76]] }), 100, 140, 1.04))}
    ${LN('M208 210q10 20 26 12t24-8', '#C9443F', 3)}${LN('M195 224l16-19', '#8492A8', 3.6)}
    ${P('M22 268h176l14 24H8z', '#FFFDF6', '#D3B98C')}${P('M8 292h204v34q-17 13-34 0-17 13-34 0-17 13-34 0-17 13-34 0-17 13-34 0-17 13-34 0z', '#FF9FBB', '#D9577F')}${who('khuy', at(buttontray(), 46, 218, 1))}
    ${who('bé', who('nhảy dây', who('dây', at(skipper(), 346, 142, 1.02))))}
    ${put('daisy', 262, 304, .54)}${put('tuft', 300, 318, .7)}${put('tuft', 536, 318, .8)}${put('cloverpatch', 540, 232, .56)}`;
  Object.assign(Art.stage, { sewyard });

  Art.add({
    sugarcane: [120, 142, cane], spoon: [84, 126, spoon], plate: [132, 96, () => dish(face(66, 54, 1.1))], notebook: [104, 120, notebook], speaker: [114, 120, speaker], tower: [142, 160, () => at(tower(), 0, 6)], key: [124, 104, key], vase: [114, 158, () => at(vase(), 0, 8)],
    caneplate: [132, 96, () => dish(bite(26, 46, -8) + bite(76, 46, 10) + bite(50, 52, 2) + bite(38, 32, 6) + bite(66, 32, -10) + bite(52, 20, 0))],
    spoonplate: [132, 108, spoonplate], pineapplestall: [272, 154, market], painter: [240, 176, painter], canegift: [276, 164, gift], homekey: [190, 160, homekey],
    crab: [146, 110, () => at(crab(), 3, 0)], chopsticks: [132, 122, sticks], tomato: [104, 100, tomato], watermelon: [150, 114, watermelon], coconut: [130, 112, coconut], pineapple: [100, 130, pineapple], horse: [136, 122, horse],
    tomatoplate: [132, 100, () => at(dish(), 0, 6) + at(tomato(), 16, 18, .48) + at(tomato(), 66, 18, .48) + at(tomato(), 41, 0, .5)],
    heavyrain: [160, 144, storm], rainkid: [160, 196, rainkid], playmates: [262, 142, playmates], wagon: [272, 156, wagon],
    whistle: [122, 128, whistle], guava: [128, 106, guava], stickyrice: [144, 116, ricedish], bottle: [72, 142, () => at(bottle(), 0, 1)], parcel: [132, 122, parcel], pillow: [144, 106, () => at(pillow(), 0, 1)],
    pot: [150, 120, () => at(lidpot(), 5, 0)], ricepot: [150, 120, () => at(ricepot(), 5, 0)], tileroof: [192, 154, roof],
    guavapick: [252, 184, guavapick], elephantpick: [154, 150, () => at(picker(pear(3, -16, .56)), 20, 39, 1)], henpot: [216, 158, henpot], presents: [250, 156, presents], whistlegirl: [272, 150, whistlegirl],
    letter: [70, 50, letter], sendletter: [190, 150, sendletter], bat: [170, 112, () => at(bat(), 0, 2)], batletter: [178, 138, batletter], bathappy: [118, 108, () => at(bat('happy', .62), -26, -2)], batsad: [118, 108, () => at(bat('sad', .62), -26, -2)], batshut: [118, 108, () => at(bat('shut', .62), -26, -2)], batsleep: [236, 176, batsleep],
    swimkid: [166, 150, swimkid], swimdad: [250, 158, swimdad], toys: [166, 154, toys], bag: [116, 136, bag], nose: [146, 134, nose], sniffgirl: [138, 152, sniffgirl], sniffvoi: [262, 152, sniffvoi],
    fallleaf: [140, 136, fallleaf], hills: [232, 148, hills], turtlebag: [212, 124, turtlebag], sendparcel: [246, 156, sendparcel], turtlepost: [190, 130, turtlepost],
    plane: [172, 108, () => at(plane(), 2, 2)], planecloud: [236, 142, planecloud], button: [112, 116, () => at(button(), 0, 2)], dress: [116, 142, () => dress(2)], dressone: [116, 142, () => dress(1)], dressthree: [116, 142, () => dress(3)], hand: [104, 146, hand], rope: [152, 134, rope],
    cloudsmile: [116, 80, () => put('cloud', 0, 0, .98) + face(58, 44, 1.35)], hedge: [248, 156, () => at(hedge(), 16, 0)], sailor: [104, 150, () => at(sailor(), 0, 4)], ship: [246, 180, () => at(ship(), 0, 12)], cock: [186, 150, () => at(cock(), 6, 0)], nesthome: [264, 156, nesthome], palmtree: [118, 166, palmtree],
    coverpot: [240, 172, coverpot], skipgirl: [170, 194, skipper], ballgirl: [108, 192, ballgirl], sewgran: [216, 178, sewgran],
  });
})();
