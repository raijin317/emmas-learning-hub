/* Pictures for the spelling lessons 6 to 10. The rules are those of spelling.js: one picture for exactly one word or sentence, and a scene for every lesson. */
import { Art, Pen } from './art.js';

(() => {
  const { P, LN, C, O, R, T, LIMB, A, at, eyes, cheeks, smile, grin, face, fluff, turn, who, wall, WOOD, LEAFY, STEEL } = Pen, put = Art.put;
  const PUFF = [[30, 44, 19], [54, 32, 25], [82, 38, 21], [98, 50, 14], [62, 50, 20]];
  const blade = (d, c = LEAFY[0]) => P(d, c, LEAFY[1], 2.6);
  const bloom = (x, y, s, c, l, mid = '#FFD34D') => at([0, 72, 144, 216, 288].map(d => turn(P('M0-3Q-15-12-9-27 0-33 9-27 15-12 0-3z', c, l, 2.6), d, 0, 0)).join('') + C(0, 0, 7, mid, l, 2.2), x, y, s);
  const spark = (x, y, s = 1) => at(A('twinkle', P('M0-11Q2-2 11 0 2 2 0 11-2 2-11 0-2-2 0-11z', '#FFE588', '#E5B437', 2), '50% 50%'), x, y, s);
  const water = (x, y, rx, ry) => O(x, y, rx, ry, '#9ADCF5', '#5FB7E0');
  const ripples = (...list) => list.map(([x, y]) => LN(`M${x} ${y}q9-8 18 0t18 0`, '#fff', 4)).join('');
  const splash = (x, y) => LN(`M${x} ${y}q-4-10-12-12M${x + 8} ${y - 3}q0-10 4-16M${x + 16} ${y}q6-8 14-8`, '#5FB7E0', 4);
  const steam = (x, y) => A('steam', LN(`M${x} ${y}q-7-7 0-14t0-13M${x + 20} ${y - 4}q-7-7 0-14t0-13`, '#C6D6E4', 4.4), '50% 100%');
  const lawn = (y, far = '#CDEEB6', near = '#B0E29A') => P(`M0 ${y}Q150 ${y - 44} 320 ${y - 18}T600 ${y - 16}V360H0z`, far) + P(`M0 ${y + 36}Q170 ${y - 4} 340 ${y + 12}T600 ${y + 8}V360H0z`, near);
  /* Arms for people and for the animals below: [path, hand x, hand y]. */
  const LOW = ['M35 85q-12 6-14 18', 20, 105], LOWR = ['M65 85q12 6 14 18', 80, 105], UP = ['M65 85q12-3 17-16', 83, 66], OUT = ['M65 85q14 4 26-3', 92, 81], OUTL = ['M35 85q-14 4-26-3', 8, 81];
  const person = (name, more, x = 0, y = 0, s = 1, flip) => at(Art.cast[name](more), flip ? x + 104 * s : x, y, s, flip);

  /* ---------- animals that stand up like people: 104 x 146, the same arms, hands and hats fit them ---------- */
  const beast = o => at(`${o.tail || ''}${LIMB('M41 104v13', o.c[0], o.c[1], 10)}${LIMB('M59 104v13', o.c[0], o.c[1], 10)}${O(38, 125, 10, 5.5, o.c[0], o.c[1], 2.6)}${O(62, 125, 10, 5.5, o.c[0], o.c[1], 2.6)}
    ${(o.arms || [LOW, UP]).map(([d, x, y]) => LIMB(d, ...(o.top || o.c), 8) + C(x, y, 6, o.c[0], o.c[1], 2.6)).join('')}${P('M34 80q16-9 32 0l8 29q-24 9-48 0z', ...(o.top || o.c))}${o.top ? '' : O(50, 98, 13, 12, o.light)}${o.trim || ''}
    ${A('nod', `${o.ears}${O(50, 47, 33, 28, ...o.c)}${o.mask || ''}${o.shut ? LN('M31 48q6 6 12 0M57 48q6 6 12 0', '#3A2C32', 3) : eyes(50, 47, 13, 5.4)}${cheeks(50, 58, 23, 5)}${o.snout}${o.hat || ''}`, '50% 95%')}`, 2, 14);
  const NOSE = (c = '#8A4248') => O(50, 56, 4, 3, c) + LN('M44 61q3 4 6 0 3 4 6 0', '#8A4248', 2.4);
  const GREY = ['#DCE1EE', '#7F8AA8'], ORANGE = ['#FFAA6B', '#C9652A'], BROWN = ['#D2A071', '#94633A'], PINK = ['#FFC9D4', '#E08399'], TAN = ['#C99F78', '#85603F'];
  const cat = more => beast({ c: GREY, light: '#fff', tail: LIMB('M68 108q30 4 24-28', ...GREY, 8), ears: P('M20 38L17 5q16 3 27 16z', ...GREY) + P('M80 38l3-33q-16 3-27 16z', ...GREY) + P('M23 28l-2-15q9 3 14 9z', '#FFC4CF') + P('M77 28l2-15q-9 3-14 9z', '#FFC4CF'), mask: LN('M50 21v10M40 23l2 8M60 23l-2 8', '#9BA5C0', 4), snout: O(50, 59, 11, 8, '#fff') + NOSE('#FF8AA3') + LN('M26 55l-13-2M26 60l-13 3M74 55l13-2M74 60l13 3', '#7F8AA8', 2.2), ...more });
  const fox = more => beast({ c: ORANGE, light: '#FFF3E4', tail: A('sway', P('M66 112q38 10 34-26-2-16-12-22-14 10-18 26-2 12-4 22z', ...ORANGE) + P('M100 86q-2-16-12-22-8 6-13 15 14-2 25 7z', '#FFF8EF', '#C9652A', 2.6), '0% 90%'), ears: P('M18 40Q8 16 14-2q20 6 30 22z', ...ORANGE) + P('M82 40q10-24 4-42-20 6-30 22z', ...ORANGE) + P('M14-2q-3 9-1 20 7-9 14-11-6-6-13-9z', '#7A4A3A') + P('M86-2q3 9 1 20-7-9-14-11 6-6 13-9z', '#7A4A3A'), mask: P('M18 50q14 0 21 5 8 6 11 19-28 1-32-24z', '#FFF8EF') + P('M82 50q-14 0-21 5-8 6-11 19 28 1 32-24z', '#FFF8EF'), snout: NOSE('#4A3430'), ...more });
  const bear = more => beast({ c: BROWN, light: '#F3DDC2', ears: C(23, 23, 11, ...BROWN) + C(77, 23, 11, ...BROWN) + C(23, 23, 5, '#F3C9A8') + C(77, 23, 5, '#F3C9A8'), snout: O(50, 59, 14, 10, '#F3DDC2') + NOSE('#5A3A2C'), ...more });
  const weasel = more => beast({ c: TAN, light: '#FFF3DF', tail: A('sway', LIMB('M66 110q32 6 32-36', ...TAN, 13) + LN('M98 82v-8', '#7A563A', 12), '0% 90%'), ears: C(25, 24, 9, ...TAN) + C(75, 24, 9, ...TAN), mask: P('M19 52q31-14 62 0-2 23-31 23T19 52z', '#FFF6E8') + P('M22 48q6-12 18-10 7 3 10 8 3-5 10-8 12-2 18 10-6 9-17 8-8-1-11-6-3 5-11 6-11 1-17-8z', '#8F6846'), snout: NOSE('#4A3430'), ...more });
  const pig = more => beast({ c: PINK, light: '#FFE6EC', ears: P('M26 30q-12-10-6-24 16 2 22 16z', '#FFB3C3', '#E08399') + P('M74 30q12-10 6-24-16 2-22 16z', '#FFB3C3', '#E08399'), snout: O(50, 58, 13, 9.5, '#FFA3B7', '#DE7089') + O(45, 58, 2.2, 3.4, '#C24F6B') + O(55, 58, 2.2, 3.4, '#C24F6B') + smile(50, 70, 4), ...more });
  Object.assign(Art.cast, { beast, cat, fox, bear, weasel, pig });
  const CONE = P('M2 33L50-12l48 45q-48 17-96 0z', '#FBE8B4', '#C79A45') + LN('M18 26q32 12 64 0M34 10q16 7 32 0', '#E5C47C', 2.6);

  /* ---------- ao, eo ---------- */
  const candy = () => turn(P('M40 44L10 20q-4 14 4 24-8 12-4 24z', '#FFE588', '#D99A1B') + P('M92 44l30-24q4 14-4 24 8 12 4 24z', '#FFE588', '#D99A1B') + LN('M38 44L18 32M38 44L18 56M94 44l20-12M94 44l20 12', '#D99A1B', 2.6) + O(66, 44, 33, 28, '#FF9FBB', '#D9577F') + LN('M48 24q-10 20 0 40M84 24q10 20 0 40', '#FFD9E4', 5) + face(66, 41, 1.15), -8, 66, 44);
  const scissors = () => P('M52 74L30 8q-14 26 8 72z', ...STEEL) + P('M58 74L80 8q14 26-8 72z', ...STEEL) + LN('M32 20q-3 20 10 46M78 20q3 20-10 46', '#fff', 3) + LN('M46 82Q30 88 26 104M64 82q16 6 20 22', '#D9577F', 13) + LN('M46 82Q30 88 26 104M64 82q16 6 20 22', '#FF9FBB', 7) + O(24, 112, 15, 18, 'none', '#D9577F', 13) + O(24, 112, 15, 18, 'none', '#FF9FBB', 7) + O(86, 112, 15, 18, 'none', '#D9577F', 13) + O(86, 112, 15, 18, 'none', '#FF9FBB', 7) + C(55, 76, 7, '#FFD34D', '#D99A1B', 2.6);
  const pad = (x, y, s, deg) => at(turn(LIMB('M0 26V8', '#C2E8A8', LEAFY[1], 13) + P('M0 8Q-22 4-20-14-12-30 0-30 12-30 20-14 22 4 0 8z', ...LEAFY) + LN('M0 4v-26', '#C6F0B0', 3), deg, 0, 26), x, y, s);
  const fern = () => pad(40, 40, .95, -38) + pad(98, 40, .95, 38) + pad(54, 30, 1, -14) + pad(86, 30, 1, 16) + LN('M70 56V30', LEAFY[1], 5) + A('sway', bloom(70, 26, .74, '#C9B4F8', '#7F5FCB') + bloom(58, 40, .5, '#DCCDFB', '#7F5FCB') + bloom(83, 42, .5, '#DCCDFB', '#7F5FCB'), '50% 100%') + pad(56, 48, .7, -30) + pad(86, 48, .7, 30);
  const ferns = () => O(70, 82, 66, 18, '#9ADCF5', '#5FB7E0') + fern() + ripples([18, 88], [84, 91]);
  const fatcat = () => LIMB('M112 104q34 0 24-32', ...GREY, 11) + A('breathe', O(74, 88, 52, 42, ...GREY) + O(74, 98, 33, 27, '#fff')) + LN('M26 82q8 2 12 8M24 96q8 0 12 4M122 82q-8 2-12 8M124 96q-8 0-12 4', '#9BA5C0', 5) + O(50, 126, 16, 8, ...GREY) + O(98, 126, 16, 8, ...GREY)
    + A('nod', P('M42 32L40 2q15 3 25 15z', ...GREY) + P('M106 32l2-30q-15 3-25 15z', ...GREY) + P('M45 22l-1-12q8 2 12 7z', '#FFC4CF') + P('M103 22l1-12q-8 2-12 7z', '#FFC4CF') + O(74, 42, 38, 29, ...GREY) + LN('M74 15v9M64 17l2 8M84 17l-2 8', '#9BA5C0', 4) + LN('M54 42q6-6 12 0M82 42q6-6 12 0', '#3A2C32', 3) + cheeks(74, 52, 26, 6) + O(74, 53, 12, 8, '#fff') + at(NOSE('#FF8AA3'), 24, -6), '50% 90%');
  const aodai = () => LN('M60 20V10q0-7 8-5', '#8492A8', 4) + LN('M34 32q26-14 52 0', '#8492A8', 5) + P('M42 108h18v50H36zM60 108h18l6 50H60z', '#fff', '#C9B79C') + P('M36 30L10 74l12 8 20-26zM84 30l26 44-12 8-20-26z', '#FF9FBB', '#D9577F') + P('M36 30q24 10 48 0l-4 34q10 34 14 68-34 12-68 0 4-34 14-68z', '#FF9FBB', '#D9577F') + P('M50 24h20v11q-10 6-20 0z', '#FFC1D3', '#D9577F', 2.6) + LN('M70 36L82 62M40 74q20 6 40 0', '#D9577F', 2.6) + bloom(48, 112, .44, '#fff', '#D9577F') + bloom(68, 126, .54, '#FFE588', '#D9921B', '#F2784B') + bloom(62, 96, .36, '#fff', '#D9577F');
  const wicker = (x, y, s, more = '') => at(LN('M8 30Q8-8 44-8t36 38', WOOD[1], 6) + more + P('M4 28h80l-10 34q-30 10-60 0z', '#F2C583', '#B9803C') + LN('M8 40h72M12 52h64', '#D59F58', 2.6), x, y, s);
  const apples = list => list.map(([x, y, s]) => put('apple', x, y, s)).join('');
  const foxapple = () => put('tree', 0, 6, 1.06) + apples([[30, 50, .2], [66, 28, .2], [100, 62, .2], [62, 84, .2]]) + at(fox({ arms: [LOW, OUT] }), 78, 24, 1) + at(cat({ arms: [LOW, OUT] }), 274, 24, 1, true) + apples([[163, 82, .26]]) + wicker(166, 116, .52, apples([[14, 6, .26], [42, 6, .26]]));
  const GUMMY = [['#FF9AA9', '#D14563'], ['#FFD468', '#D99A1B'], ['#8FD98A', '#3E9A50'], ['#8CCBF3', '#3F8DBF'], ['#C9B4F8', '#7F5FCB']];
  /* A soft gummy bear. */
  const gummy = (x, y, s, i) => at(C(-7, -14, 5, ...GUMMY[i], 2.4) + C(7, -14, 5, ...GUMMY[i], 2.4) + O(0, 6, 11, 12, ...GUMMY[i], 2.4) + C(0, -7, 10, ...GUMMY[i], 2.4) + C(-4, -8, 1.6, '#5A3A3A') + C(4, -8, 1.6, '#5A3A3A') + O(0, 6, 6, 7, '#FFFFFF66'), x, y, s);
  const candygift = () => person('grandma', { arms: [LOW, OUT] }, 0, 4) + person('kid', { arms: [LOW, OUT] }, 146, 14, .94, true) + gummy(108, 72, .8, 0) + gummy(126, 64, .8, 1) + gummy(143, 72, .8, 2) + P('M96 80h60l-5 38q-25 8-50 0z', '#FFF6DF', '#D9577F') + LN('M102 94h48M104 106h44', '#FF9FBB', 4);
  const windowpane = (x, y, s = 1) => at(R(0, 0, 112, 110, 10, '#BFE9FA', '#C98A4B', 6) + P('M3 82q26-20 52-6t54-6v32q0 5-5 5H8q-5 0-5-5z', '#B4E49E') + LN('M56 2v106M2 54h108', '#C98A4B', 5) + R(-8, 108, 128, 11, 5, ...WOOD), x, y, s);
  const hangstar = () => windowpane(94, 10) + LN('M88 8h126', WOOD[1], 8) + LN('M88 8h126', WOOD[0], 4) + put('lanternstar', 112, 8, .68) + person('kid', { arms: [LOW, ['M65 85q22-2 34-24', 99, 58]] }, 0, 24);
  const SHIRT = (c, l) => P('M20 4L2 16l8 15 8-4v31h32V27l8 4 8-15L48 4q-4 7-14 7T20 4z', c, l);
  const pegs = xs => xs.map(([x, y]) => R(x - 3, y - 7, 6, 14, 2, '#FFD34D', '#D99A1B', 2)).join('');
  const dryclothes = () => LN('M104 26v124M250 26v124', WOOD[1], 7) + LN('M104 36q74 14 146 0', '#8492A8', 3.4) + at(SHIRT('#8CCBF3', '#3A92C4'), 114, 38, .94) + at(SHIRT('#FFE588', '#D99A1B'), 182, 38, .94) + pegs([[133, 41], [159, 43], [201, 43], [227, 41]]) + person('mum', { arms: [LOW, ['M65 85q24-8 40-30', 106, 54]] }, 0, 4) + wicker(100, 122, .5, at(SHIRT('#FF9FBB', '#D9577F'), 18, 2, .7));

  const oar = () => LN('M4 4L62 84', WOOD[1], 9) + LN('M4 4L62 84', WOOD[0], 4) + turn(P('M54 74h18v34q-9 8-18 0z', ...WOOD), -36, 62, 84);
  /* A tree with a long low branch to the right, for something to hang from. */
  const bigtree = () => P('M54 262q12-70-2-140h34q-8 62 6 140z', '#D9A06A', '#9C6A3C') + LIMB('M74 150Q110 120 168 104', '#D9A06A', '#9C6A3C', 10) + A('breathe', fluff([[24, 92, 34], [62, 46, 44], [112, 50, 36], [82, 96, 40]], '#A5E08F', '#57A85B', 7) + C(48, 34, 9, '#C6F0B0') + C(120, 44, 8, '#C6F0B0'));
  /* A cat rows to a fox: everything that is named has "ao" or "eo" in it. */
  const catpond = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 506, 10, .56)}${A('drift', put('cloud', 236, 18, .7))}${A('drift', put('cloud', 402, 40, .48))}${P('M180 190q70-76 150-70 80 8 130 70z', '#CBE9DD')}${lawn(190)}
    <path d="M-6 306q90-20 200-12 40-66 212-72 130-2 200 30v116H-6z" fill="#9ADCF5" stroke="#5FB7E0" stroke-width="4"/>
    ${at(bigtree(), -6, 22)}${who('áo', LN('M112 128v14', '#8492A8', 3.4) + LN('M88 152q24-18 48 0', '#8492A8', 4) + at(SHIRT('#8CCBF3', '#3A92C4'), 76, 144, 1.06))}
    ${who('cáo', at(fox(), 182, 130, 1.12))}
    ${A('bob', who('mèo', at(cat({ arms: [['M35 85q-14 2-24 10', 10, 96], UP] }), 352, 100, 1.1)) + who('táo', apples([[468, 192, .42], [508, 190, .42], [488, 164, .42], [526, 168, .36]])) + who('đò', put('boat', 332, 204, 1.14)) + who('chèo', who('mái chèo', at(turn(at(oar(), 0, 0, 1.24), 50, 6, 6), 364, 204))))}
    ${ripples([250, 330], [400, 326], [500, 332])}${who('bèo', at(fern(), 66, 268, 1) + at(fern(), 10, 288, .7))}${ripples([18, 350], [128, 344])}${put('daisy', 22, 226, .44)}`;
  Object.assign(Art.stage, { catpond });

  /* ---------- au, âu, êu ---------- */
  const leafy = (d, x, y, s = 1) => at(turn(P('M0 0Q-7-24-20-32-30-50-14-58-10-74 0-76 10-74 14-58 30-50 20-32 7-24 0 0z', ...LEAFY) + LN('M0-6v-56M0-26l-11-12M0-26l11-12M0-44l-8-8M0-44l8-8', '#D5F5C4', 3), d, 0, 0), x, y, s);
  const greens = () => leafy(-44, 58, 92, .92) + leafy(44, 58, 92, .92) + leafy(-22, 58, 90, 1.06) + leafy(22, 58, 90, 1.06) + leafy(0, 58, 92, 1.1) + LN('M44 90l-6 34M52 92l-3 34M60 92v34M68 92l4 34M74 90l7 34', '#7CC477', 7) + LN('M44 90l-6 34M52 92l-3 34M60 92v34M68 92l4 34M74 90l7 34', '#D5F5C4', 3.4) + R(36, 86, 46, 13, 6, '#FF9FBB', '#D9577F');
  const sea = (x, y, w) => P(`M${x} ${y}q${w / 16}-9 ${w / 8} 0${`t${w / 8} 0`.repeat(7)}v26q-${w / 2} 10-${w} 0z`, '#9ADCF5', '#5FB7E0');
  const steamer = (more = '') => A('steam', C(116, 10, 8, '#fff', '#CFE0EC', 2.6) + C(134, 2, 6, '#fff', '#CFE0EC', 2.4), '20% 100%') + P('M90 48V20h22v28z', '#FF8A80', '#CB4A55') + LN('M91 28h20', '#fff', 5) + R(38, 46, 96, 30, 7, '#fff', '#3F8DBF') + [56, 78, 100, 120].map(x => C(x, 60, 6, '#BFE6FA', '#3F8DBF', 2.6)).join('') + more + P('M6 74h166l-20 48H32z', '#8CCBF3', '#3F8DBF') + P('M6 74h166l-5 12H12z', '#fff', '#3F8DBF', 2.6) + face(90, 98, 1.2);
  const ship = () => at(steamer(), 0, 12) + sea(0, 128, 182);
  const mopping = () => O(104, 146, 100, 12, '#CDEBFB') + at(LN('M4 20q18-28 36 0', '#3F8DBF', 3.4) + C(14, 18, 6, '#fff', '#B9DCEF', 2) + C(28, 16, 7, '#fff', '#B9DCEF', 2) + P('M2 20h42l-6 34q-15 5-30 0z', '#8CCBF3', '#3F8DBF'), 4, 92) + person('kid', { arms: [LOW, ['M65 85q16 4 30-8', 96, 74]] }, 44, 0) + LN('M130 62L178 132', WOOD[1], 8) + LN('M130 62L178 132', WOOD[0], 3.6) + C(144, 87, 5.8, '#FFE2CA', '#D79C7B', 2.6) + P('M160 130l24-12q18 14 22 28-30 8-54 2z', '#fff', '#93AEC2') + LN('M168 134l-6 12M178 130l0 18M186 128l8 16', '#C6D6E4', 3) + spark(66, 146, .7) + spark(190, 98, .7);
  const bridge = () => sea(0, 82, 200) + P('M6 90V66Q100 2 194 66v24h-24V76q-20-16-34-22v22h-14V50q-22-4-44 0v26H64V54q-14 6-34 22v14z', ...WOOD) + LN('M6 48Q100-16 194 48', WOOD[1], 7) + LN('M6 48Q100-16 194 48', '#F2C583', 3) + LN('M10 46v20M46 26v22M82 16v18M118 16v18M154 26v22M190 46v20', WOOD[1], 5) + ripples([24, 104], [88, 100], [146, 104]);
  const tent = () => LN('M84 12L10 128M84 12l74 116', WOOD[1], 7) + P('M84 12L14 124h140z', '#FFC94F', '#C98A1E') + P('M84 12L44 124h80z', '#FFDD7E', '#C98A1E', 2.6) + P('M84 40q-6 50-30 84h60q-24-34-30-84z', '#8A5A3A', '#C98A1E') + P('M84 40q-20 40-38 84h16q18-34 22-84zM84 40q20 40 38 84h-16q-18-34-22-84z', '#FF9F6E', '#C9652A', 2.6) + A('wave', P('M84 12V-4l22 7-22 7z', '#FF8A80', '#CB4A55', 2.6), '0% 50%') + LN('M14 124L2 132M154 124l12 8', '#8492A8', 3.4);
  /* A crane: grey body, dark neck, red crown. The hand side is its beak, at (6, 44). */
  const DUSK = ['#6F7C9C', '#4A5674'];
  const crane = (more = '') => LN('M66 100v40m0 0h-10M82 98v42m0 0H72', '#4A5674', 5) + P('M40 78q10-26 44-24 30 4 34 30-20 20-48 18-30-2-30-24z', '#EEF2F8', '#93A3BD') + A('flap', P('M66 68q30-8 54 18 6 12-2 22-8-8-16-8 0 6-6 10-8-10-20-12-14-8-10-30z', '#D3DCEA', '#93A3BD'), '0% 10%') + LN('M96 92q14 2 20 12', DUSK[1], 5) + LIMB('M50 82Q30 64 42 38', ...DUSK, 12) + P('M28 26L-2 36l30 6z', '#C9B27C', '#8A7440') + C(42, 30, 16, '#EEF2F8', '#93A3BD') + P('M27 25q3-14 15-13 12 0 15 12-14-6-30 1z', '#FF7F70', '#C9443F', 2.6) + Pen.eye(37, 30, 5.2) + O(43, 39, 4.8, 3.2, '#FFB0BC') + more;
  const hoop = () => C(58, 66, 50, '#F2C583', '#A86B32') + C(58, 66, 41, '#FFFDF6', '#C98A4B', 2.6) + R(50, 4, 16, 14, 4, '#FFD34D', '#D99A1B', 2.6) + blade('M58 92Q40 88 36 74q18 2 22 18z') + blade('M58 92q18-4 22-18-18 2-22 18z') + LN('M58 98V72', LEAFY[1], 5) + bloom(58, 56, .86, '#FF9FBB', '#D9577F') + LN('M76 48q22-22 30 6t14 22', '#D9577F', 3) + turn(R(112, 62, 6, 52, 3, ...STEEL, 2.4) + O(115, 70, 1, 4, '#8492A8'), -18, 115, 88);
  const gourd = () => LN('M48 20q-4-14 10-16', LEAFY[1], 6) + blade('M50 18Q66-2 90 8 80 28 50 18z') + P('M46 18q25 2 25 24 0 12-10 20-3 5 2 9 25 8 26 32-3 34-43 34T3 103q1-24 26-32 5-4 2-9-10-8-10-20 0-22 25-24z', '#C6E88F', '#6A9A34') + LN('M31 34q-3 8 2 16M16 94q2-10 12-15', '#EAF8CE', 6) + LN('M50 14q-22-8-30 4 0 8 7 7 4-3 0-7', LEAFY[1], 3) + face(46, 102, 1.35);
  const heart = (x, y, s = 1) => at(P('M0 5Q-8-8-14-2-18 7 0 18 18 7 14-2 8-8 0 5z', '#FF8AA3', '#D9577F', 2.6), x, y, s);
  const grankid = () => person('grandma', { arms: [LOW, ['M65 85q14 6 22 14', 88, 100]] }, 0, 0) + person('girl', { arms: [['M35 85q-14 4-22 2', 12, 88], UP] }, 82, 20, .86) + heart(96, 14, .9);
  const crocbow = () => P('M4 62Q36 34 84 44h66q34 4 34 34-2 24-34 26H84Q40 104 4 62z', '#A6DE7C', '#5C9A3E') + P('M40 48l10-14 10 11 10-13 10 12 11-13 10 13 11-13 10 13 11-12 8 12z', '#8FCB62', '#5C9A3E', 2.6) + P('M70 90q36 10 82 4 10 8-2 10H84q-10-2-14-14z', '#E8F8C9') + [78, 104, 138].map(x => P(`M${x - 8} 94h17v18q-9 6-20 0 0-8 3-18z`, '#A6DE7C', '#5C9A3E')).join('')
    + A('nod', P('M150 38q-2-22 16-20 14 2 16 20 38-2 66 18 6 24-20 28-36 6-74-4-16-16-4-42z', '#A6DE7C', '#5C9A3E') + LN('M174 74q38 8 70-8', '#4C7A28', 3) + [186, 202, 218, 234].map(x => P(`M${x} ${77 - (x - 186) * .09}l5 9 5-9z`, '#fff', '#C6D9B8', 1.6)).join('') + C(166, 34, 12, '#fff', '#5C9A3E', 2.6) + Pen.eye(168, 34, 6) + C(240, 52, 2.4, '#5C9A3E') + O(172, 60, 7, 4.6, '#FF9AA9')) + P('M150 92l-24-13v28zM150 92l24-13v28z', '#FF7F70', '#C9443F') + C(150, 92, 7, '#FFB0A6', '#C9443F', 2.6);
  const RED = ['#FF9A92', '#C9505A'];
  const pan = (x, y, s = 1, mood = true) => at(LN('M8 24Q-6 22-2 34t14 8M112 24q14-2 10 10t-14 8', RED[1], 8) + LN('M8 24Q-6 22-2 34t14 8M112 24q14-2 10 10t-14 8', '#FFC3BD', 3) + P('M10 16h100v34q0 24-24 24H34q-24 0-24-24z', ...RED) + R(4, 10, 112, 12, 6, '#FFC3BD', RED[1]) + (mood ? face(60, 46, 1.2) : ''), x, y, s);
  const porridge = () => steam(142, 44) + person('mum', { arms: [LOW, ['M65 85q24 0 46-24', 112, 60]] }, 0, 0) + LN('M118 68l22 34', WOOD[1], 7) + LN('M118 68l22 34', WOOD[0], 3) + O(152, 98, 48, 9, '#FFFDF0', '#D3AC4E', 2.6) + pan(92, 86, 1) + person('kid', { arms: [LOW, OUT] }, 200, 24, .84, true) + at(P('M0 10h40q-2 20-20 20T0 10z', '#A9DBF7', '#3F8DBF') + O(20, 10, 20, 5, '#FFFDF0', '#3F8DBF', 2.6), 188, 84, .8);
  const steamerkid = () => at(steamer(person('girl', { arms: [LOW, UP] }, 24, -24, .74)), 0, 22) + sea(0, 138, 230) + put('house', 170, 68, .56);
  const basin = (x, y, s = 1) => at(P('M4 20h112l-10 30q-46 14-92 0z', '#8CCBF3', '#3F8DBF') + O(60, 20, 57, 14, '#D9F2FB', '#3F8DBF'), x, y, s);
  const washveg = () => person('mum', { arms: [['M35 85q4 14 26 20', 62, 106], ['M65 85q18 2 32 14', 98, 100]] }, 18, 0) + at(greens(), 78, 46, .58) + basin(38, 104, 1.02) + C(60, 120, 6, '#fff', '#B9DCEF', 2) + C(138, 118, 7, '#fff', '#B9DCEF', 2) + splash(146, 104);
  const easel = (x, y, s, inner) => at(LN('M22 118L42 22M98 118L78 22M60 22v90', WOOD[1], 6) + R(8, 6, 104, 88, 6, '#fff', WOOD[1]) + R(4, 90, 112, 9, 4, WOOD[0], WOOD[1], 2.6) + inner, x, y, s);
  const paintbear = () => easel(112, 34, 1.06, at(bear(), 26, 9, .62)) + person('kid', { arms: [LOW, OUT] }, 4, 22) + turn(LN('M92 118l22-22', WOOD[1], 5) + P('M112 102l12-12 2 6-8 10z', '#D2A071', '#94633A', 2.4), 0, 92, 118) + at(put('palette', 0, 0, .34), 4, 118);

  const rod = (x, y, len, drop) => LN(`M${x} ${y}l-${len}-${len * .55}`, WOOD[1], 5) + LN(`M${x - len} ${y - len * .55}v${drop}`, '#8492A8', 2.6);
  const campfire = (x, y, s = 1) => at(LN('M4 74l52-12M4 62l52 12', WOOD[1], 9) + A('pulse', P('M30 64Q6 58 16 36q4 6 8 6-2-20 10-28 0 14 10 22 10 24-14 28z', '#FFB04D', '#D97A1E', 2.6) + P('M30 62q-9-4-4-14 5 4 6-6 9 14-2 20z', '#FFE588'), '50% 100%'), x, y, s);
  /* Bear cooks at the tent, the crane fishes, the buffalo comes by boat: "au", "âu", "êu". */
  const campriver = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 270, 6, .5)}${A('drift', put('cloud', 356, 20, .7))}${A('drift', put('cloud', 130, 14, .5))}${P('M150 180q80-90 170-84 90 8 150 84z', '#CBE9DD')}${lawn(182)}
    <path d="M238 360q-30-52 44-92 66-40 318-52v144z" fill="#9ADCF5" stroke="#5FB7E0" stroke-width="4"/>${ripples([380, 344], [500, 346], [300, 330])}
    ${who('lều', at(tent(), 8, 60, 1.16))}${who('cầu', at(bridge().slice(sea(0, 82, 200).length), 236, 196, .96))}
    ${who('sếu', at(crane(), 292, 84, .98) + LN('M320 176L252 158v92', '#8492A8', 2.6) + LN('M330 182l-78-24', WOOD[1], 5))}
    ${A('bob', at(P('M90 48V20h22v28z', '#FF8A80', '#CB4A55') + LN('M91 28h20', '#fff', 5) + A('steam', C(116, 10, 8, '#fff', '#CFE0EC', 2.6), '20% 100%'), 432, 150, 1.1) + who('trâu', put('buffalo', 400, 104, .96)) + who('tàu', at(P('M6 74h166l-20 48H32z', '#8CCBF3', '#3F8DBF') + P('M6 74h166l-5 12H12z', '#fff', '#3F8DBF', 2.6) + [52, 90, 128].map(x => C(x, 102, 7, '#fff', '#3F8DBF', 2.6)).join(''), 382, 126, 1.2)))}${sea(384, 268, 210)}
    ${who('gấu', at(bear({ arms: [LOW, ['M65 85q14 4 24 8', 90, 94]] }), 104, 142, 1.04))}${campfire(174, 290, .86)}${pan(156, 250, .7, false)}${steam(188, 242)}${put('fishpink', 236, 244, .4)}${who('rau', wicker(18, 274, 1, at(greens(), 6, -56, .72)))}
    ${put('daisy', 110, 302, .5)}${put('tuft', 4, 226, .6)}${put('tuft', 140, 322, .6)}`;
  Object.assign(Art.stage, { campriver });

  /* ---------- iu, ưu ---------- */
  const axe = () => turn(R(52, 22, 14, 112, 6, ...WOOD) + LN('M56 40v84', '#F2C583', 3) + P('M50 20h22v36H50zM50 20Q30 18 16 4 4 38 16 74q14-16 34-18z', ...STEEL) + LN('M14 16q-6 22 2 46', '#fff', 4), 24, 58, 78);
  const POME = ['#FF7F70', '#C2404A'];
  const pome = (x, y, s = 1, mood = false) => at(LN('M0-28v-10', '#8A6A3A', 5) + C(0, 2, 30, ...POME) + LN('M-20-6q3-10 12-14', '#FFC2B8', 5) + P('M-9 28l-4 15 8-5 5 8 5-8 8 5-4-15z', '#FF9A85', POME[1], 2.6) + (mood ? face(0, 2, 1.25) : ''), x, y, s);
  const pomehalf = (x, y, s = 1) => at(C(0, 0, 28, ...POME) + C(0, 0, 21, '#FFF1D8') + [[-9, -9], [0, -12], [9, -9], [-13, 0], [-4, -2], [5, -2], [13, 0], [-9, 8], [0, 7], [9, 8], [0, 14]].map(([a, b]) => O(a, b, 3.6, 4.6, '#E5425C', '#A92C46', 1.4)).join(''), x, y, s);
  const pomegranate = () => blade('M50 16Q62-4 88 4 78 26 50 16z') + pome(48, 54, 1.32, true) + pomehalf(100, 84, 1);
  const laden = () => A('sway', LN('M10 6Q90 6 138 78', '#9C6A3C', 11) + LN('M10 6Q90 6 138 78', '#D9A06A', 5) + LN('M60 14q10 20 6 34M96 30q-2 16-12 30', '#9C6A3C', 6) + blade('M30 8Q18 24 22 44q18-10 8-36z') + blade('M80 18q20-16 38-6-14 18-38 6z') + blade('M118 46q22-10 34 6-20 10-34-6z', '#A6E39B') + pome(34, 66, .62) + pome(66, 84, .72) + pome(100, 84, .74) + pome(138, 112, .78) + pome(86, 122, .62) + pome(112, 134, .5), '0% 0%');
  const frown = () => O(14, 72, 11, 13, '#FFD3B4', '#D79C7B') + O(122, 72, 11, 13, '#FFD3B4', '#D79C7B') + O(68, 68, 54, 54, '#FFE2CA', '#D79C7B') + P('M14 56Q10 8 68 6t54 50q-14-20-26-22-12 8-28 8-18 0-28-8-14 4-26 22z', '#5A4038', '#3E2A25', 2.6) + LN('M36 54l24 12M100 54L76 66', '#5A4038', 7) + LN('M64 56v10M72 56v10', '#D79C7B', 3) + eyes(68, 80, 23, 6) + cheeks(68, 98, 34, 7) + LN('M58 108q10-8 20 0', '#8A4248', 3.4);
  const CAPP = P('M20 34Q20 4 50 4t30 30q-30-12-60 0z', '#FFC94F', '#C98A1E') + P('M22 33q28-11 56 0-6 9-28 9t-28-9z', '#A86B32', '#7E5430', 2.6) + C(50, 17, 5, '#fff', '#C98A1E', 2.4);
  const letter = (x, y, s, deg = 0) => put('letter', 0, 0, 1).replace(/^<g [^>]*>/, `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">`);
  const satchel = LN('M36 80l34 24', '#7E5430', 5) + R(56, 98, 30, 22, 5, '#B98454', '#7E5430') + P('M56 100h30l-15 12z', '#D2A071', '#7E5430', 2.4);
  const postie = more => Art.cast.dad({ hat: CAPP, top: ['#FFDD7E', '#C98A1E'], trim: LN('M50 82v26', '#C98A1E', 2.4) + satchel, ...more });
  const postman = () => at(postie({ arms: [LOW, UP] }), 0, 4) + letter(74, 48, .62, 8);
  const wheel = (x, y, r = 13) => C(x, y, r, '#7A86A8', '#525C7C') + C(x, y, r * .4, '#fff');
  const HELMET = P('M12 32Q14-4 50-4t38 36q-38-14-76 0z', '#FF8A80', '#CB4A55') + P('M8 33q42-16 84 0-2 7-10 7-32-10-64 0-8 0-10-7z', '#FFB0A6', '#CB4A55', 2.6) + P('M42 8h16l-2 14-6 5-6-5z', '#FFE588', '#D99A1B', 2.6);
  const fireman = more => Art.cast.dad({ hat: HELMET, top: ['#FF9A85', '#CB5A4A'], legs: ['#7A86A8', '#525C7C'], trim: LN('M28 100q22 8 44 0', '#FFE588', 5) + LN('M50 82v26', '#CB5A4A', 2.4), ...more });
  const engine = () => P('M10 34h112v64H10z', '#FF8A80', '#CB4A55') + P('M122 34h34q8 0 12 8l14 28v28h-60z', '#FF8A80', '#CB4A55') + P('M132 44h20q5 0 8 6l8 20h-36z', '#D9F2FB', '#CB4A55', 2.6) + R(136, 24, 18, 10, 4, '#8CCBF3', '#3F8DBF') + LN('M10 72h172', '#fff', 5) + LN('M14 26h112M14 12h112', '#8492A8', 5) + LN('M28 12v14M48 12v14M68 12v14M88 12v14M108 12v14', '#8492A8', 4) + C(32, 53, 12, '#FFE588', '#D99A1B') + C(32, 53, 5, '#fff', '#D99A1B', 2.4) + R(56, 42, 56, 24, 5, '#FFB0A6', '#CB4A55', 2.6) + C(176, 82, 5, '#FFE588', '#D99A1B', 2.4) + wheel(42, 100, 15) + wheel(146, 100, 15);
  const firetruck = () => A('twinkle', LN('M132 14l-6-8M145 12V2M158 14l6-8', '#FF8A80', 4), '50% 100%') + at(engine(), 0, 6);
  const chick = (x, y, s = 1) => at(LN('M-5 14v7M5 14v7', '#EE9A3C', 3) + O(0, 6, 14, 11, '#FFE588', '#DDA932', 2.6) + C(0, -8, 12, '#FFE588', '#DDA932', 2.6) + LN('M-2-20q-3-5 1-7', '#DDA932', 2.6) + eyes(0, -10, 5, 2.8) + P('M-4-6h8l-4 5z', '#FFB04D', '#D97A1E', 1.6), x, y, s);
  const tinychick = () => at(P('M4 70Q20 44 48 58q24 10 58 4 14 2 10 14-30 26-68 22-30-4-44-28z', '#FFE2CA', '#D79C7B') + LN('M60 74q22 4 46-4M52 84q22 6 44-2', '#E9BFA2', 3) + P('M0 64l24-10 12 36-26 12z', '#FF9FBB', '#D9577F'), 4, 14) + chick(72, 48, 1.2) + spark(112, 26, .7) + spark(34, 30, .6);
  const hatsheep = () => put('sheep', 0, 34, 1.06) + turn(put('hat', 4, 14, .66), -6, 40, 40);
  const log = (x, y, s = 1) => at(R(8, 0, 62, 24, 10, ...WOOD) + O(12, 12, 9, 12, '#F6DDB6', WOOD[1]) + O(12, 12, 4, 6, 'none', '#D3A56B', 2.4) + LN('M32 8h26M36 16h22', '#C2844A', 2.6), x, y, s);
  const chopwood = () => log(112, 118) + log(134, 96, .96) + log(166, 118, .9) + person('dad', { arms: [LOW, UP] }, 0, 6) + at(axe(), 58, -2, .72);
  const postgran = () => put('house', 176, 14, .74) + at(postie({ arms: [LOW, OUT] }), 0, 8) + person('grandma', { arms: [LOW, OUT] }, 120, 10, .98, true) + letter(88, 74, .6);
  const catrescue = () => at(engine(), 78, 38, .96) + at(fireman({ arms: [['M35 85q-8 14 6 18', 42, 104], ['M65 85q10 10-4 16', 60, 102]] }), 4, 8, 1.08) + at(cat({ arms: [LOW, OUT] }), 32, 88, .5) + heart(18, 32, .8) + heart(108, 24, .6);

  const pack = (x, y) => at(C(0, 0, 17, '#FFE2CA', '#D79C7B') + P('M-17-2Q-16-20 0-20t17 18Q0-10-17-2z', '#8CCBF3', '#3F8DBF', 2.6) + eyes(0, 1, 6, 3.4) + cheeks(0, 6, 10, 3) + smile(0, 6, 2.6), x, y);
  const WRAP = P('M34 82q8-6 14-3L74 106q-8 5-14 4zM66 82q-8-6-14-3L26 106q8 5 14 4z', '#FF9FBB', '#D9577F', 2.6);
  /* Mum carries the baby on her back; its head looks over her shoulder. */
  const carrier = more => at(P('M62 78q18-16 40-6 10 22-6 40-18 6-34-6z', '#FF9FBB', '#D9577F') + pack(92, 72), 2, 14) + Art.cast.mum({ trim: WRAP, ...more });
  const babywrap = () => carrier({ arms: [LOW, LOWR] });
  const cartload = () => pome(24, 14, .6) + pome(54, 12, .62) + pome(84, 14, .6) + pome(40, -10, .56) + pome(70, -10, .56) + P('M0 24h110l-10 34H10z', ...WOOD) + LN('M6 40h98', '#C2844A', 3) + C(55, 66, 20, '#F2C583', '#A86B32', 4) + LN('M55 48v36M37 66h36M43 53l24 26M67 53L43 79', '#A86B32', 3.4) + C(55, 66, 5, '#A86B32');
  const sheepcart = () => LN('M112 84h60', WOOD[1], 7) + LN('M112 84h60', WOOD[0], 2.6) + put('sheep', 0, 14, 1.04) + at(cartload(), 146, 52, 1);
  const pometree = () => P('M84 262q10-70-4-130h34q-10 62 6 130z', '#D9A06A', '#9C6A3C') + A('breathe', fluff([[44, 104, 34], [84, 58, 44], [136, 56, 42], [172, 100, 34], [108, 110, 44]], '#A5E08F', '#57A85B', 7) + C(70, 34, 9, '#C6F0B0') + C(152, 46, 8, '#C6F0B0'));
  /* Mum picks pomegranates, the sheep takes them home: "iu", "ưu". */
  const pomehill = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 20, 8, .56)}${A('drift', put('cloud', 110, 20, .66))}${A('drift', put('cloud', 420, 12, .6))}${P('M300 190q70-80 150-74 90 8 150 74v30H300z', '#CBE9DD')}${lawn(196)}
    ${put('house', 500, 90, .82)}${who('trĩu quả', at(pometree(), 164, -4, 1.08) + pome(212, 122, .6) + pome(250, 72, .6) + pome(294, 128, .66) + pome(330, 66, .6) + pome(352, 124, .6) + pome(268, 166, .5) + pome(320, 168, .5))}
    ${who('địu', who('địu bé', at(carrier({ arms: [LOW, ['M65 85q14-8 22-30', 88, 52]] }), 128, 142, 1.14)))}
    ${who('bưu tá', at(postie({ arms: [LOW, UP] }), 396, 96, .92) + letter(462, 134, .5, 8))}
    ${who('rìu', log(4, 296, 1.1) + log(24, 270, 1) + at(axe(), 20, 172, .84))}
    ${LN('M404 304h50', WOOD[1], 7)}${LN('M404 304h50', WOOD[0], 2.6)}${who('cừu', put('sheep', 306, 220, 1))}${who('lựu', at(cartload(), 442, 262, 1.1))}
    ${put('daisy', 112, 306, .5)}${put('tuft', 250, 318, .7)}${put('cloverpatch', 556, 194, .5)}`;
  Object.assign(Art.stage, { pomehill });

  /* ---------- an, ăn, ân ---------- */
  const table = (w = 150, h = 72) => P(`M16 20l-8 ${h}h14l8-${h}zM${w - 16} 20l8 ${h}h-14l-8-${h}z`, WOOD[0], WOOD[1]) + P(`M14 24h${w - 28}v16H14z`, '#D59658', WOOD[1]) + R(0, 6, w, 22, 9, '#F2C583', WOOD[1]) + LN(`M16 14h${w * .4}`, '#FFE6BC', 4);
  const guitar = () => turn(R(52, 0, 16, 74, 4, '#A86B32', '#6E4218') + R(48, -12, 24, 22, 5, '#C98A4B', '#6E4218') + [[44, -6], [44, 3], [76, -6], [76, 3]].map(([x, y]) => C(x, y, 3.4, '#FFE588', '#D99A1B', 2)).join('') + P('M60 58q26 0 27 20-1 10-5 15 17 11 15 31-4 25-37 25t-37-25q-2-20 15-31-4-5-5-15 1-20 27-20z', '#FFB067', '#C9652A') + C(60, 88, 12, '#8A5524', '#6E4218', 2.6) + LN('M56 0v128M60 0v128M64 0v128', '#FFF3DC', 1.6) + R(44, 126, 32, 8, 3, '#8A5524', '#6E4218', 2) + face(60, 112, 1.05), 22, 60, 80);
  const orchid = () => P('M36 124h48l-6 32q-18 6-36 0z', '#8CCBF3', '#3F8DBF') + R(30, 116, 60, 13, 6, '#BFE6FA', '#3F8DBF') + blade('M58 118Q20 116 6 86q42-2 52 32z') + blade('M62 118q38-2 52-32-42-2-52 32z') + A('sway', LN('M60 118Q56 60 92 30T138 34', LEAFY[1], 5) + [[64, 72, .8], [78, 44, .86], [106, 24, .84], [134, 34, .74]].map(([x, y, s]) => at([[-60], [60], [180], [120], [-120]].map(([d]) => turn(P('M0-2Q-13-12-8-24 0-30 8-24 13-12 0-2z', '#E3C4FB', '#8A5BC8', 2.6), d, 0, 0)).join('') + O(0, 0, 13, 9, '#F3E4FF', '#8A5BC8', 2.4) + P('M-5 1q5 14 10 0z', '#FF7FA6', '#B8386A', 2) + C(0, 0, 3.4, '#FFE588'), x, y, s)).join(''), '40% 100%');
  const blanket = () => P('M8 30Q8 14 24 14h106q14 0 14 16v62q0 16-14 16H24Q8 108 8 92z', '#8CCBF3', '#3F8DBF') + P('M8 78q68 18 136 0v18q0 14-14 14H24Q8 110 8 96z', '#BFE6FA', '#3F8DBF', 2.6) + P('M8 30Q8 14 24 14h106q14 0 14 16v10Q76 58 8 40z', '#FFF6DF', '#3F8DBF') + [[34, 62], [76, 68], [118, 62]].map(([x, y]) => put('star', x - 11, y - 11, .22)).join('') + face(76, 32, 1.2);
  const COIL = ['#A6DE7C', '#5C9A3E'];
  /* A friendly snake; round the neck, below the head at (112, 34), there is room for a scarf. */
  const snake = (more = '') => LIMB('M22 74Q2 74 4 92', ...COIL, 9) + O(76, 100, 58, 21, ...COIL) + LN('M34 92q8-8 20-8M58 112q20 4 40-2', '#D5F5B4', 5) + O(80, 76, 45, 18, ...COIL) + LN('M48 72q10-8 22-8', '#D5F5B4', 5) + LIMB('M88 66Q124 72 116 40', ...COIL, 20) + more + A('nod', O(108, 26, 31, 23, ...COIL) + LN('M80 32q-12 4-18-2m0 0l-7-3m7 3l-6 5', '#E5425C', 3.4) + eyes(102, 20, 13, 5.6) + cheeks(102, 31, 21, 5) + smile(98, 31, 5), '40% 100%');
  const trousers = () => P('M28 12h64l12 116H70L60 56 50 128H16z', '#8CCBF3', '#3F8DBF') + R(26, 8, 68, 14, 5, '#BFE6FA', '#3F8DBF') + LN('M60 22v32', '#3F8DBF', 3) + LN('M34 28q0 14-8 18M86 28q0 14 8 18', '#3F8DBF', 2.6) + LN('M18 116h32M70 116h32', '#fff', 5) + C(60, 15, 3, '#FFD34D', '#D99A1B', 2);
  const plum = (x, y, s = 1, mood = false) => at(LN('M0-26q0-8 6-12', '#8A6A3A', 4) + P('M0-26q26-6 30 20 0 32-30 34-30-2-30-34 4-26 30-20z', '#C04A78', '#842750') + LN('M0-25Q-9-4-1 24', '#9C3560', 3) + LN('M-21-4q1-9 8-13', '#F3A6C4', 5) + (mood ? face(4, 2, 1.1) : ''), x, y, s);
  const plums = () => blade('M66 18Q78-4 104 6 94 28 66 18z') + plum(38, 68, 1.05) + plum(98, 72, 1.08) + plum(66, 56, 1.18, true);
  const besties = () => person('girl', { arms: [LOW, ['M65 85q14-2 24-8', 90, 77]] }, 0, 6) + person('kid', { arms: [['M35 85q-14-2-22-8', 12, 77], UP] }, 76, 6) + heart(90, 8, 1);
  const lizard = () => P('M118 70q30 2 40-22 8 26-14 40-22 10-34 4z', '#E8B98A', '#A06C3C') + LN('M50 62L30 44M48 86L30 106M98 58l12-24M100 90l14 20', '#A06C3C', 13) + LN('M50 62L30 44M48 86L30 106M98 58l12-24M100 90l14 20', '#E8B98A', 7) + [[28, 42], [28, 108], [111, 32], [115, 112]].map(([x, y]) => C(x - 6, y, 4, '#E8B98A', '#A06C3C', 2.4) + C(x + 5, y - 5, 4, '#E8B98A', '#A06C3C', 2.4) + C(x + 3, y + 6, 4, '#E8B98A', '#A06C3C', 2.4)).join('') + P('M44 58q38-14 80 6 8 14-4 26-40 14-78 0z', '#E8B98A', '#A06C3C') + [[68, 66], [84, 78], [100, 68], [112, 80]].map(([x, y]) => C(x, y, 4, '#C98F5A')).join('') + O(34, 75, 27, 21, '#E8B98A', '#A06C3C') + eyes(30, 68, 12, 5.4) + cheeks(30, 80, 19, 4.6) + smile(30, 79, 5);
  const RIBBON = ['#FF7F70', '#C9443F'];
  const snakescarf = () => snake(P('M96 50q22 12 42 0l2 14q-22 13-46 0z', ...RIBBON) + P('M128 60l14 34-15 5-10-34z', ...RIBBON) + LN('M124 92l15-5', '#FFC2B8', 3));
  const pans = () => LN('M60 8v66', '#8492A8', 7) + LN('M14 18h92', '#8492A8', 6) + LN('M14 18L2 50M14 18l14 32M106 18L92 50M106 18l14 32', '#A9B6C9', 2.6) + plum(9, 40, .3) + plum(21, 40, .3) + plum(15, 32, .3) + P('M-2 50h34q-4 13-17 13T-2 50zM88 50h34q-4 13-17 13T88 50z', '#FFD468', '#D99A1B', 2.6) + R(97, 38, 16, 12, 3, '#7A86A8', '#525C7C', 2.4) + P('M36 84q0-12 24-12t24 12z', '#FFD468', '#D99A1B', 2.6);
  const weighplums = () => person('grandma', { arms: [LOW, OUT] }, 0, 8) + person('mum', { arms: [LOW, OUT] }, 178, 8, 1, true) + at(pans(), 84, 28, .98) + at(table(166, 44), 60, 108) + wicker(150, 90, .42, plum(24, 18, .56) + plum(48, 18, .56));
  /* Sitting on a stool with both feet in the tub; the water is clear, so the feet stay in view. */
  const bath = O(150, 146, 62, 22, '#D9F2FB', '#3F8DBF');
  const foot = (x, y) => LIMB(`M${x} ${y}v30`, '#FFE2CA', '#D79C7B', 10) + P(`M${x - 7} ${y + 26}h14q18 2 22 12 0 6-8 6h-24q-6 0-6-6z`, '#FFE2CA', '#D79C7B', 2.6) + LN(`M${x + 14} ${y + 40}v3M${x + 20} ${y + 40}v3`, '#D79C7B', 2);
  const washfeet = () => LN('M22 126v40M78 126v40', WOOD[1], 8) + R(8, 112, 84, 15, 7, ...WOOD) + at(Art.cast.kid({ arms: [LOW, UP] }).replace(/M(41|59) 106v13/g, 'M50 100v2').replace(/<ellipse cx="(39|61)" cy="126"[^>]*>/g, ''), 0, 0)
    + bath + LIMB('M56 114q40-8 74 2', '#7CC3EE', '#3F8DBF', 11) + foot(130, 116) + LIMB('M50 120q30 0 50 4', '#7CC3EE', '#3F8DBF', 11) + foot(102, 126) + LN('M96 152q14-8 28 0M150 158q14-8 28 0', '#fff', 4) + P('M88 146q2 22 14 36 48 12 96 0 12-14 14-36-14 22-62 22t-62-22z', '#8CCBF3', '#3F8DBF') + splash(166, 136) + C(194, 118, 6, '#fff', '#B9DCEF', 2) + C(204, 130, 4, '#fff', '#B9DCEF', 2);
  const yard = () => P('M0 104q100-18 212 0v52H0z', '#F6D9B0', '#D3A56B') + LN('M30 118l-14 36M84 112l-6 44M134 112l8 44M184 118l14 36M6 132h200', '#E3BE8C', 3) + put('house', 42, 0, 1.06) + put('fence', -8, 74, .46) + put('fence', 156, 74, .46) + put('hen', 126, 98, .42) + chick(114, 134, .7) + chick(98, 140, .7);
  const cloth = (x, y, w) => P(`M${x} ${y}h${w}l14 38q-${w / 8 + 3} 12-${w / 4 + 7} 0-${w / 8 + 3} 12-${w / 4 + 7} 0-${w / 8 + 3} 12-${w / 4 + 7} 0-${w / 8 + 3} 12-${w / 4 + 7} 0z`, '#FFFDF6', '#D9577F') + LN(`M${x + 6} ${y + 14}h${w - 12}M${x + 2} ${y + 26}h${w - 4}`, '#FFC1D3', 4);
  const settable = () => person('mum', { arms: [['M35 85q0 14 14 20', 50, 104], ['M65 85q20 4 34 18', 100, 102]] }, 44, 0) + at(table(190, 54), 4, 104) + cloth(12, 108, 172) + put('vase', 142, 48, .46);
  const strum = (name, x, y, s) => person(name, { arms: [['M35 85q-4 16 10 24', 46, 108], ['M65 85q20 0 30-20', 96, 64]] }, x, y, s) ;
  const lap = (x, y, s) => at(turn(at(guitar(), -60, -100, 1), 32, 0, 0), x, y, s);
  const playing = (name, x, y, s) => person(name, { arms: [LOW, ['M65 85q22-2 34-18', 100, 66]] }, x, y, s) + lap(x + 54 * s, y + 118 * s, .56 * s) + at(LIMB('M37 85q-10 16 14 24', ...(name === 'dad' ? ['#8CCBF3', '#3F8DBF'] : ['#FF9FBB', '#D9577F']), 8) + C(54, 110, 5.5, '#FFE2CA', '#D79C7B', 2.6), x + 2 * s, y + 14 * s, s);
  const note = (x, y, s = 1) => at(A('bob', LN('M6 24V4l16-4v18', '#7F5FCB', 4) + O(2, 25, 6, 4.6, '#C9B4F8', '#7F5FCB', 2.6) + O(18, 19, 6, 4.6, '#C9B4F8', '#7F5FCB', 2.6)), x, y, s);
  const guitargirl = () => playing('girl', 6, 4, 1.04) + note(120, 18, 1) + note(8, 14, .8);
  const eatplum = () => person('kid', { arms: [LOW, ['M65 85q12 2 14-14', 78, 68]] }, 0, 0) + plum(82, 76, .46) + wicker(84, 92, .72, plum(24, 16, .6) + plum(48, 14, .62) + plum(66, 20, .5));

  /* The washing is out in the yard, dad plays, the child eats plums: "an", "ăn", "ân". */
  const yardline = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 536, 2, .42)}${A('drift', put('cloud', 420, 6, .5))}${lawn(170)}${P('M0 226q300-26 600 0v134H0z', '#F6D9B0', '#D3A56B')}${LN('M96 236l-40 124M236 228l-14 132M372 228l16 132M506 236l40 124M0 292h600', '#E6C392', 3)}
    ${put('house', 426, 62, 1.42)}${LN('M20 60v190M402 60v190', WOOD[1], 9)}${LN('M20 70q190 24 382 0', '#8492A8', 4)}
    ${who('chăn', P('M42 74q48 10 96 8v112q-48 8-96 0z', '#8CCBF3', '#3F8DBF') + P('M42 74q48 10 96 8v18q-48 2-96-8z', '#FFF6DF', '#3F8DBF', 2.6) + [[66, 124], [110, 136], [70, 168], [114, 176]].map(([x, y]) => put('star', x - 12, y - 12, .24)).join(''))}
    ${who('quần', at(trousers(), 176, 78, .8))}${who('khăn', P('M328 78q30 0 60-6v66q-30 8-60 4z', '#FF9FBB', '#D9577F') + LN('M328 124q30 4 60-4M328 134q30 4 60-4', '#FFE3EC', 4))}${pegs([[52, 76], [128, 82], [206, 84], [244, 84], [336, 78], [380, 73]])}
    ${who('mẹ', person('mum', { arms: [LOW, ['M65 85q14-10 20-32', 86, 50]] }, 78, 160, .96))}
    ${who('đàn', playing('dad', 232, 164, 1.14))}${note(368, 168, 1)}${note(214, 186, .8)}
    ${who('bé', person('kid', { arms: [['M35 85q-14 2-20 12', 14, 98], ['M65 85q12 2 14-14', 78, 68]] }, 476, 150, 1))}${plum(558, 224, .46)}
    ${who('bàn', at(table(210, 70), 382, 268))}${who('mận', P('M394 264h84q-4 20-42 20t-42-20z', '#fff', '#3F8DBF') + plum(414, 254, .48) + plum(436, 256, .5) + plum(458, 254, .48) + plum(425, 238, .46) + plum(447, 238, .46))}
    ${put('hen', 8, 284, .5)}${who('sân', chick(196, 330, .8) + chick(226, 338, .8))}`;
  Object.assign(Art.stage, { yardline });

  /* ---------- on, ôn, ơn ---------- */
  const leafhat = () => P('M4 88L70 6l66 82Q70 114 4 88z', '#FBE8B4', '#C79A45') + LN('M18 78q52 20 104 0M32 60q38 14 76 0M46 42q24 9 48 0M58 26q12 4 24 0', '#E5C47C', 3) + LN('M22 94q10 34 48 34t48-34', '#FF9FBB', 6) + face(70, 66, 1.2);
  const kitten = () => LIMB('M84 100q24 2 20-22', ...GREY, 7) + A('breathe', O(58, 98, 28, 22, ...GREY) + O(58, 104, 16, 13, '#fff')) + O(44, 116, 9, 5.5, ...GREY, 2.6) + O(72, 116, 9, 5.5, ...GREY, 2.6) + A('nod', P('M24 40L20 4q18 4 28 18z', ...GREY) + P('M92 40l4-36q-18 4-28 18z', ...GREY) + P('M27 28l-2-15q9 3 14 9z', '#FFC4CF') + P('M89 28l2-15q-9 3-14 9z', '#FFC4CF') + O(58, 54, 42, 35, ...GREY) + LN('M58 21v11M47 23l2 9M69 23l-2 9', '#9BA5C0', 4) + eyes(58, 56, 18, 8) + cheeks(58, 69, 29, 6) + O(58, 69, 12, 8, '#fff') + at(NOSE('#FF8AA3'), 8, 10) + LN('M26 66l-14-2M26 71l-14 3M90 66l14-2M90 71l14 3', '#7F8AA8', 2.2), '50% 90%');
  const marble = (x, y, r, c, l, light) => C(x, y, r, c, l) + P(`M${x - r * .7} ${y + r * .2}q${r * .7}-${r} ${r * 1.4}-${r * .3}q-${r * .5} ${r * 1.1}-${r * 1.4} ${r * .3}z`, light) + O(x - r * .4, y - r * .5, r * .22, r * .14, '#fff');
  const marbles = () => marble(74, 32, 24, '#8CCBF3', '#3F8DBF', '#fff') + marble(34, 72, 28, '#FF9FBB', '#D9577F', '#FFE588') + marble(98, 76, 26, '#8FD98A', '#3E9A50', '#FFF6DF');
  const four = () => R(8, 8, 104, 104, 20, '#FFE588', '#D99A1B', 5) + R(18, 18, 84, 84, 13, '#FFFDF6', '#E5B437', 2.6) + T(60, 90, 82, '4', '#D9577F');
  const kissmum = () => person('mum', { shut: true, open: false, arms: [LOW, ['M65 85q12 10 24 10', 90, 96]] }, 0, 8) + turn(person('kid', { shut: true, open: false, arms: [LOW, OUT] }, 72, 20, .92, true), -8, 120, 150) + heart(82, 12, 1.1) + heart(108, 2, .7);
  const paintcan = (c = '#FF8A80', l = '#CB4A55') => LN('M18 46Q14 8 56 6t38 40', '#8492A8', 4.4) + P('M14 44h84v64q-42 16-84 0z', '#EEF3F9', '#8492A8') + P('M14 60h84v30q-42 14-84 0z', c, l, 2.6) + O(56, 44, 42, 13, c, l) + P('M30 52q0 20 7 20t7-18q0 34 8 34t8-34z', c, l, 2.4) + turn(R(100, 44, 14, 60, 6, ...WOOD) + R(94, 24, 26, 22, 4, '#C9D3E0', '#8492A8', 2.6) + P('M95 24h24v-14q-5 5-8 0-4 5-8 0-4 5-8 0z', c, l, 2.6), 24, 107, 70) + face(56, 78, .9);
  const pigletpic = () => A('tail', LN('M96 70q14-4 9-13-7-3-7 4 3 8 13 3', '#E88BA0', 4.4), '0% 70%') + [54, 66, 82, 92].map(x => R(x - 6, 76, 12, 18, 5, ...PINK)).join('') + O(72, 68, 28, 20, ...PINK) + A('nod', P('M20 30q-9-14 0-23 15 0 20 14z', '#FFB3C3', '#E08399') + P('M68 30q9-14 0-23-15 0-20 14z', '#FFB3C3', '#E08399') + C(44, 48, 34, '#FFD3DC', '#E08399') + eyes(44, 44, 16, 6.6) + cheeks(44, 58, 25, 5.6, '#FF8AA3') + O(44, 60, 12, 9, '#FFA3B7', '#DE7089') + O(40, 60, 2, 3.2, '#C24F6B') + O(48, 60, 2, 3.2, '#C24F6B') + smile(44, 72, 4), '60% 90%');
  const pear = (x, y, s = 1) => at(LN('M0-26q0-8 5-12', '#8A6A3A', 4) + blade('M4-34q12-14 28-6-8 14-28 6z') + P('M0-27q15 0 22 11 10 10 9 23-3 25-31 25T-31 7q-1-13 9-23 7-11 22-11z', '#B9E27C', '#6A9A34') + LN('M-19 0q2-7 7-10', '#E6F7C2', 5) + face(0, 8, 1), x, y, s);
  const fourguavas = () => [[36, 46], [112, 46], [36, 124], [112, 124]].map(([x, y]) => pear(x, y, .98)).join('');
  const brush = (x, y, deg, c = '#8CCBF3', l = '#3F8DBF') => at(turn(R(-4, -4, 8, 34, 4, ...WOOD, 2.4) + R(-9, -18, 18, 15, 3, '#C9D3E0', '#8492A8', 2.4) + P('M-9-18H9v-11q-3 3-6 0-3 3-6 0-3 3-6 0z', c, l, 2.4), deg, 0, 0), x, y);
  const paintwindow = () => R(92, 0, 146, 156, 8, '#FFF6DF', '#D6AE74') + LN('M112 14h24M200 146h26M104 142h20', '#EBCF9C', 4) + at(R(0, 0, 88, 92, 6, '#D9F2FB', '#3F8DBF', 9) + LN('M44 0v92M0 46h88', '#3F8DBF', 7) + LN('M0 0h44M0 0v46', '#8CCBF3', 9), 124, 24) + person('dad', { arms: [LOW, ['M65 85q22-4 40-16', 106, 68]] }, 0, 8) + brush(116, 84, 62) + at(paintcan('#8CCBF3', '#3F8DBF'), 90, 116, .38);
  const welcome = () => R(96, 0, 118, 152, 8, '#FFF6DF', '#D6AE74') + R(114, 20, 78, 132, 6, '#8A5A3A', '#A86B32', 5) + P('M192 20l30 12v126l-30-6z', '#8CCBF3', '#3F8DBF') + C(214, 92, 3.4, '#FFD34D', '#D99A1B', 2) + person('grandma', { arms: [['M35 85q-16 0-26-10', 8, 74], OUT] }, 102, 8, 1) + at(Art.book.pupil[2](), 0, 18, .92);
  const weaselhide = () => at(weasel({ arms: [LOW, UP] }), 54, 0, 1) + put('bush', 0, 58, 1.24) + put('bush', 82, 66, 1.1) + put('tuft', 8, 124, .6) + put('tuft', 158, 124, .6);
  const piglethat = () => at(pig({ hat: at(CONE, 0, -7), top: ['#8FDCC4', '#3F9E84'], trim: C(50, 92, 2.4, '#fff') + C(50, 101, 2.4, '#fff') }), 0, 4);
  const littlepig = (x, y, s = .6, flip) => at(pig({ arms: [LOW, UP] }), flip ? x + 104 * s : x, y, s, flip);
  const pigs = n => Array.from({ length: n }, (_, i) => littlepig(4 + (i % 2) * 74 + (n === 3 && i === 2 ? 37 : 0), i < 2 ? 0 : 98, .68)).join('');

  /* Four piglets paint the house, the weasel brings the paint: "on", "ôn", "ơn". */
  const pighouse = () => `${wall(0, 0, 600, 360, '#D6F1FF')}${put('sun', 14, 8, .56)}${A('drift', put('cloud', 98, 22, .7))}${A('drift', put('cloud', 486, 10, .6))}${lawn(196)}
    ${R(218, 108, 214, 172, 8, '#FFF6DF', '#D6AE74', 4)}${wall(222, 112, 118, 98, '#FFC4BA')}${P('M222 210q14 16 26 0t24 0 24 0 24 0 20-8v-10H222z', '#FFC4BA')}${P('M196 116L325 18l130 98q-6 14-22 6L325 50 218 122q-16 8-22-6z', '#FF9A85', '#CB5A4A')}
    ${R(352, 170, 62, 108, 7, ...WOOD)}${C(403, 230, 4, '#FFD34D', '#D99A1B', 2.4)}${who('số bốn', at(four(), 362, 110, .46))}${R(248, 128, 54, 50, 6, '#BFE6FA', '#3F8DBF', 4)}${LN('M275 130v46M250 153h50', '#3F8DBF', 3.4)}
    ${who('lợn con', who('bốn', [146, 214, 282, 350].map((x, i) => littlepig(x, 214 + (i % 2) * 12, .62) + brush(x + 54, 248 + (i % 2) * 12, 14, '#FF8A80', '#CB4A55')).join('')))}
    ${who('lợn', who('lợn mẹ', at(pig({ hat: '', top: ['#C3A8F2', '#8464C8'], trim: P('M36 82h28l6 28q-20 7-40 0z', '#FFF6DF', '#8464C8', 2.6) }), 4, 142, 1.32)))}${who('nón', who('nón lá', at(CONE, 7, 152, 1.32)))}
    ${who('chồn', at(weasel({ arms: [LOW, OUT] }), 590, 128, 1.12, true))}${who('sơn', at(paintcan(), 414, 252, .74))}
    ${who('mèo con', put('kitten', 210, 20, .54))}${put('daisy', 548, 288, .5)}${put('tuft', 330, 322, .7)}${put('tuft', 160, 326, .6)}${put('cloverpatch', 40, 320, .5)}`;
  Object.assign(Art.stage, { pighouse });

  Art.add({
    cat: [104, 146, () => cat()], fox: [104, 146, () => fox()], candy: [132, 92, candy], scissors: [110, 136, scissors], waterfern: [140, 104, ferns], fatcat: [150, 138, fatcat], aodai: [120, 164, aodai],
    foxapple: [280, 174, foxapple], candygift: [246, 156, candygift], hangstar: [222, 176, hangstar], dryclothes: [256, 160, dryclothes],
    greens: [116, 132, greens], steamer: [182, 160, ship], mopping: [208, 160, mopping], bear: [104, 146, () => bear()], bridge: [200, 120, () => at(bridge(), 0, 8)], tent: [168, 138, () => at(tent(), 0, 6)], crane: [126, 146, () => at(crane(), 2, 0)], embroidery: [128, 122, hoop], gourd: [94, 142, gourd],
    grankid: [180, 150, grankid], crocbow: [252, 122, crocbow], porridge: [292, 166, porridge], steamerkid: [236, 178, steamerkid], washveg: [180, 164, washveg], paintbear: [244, 176, paintbear],
    axe: [122, 152, () => at(axe(), 14, 9)], babywrap: [120, 146, babywrap], laden: [168, 160, laden], frown: [136, 128, frown], pomegranate: [130, 122, pomegranate], postman: [122, 152, postman], firetruck: [190, 126, firetruck], tinychick: [130, 118, tinychick], hatsheep: [132, 152, hatsheep],
    chopwood: [234, 156, chopwood], postgran: [262, 160, postgran], catrescue: [260, 170, catrescue], sheepcart: [262, 142, sheepcart],
    table: [150, 96, () => table()], guitar: [140, 166, () => at(guitar(), 6, 14)], orchid: [150, 164, orchid], blanket: [152, 116, blanket], snake: [146, 126, () => at(snake(), 5, 0)], trousers: [120, 136, trousers], plums: [134, 108, plums], besties: [182, 156, besties], lizard: [168, 124, lizard],
    snakescarf: [152, 126, () => at(snakescarf(), 5, 0)], weighplums: [284, 162, weighplums], washfeet: [214, 190, washfeet], yard: [212, 160, yard], settable: [200, 164, settable], guitargirl: [152, 160, guitargirl], eatplum: [146, 146, eatplum],
    leafhat: [140, 132, leafhat], kitten: [116, 124, kitten], marbles: [130, 108, marbles], weasel: [108, 146, () => weasel()], four: [120, 120, four], kissmum: [176, 160, kissmum], paintcan: [146, 122, () => paintcan()], piglet: [116, 98, pigletpic], fourguavas: [152, 158, fourguavas],
    paintwindow: [242, 164, paintwindow], welcome: [228, 164, welcome], weaselhide: [210, 150, weaselhide], piglethat: [104, 156, () => at(piglethat(), 0, 6)], pigstwo: [156, 108, () => pigs(2)], pigsthree: [156, 200, () => pigs(3)], pigsfour: [156, 200, () => pigs(4)],
  });
})();
