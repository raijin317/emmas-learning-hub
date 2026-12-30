/* Shared by the picture files of the spelling lessons from 21 on: colours, arms, furniture, landscape, and the people and animals drawn for them. */
import { Art, Pen } from './art.js';

export const K = (() => {
  const { P, LN, C, O, R, LIMB, A, at, eye, eyes, cheeks, smile, face, fluff, turn, wall, WOOD, LEAFY, STEEL } = Pen, put = Art.put, { beast } = Art.cast;
  const GOLD = ['#FFD468', '#D99A1B'], SKYB = ['#8CCBF3', '#3F8DBF'], ROSE = ['#FF9FBB', '#D9577F'], RED = ['#FF8A80', '#CB4A55'], VIO = ['#C9B4F8', '#7F5FCB'], DARK = ['#5A4038', '#3E2A25'], SKIN = ['#FFE2CA', '#D79C7B'], CLAY = ['#D98E5F', '#9C5A34'], PALE = ['#FFFDF6', '#C9B79A'];
  const hair = d => P(d, ...DARK, 2.6);

  /* small things */
  const blade = (d, c = LEAFY[0]) => P(d, c, LEAFY[1], 2.6);
  const bloom = (x, y, s, c, l, mid = '#FFD34D') => at([0, 72, 144, 216, 288].map(d => turn(P('M0-3Q-15-12-9-27 0-33 9-27 15-12 0-3z', c, l, 2.6), d, 0, 0)).join('') + C(0, 0, 7, mid, l, 2.2), x, y, s);
  const spark = (x, y, s = 1) => at(A('twinkle', P('M0-11Q2-2 11 0 2 2 0 11-2 2-11 0-2-2 0-11z', '#FFE588', '#E5B437', 2), '50% 50%'), x, y, s);
  const heart = (x, y, s = 1) => at(P('M0 5Q-8-8-14-2-18 7 0 18 18 7 14-2 8-8 0 5z', '#FF8AA3', '#D9577F', 2.6), x, y, s);
  const note = (x, y, s = 1) => at(A('bob', LN('M6 24V4l16-4v18', '#7F5FCB', 4) + O(2, 25, 6, 4.6, '#C9B4F8', '#7F5FCB', 2.6) + O(18, 19, 6, 4.6, '#C9B4F8', '#7F5FCB', 2.6)), x, y, s);
  const ripples = (...list) => list.map(([x, y]) => LN(`M${x} ${y}q9-8 18 0t18 0`, '#fff', 4)).join('');
  const steam = (x, y) => A('steam', LN(`M${x} ${y}q-7-7 0-14t0-13M${x + 20} ${y - 4}q-7-7 0-14t0-13`, '#C6D6E4', 4.4), '50% 100%');
  const bubbles = list => list.map(([x, y, r]) => C(x, y, r, '#fff', '#B9DCEF', 2)).join('');
  const rays = (d, c = '#FFB04D') => LN(d, c, 4); // short strokes that say "a sound" or "a knock"
  const breeze = (x, y, s = 1) => at(LN('M0 0h26q10-1 9-10-4-8-11-3M4 12h38q10 1 9 10-4 7-11 2M-2 24h20', '#8FC7E8', 4), x, y, s);

  /* landscape */
  const lawn = (y, far = '#CDEEB6', near = '#B0E29A') => P(`M0 ${y}Q150 ${y - 44} 320 ${y - 18}T600 ${y - 16}V360H0z`, far) + P(`M0 ${y + 36}Q170 ${y - 4} 340 ${y + 12}T600 ${y + 8}V360H0z`, near);
  const hillside = (y, c = '#CBE9DD') => P(`M0 ${y}q90-80 210-60 90-50 190-10 100-30 200 40v90H0z`, c);
  const day = (sunx = 14, c1 = 268, c2 = 470) => wall(0, 0, 600, 360, '#D6F1FF') + put('sun', sunx, 6, .5) + A('drift', put('cloud', c1, 10, .56)) + A('drift', put('cloud', c2, 22, .46));
  const treebase = (h = 78) => P(`M68 ${84 - h}h58q-6 ${h * .6} 6 ${h}q12 22 58 32-22 14-52 4-8 14-34 14t-36-14q-32 8-58-4 46-10 56-32 10-${h * .4} 2-${h}z`, ...WOOD) + LN(`M86 ${92 - h}q-2 ${h * .6}-10 ${h * .9}M108 ${92 - h}q-2 ${h * .5} 8 ${h * .92}M60 104q-12 8-26 10M136 102q12 10 26 12`, '#B87A3E', 4);
  const crown = (list, more = '', c = '#A5E08F', l = '#57A85B') => A('breathe', fluff(list, c, l, 7) + more);
  const pond = (x, y, rx, ry) => O(x, y, rx, ry, '#9ADCF5', '#5FB7E0', 4);

  /* the house */
  const table = (w = 150, h = 72) => P(`M16 20l-8 ${h}h14l8-${h}zM${w - 16} 20l8 ${h}h-14l-8-${h}z`, WOOD[0], WOOD[1]) + P(`M14 24h${w - 28}v16H14z`, '#D59658', WOOD[1]) + R(0, 6, w, 22, 9, '#F2C583', WOOD[1]) + LN(`M16 14h${w * .4}`, '#FFE6BC', 4);
  const basin = (x, y, s = 1, c = SKYB) => at(P('M4 20h112l-10 30q-46 14-92 0z', ...c) + O(60, 20, 57, 14, '#D9F2FB', c[1]), x, y, s);
  const pane = (x, y, w, h, night) => R(x, y, w, h, 8, night ? '#6A65B0' : '#BFE9FA', '#C98A4B', 6) + (night ? '' : `<path d="M${x + 3} ${y + h * .75}q${w * .25}-18 ${w * .5}-4t${w * .5 - 6}-6v${h * .25 + 6}h-${w - 6}z" fill="#B4E49E"/>`) + LN(`M${x + w / 2} ${y + 2}v${h - 4}M${x + 2} ${y + h / 2}h${w - 4}`, '#C98A4B', 4.4);
  const bed = (inner, c = SKYB) => R(0, 6, 116, 60, 12, ...WOOD) + O(58, 60, 46, 20, '#fff', '#B9CBDD') + inner + P('M2 92q56-14 112 0v58q0 10-10 10H12q-10 0-10-10z', ...c) + P('M2 92q56-14 112 0v16q-56-12-112 0z', '#fff', c[1], 2.6) + [[26, 128], [58, 120], [90, 128], [42, 146], [76, 146]].map(([x, y]) => C(x, y, 4, '#fff')).join('') + LN('M4 160v10M112 160v10', WOOD[1], 7);
  const room = (c = '#FFF1DC', floor = '#F0C893') => wall(0, 0, 600, 262, c) + wall(0, 258, 600, 102, floor) + LN('M0 260h600', '#D6A469', 5) + LN('M0 294h600M0 328h600M90 262v32M260 262v32M430 262v32M170 296v32M350 296v32M520 296v32M80 330v30M250 330v30M440 330v30', '#E3B47A', 2.6);
  const openbook = (x, y, s = 1, c = SKYB) => at(P('M0 8Q18-2 34 8 50-2 68 8v36q-18-8-34 2Q18 36 0 44z', '#FFFDF6', c[1]) + P('M-3 12v36q20-8 37 2 17-10 37-2V12', 'none', c[1], 3.4) + LN('M34 9v36', c[1], 2.6) + LN('M8 17q10-4 18 1M8 26q10-4 18 1M42 18q8-5 18-1M42 27q8-5 18-1', '#B9C6D6', 2.6), x, y, s);
  const bookback = (x, y, s = 1, c = SKYB) => at(P('M0 6Q17-2 34 6 51-2 68 6v40q-17-8-34 0-17-8-34 0z', ...c) + P('M4 4Q18-6 34 4 50-6 64 4', 'none', '#fff', 4) + LN('M34 6v40', c[1], 3) + C(17, 24, 6, '#FFE588') + C(51, 24, 6, '#FFE588'), x, y, s);
  const bucket = (x, y, s = 1, c = RED) => at(LN('M6 14Q30-26 54 14', c[1], 4) + P('M4 14h52l-8 44q-18 6-36 0z', ...c) + O(30, 14, 26, 6, '#fff', c[1], 2.6), x, y, s);
  const wicker = (x, y, s = 1, inside = '') => at(inside + P('M0 18h100l-12 46q-38 10-76 0z', ...WOOD) + LN('M6 34h88M10 50h80M26 20l5 46M50 20v48M74 20l-5 46', '#B87A3E', 3) + R(-4, 12, 108, 12, 6, '#F2C583', WOOD[1]), x, y, s);
  const plate = (x, y, s = 1, inside = '', c = SKYB) => at(O(60, 34, 60, 17, '#fff', c[1]) + O(60, 31, 44, 11, '#EAF6FD', c[0], 2.6) + inside, x, y, s);
  const dish = (x, y, s = 1, inside = '', c = SKYB) => at(O(40, 20, 38, 10, '#fff', c[1]) + inside + P('M2 20q0 30 38 30t38-30q-38 16-76 0z', '#fff', c[1]) + LN('M14 34q8 7 14 0M52 36q8 6 14-2', c[0], 3.4), x, y, s);

  /* people: 104 x 146. An arm is [path, hand x, hand y] */
  const LOW = ['M35 85q-12 6-14 18', 20, 105], LOWR = ['M65 85q12 6 14 18', 80, 105], UP = ['M65 85q12-3 17-16', 83, 66], UPL = ['M35 85q-12-3-17-16', 17, 66], OUT = ['M65 85q14 4 26-3', 92, 81], OUTL = ['M35 85q-14 4-26-3', 8, 81], HUG = [['M35 85q-6 12 6 18', 42, 100], ['M65 85q6 12-6 18', 58, 100]], HIGH = [['M35 85q-26-10-28-40', 6, 42], ['M65 85q26-10 28-40', 94, 42]];
  const person = (name, more, x = 0, y = 0, s = 1, flip) => at(Art.cast[name](more), flip ? x + 104 * s : x, y, s, flip);
  const fist = (x, y, c = SKIN) => C(x, y, 5.8, ...c, 2.6);
  const chair = (x, y, s = 1, c = WOOD, flip) => at(LN('M12 0v104M58 58v46', c[1], 11) + LN('M12 0v104M58 58v46', c[0], 5) + R(4, 52, 62, 13, 6, ...c) + LN('M12 14h0M12 30h0', c[1], 4), x, y, s, flip);

  /* the new faces */
  const NOSE = (c = '#8A4248') => O(50, 56, 4, 3, c) + LN('M44 61q3 4 6 0 3 4 6 0', '#8A4248', 2.4);
  const SILVER = ['#ECEBF0', '#A3A1B4'];
  const grandpa = more => Art.cast.dad({ top: ['#D9B98C', '#9A7446'], legs: ['#8A7468', '#5F4D44'], shoe: '#A9745B', hair: P('M16 50q-6-20 6-26-2 14 0 26zM84 50q6-20-6-26 2 14 0 26z', ...SILVER, 2.6) + P('M26 24q24-18 48 0-24-6-48 0z', ...SILVER, 2.4), trim: LN('M50 82v26', '#9A7446', 2.4) + [90, 99].map(y => C(50, y, 2.2, '#fff')).join(''), face: LN('M31 41q6-4 12-1M57 40q6-3 12 1', '#B9B7C6', 4) + P('M36 63q14-5 28 0 0 17-14 22-14-5-14-22z', ...SILVER, 2.4) + smile(50, 66, 4.5), ...more });
  const STRIPE = '#7E4A24', TIG = ['#FFB55F', '#C9702A'], APE = ['#B98058', '#7C4E30'], LEAFG = ['#B6E77F', '#679F38'], DEER = ['#E9B27A', '#A8703C'], MOUSE = ['#C4CBDB', '#7F8AA8'];
  const tiger = more => beast({ c: TIG, light: '#FFF6E8', tail: A('sway', LIMB('M66 108q30 6 30-30', ...TIG, 9) + LN('M88 104l7 6M96 92l9 1', STRIPE, 4), '0% 90%'), ears: C(23, 23, 11, ...TIG) + C(77, 23, 11, ...TIG) + C(23, 23, 5, '#FFF6E8') + C(77, 23, 5, '#FFF6E8'), mask: LN('M50 20v12M41 21l3 9M59 21l-3 9M18 44l10 2M18 53l9-1M82 44l-10 2M82 53l-9-1', STRIPE, 4.4), snout: O(50, 60, 14, 10, '#FFF6E8') + NOSE('#FF8AA3') + LN('M27 61l-12 1M73 61l12 1', '#C9702A', 2), ...more });
  const monkey = more => beast({ c: APE, light: '#FBE0C4', tail: A('sway', LIMB('M66 108q32 8 34-20 0-16-12-14-8 4-2 12', ...APE, 6), '0% 90%'), ears: C(15, 48, 12, ...APE) + C(85, 48, 12, ...APE) + C(15, 48, 6, '#FBE0C4') + C(85, 48, 6, '#FBE0C4') + P('M42 22q0-14 8-16 2 6 0 8 8-4 10 0-4 8-8 10z', ...APE, 2.4), mask: P('M50 38q-6-12-18-6-12 8-6 22 2 18 24 19t24-19q6-14-6-22-12-6-18 6z', '#FBE0C4'), snout: C(47, 56, 1.6, '#8A5A3A') + C(53, 56, 1.6, '#8A5A3A') + LN('M41 62q9 8 18 0', '#8A4248', 2.8), ...more });
  const frogman = (o = {}) => at(`${LIMB('M38 104v13', ...LEAFG, 11)}${LIMB('M62 104v13', ...LEAFG, 11)}${O(33, 125, 14, 5.5, ...LEAFG, 2.6)}${O(67, 125, 14, 5.5, ...LEAFG, 2.6)}${(o.arms || [LOW, UP]).map(([d, x, y]) => LIMB(d, ...LEAFG, 8) + C(x, y, 6.4, ...LEAFG, 2.6)).join('')}
    ${P('M34 78q16-9 32 0l9 31q-25 10-50 0z', ...LEAFG)}${O(50, 98, 15, 13, '#F1FBDC')}${o.trim || ''}${A('nod', C(28, 23, 14, ...LEAFG) + C(72, 23, 14, ...LEAFG) + O(50, 49, 38, 27, ...LEAFG) + (o.shut ? LN('M20 24q8 7 16 0M64 24q8 7 16 0', '#3A2C32', 3) : C(28, 22, 9.5, '#fff', LEAFG[1], 2.4) + C(72, 22, 9.5, '#fff', LEAFG[1], 2.4) + eye(29, 23, 6.4) + eye(71, 23, 6.4)) + cheeks(50, 53, 28, 5) + LN('M31 54q19 14 38 0', '#4C7A28', 3) + (o.hat || ''), '50% 95%')}`, 2, 14);
  const deer = more => beast({ c: DEER, light: '#FFF6E8', tail: C(28, 104, 6, '#FFF6E8', DEER[1], 2.4), ears: LIMB('M35 22q-4-14-16-18M29 10l0-14M65 22q4-14 16-18M71 10l0-14', '#D9A05C', '#8F6442', 4) + O(10, 36, 13, 7, ...DEER, 3, 22) + O(90, 36, 13, 7, ...DEER, 3, -22) + O(11, 36, 7, 3.4, '#FFD9C4', 'none', 0, 22) + O(89, 36, 7, 3.4, '#FFD9C4', 'none', 0, -22), mask: [[38, 30, 3], [50, 25, 3.4], [62, 30, 3]].map(([x, y, r]) => C(x, y, r, '#FFF6E8')).join(''), snout: O(50, 60, 14, 10, '#FFF6E8') + NOSE('#7A4A3A'), trim: [[41, 88, 2.6], [59, 88, 2.6], [36, 102, 2.6], [64, 102, 2.6]].map(([x, y, r]) => C(x, y, r, '#FFF6E8')).join(''), ...more });
  const mouse = more => beast({ c: MOUSE, light: '#fff', tail: A('sway', LN('M64 108q34 8 36-22 0-14-10-12', '#E59AAB', 5), '0% 90%'), ears: C(18, 24, 17, ...MOUSE) + C(82, 24, 17, ...MOUSE) + C(18, 24, 10, '#FFC9D4') + C(82, 24, 10, '#FFC9D4'), mask: '', snout: O(50, 58, 5, 4, '#FF8AA3', '#D9577F', 2) + LN('M44 64q3 4 6 0 3 4 6 0', '#8A4248', 2.4) + LN('M28 58l-13-2M28 63l-13 3M72 58l13-2M72 63l13 3', '#7F8AA8', 2.2), ...more });
  Object.assign(Art.cast, { grandpa, tiger, monkey, frogman, deer, mouse });

  return { GOLD, SKYB, ROSE, RED, VIO, DARK, SKIN, CLAY, PALE, hair, blade, bloom, spark, heart, note, ripples, steam, bubbles, rays, breeze, lawn, hillside, day, treebase, crown, pond, table, basin, pane, bed, room, openbook, bookback, bucket, wicker, plate, dish, LOW, LOWR, UP, UPL, OUT, OUTL, HUG, HIGH, person, fist, chair };
})();
