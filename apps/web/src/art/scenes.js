/* Big pictures: lesson covers, the lake, the farm, the market tree, the night of lanterns, and the front-page meadow. */
import { Art, Pen } from './art.js';

(() => {
  const { P, LN, C, O, R, A, at, who } = Pen, put = Art.put;
  const ground = (w, h, y, far, near) => P(`M0 ${y}Q${w * .25} ${y - 34} ${w * .5} ${y - 6}T${w} ${y - 14}V${h}H0z`, far) + P(`M0 ${y + 24}Q${w * .3} ${y - 6} ${w * .62} ${y + 18}T${w} ${y + 10}V${h}H0z`, near);
  const sky = (w, h, c) => `<path d="M0 0h${w}v${h}H0z" fill="${c}"/>`;
  const waves = (y, w, c = '#fff') => A('drift', LN(Array.from({ length: Math.ceil(w / 150) }, (_, i) => `M${i * 150 + 14} ${y + (i % 2) * 12}q13-9 26 0t26 0`).join(''), c, 4));

  /* ---------- lesson covers: 160 x 160, safe area in the middle so a circle or a wide card can crop them ---------- */
  const land = (s, far, near, inner) => () => sky(160, 160, s) + ground(160, 160, 108, far, near) + inner();
  const water = (s, c, inner) => () => sky(160, 160, s) + P('M0 96Q40 76 80 92t80-6v80H0z', '#BFE8A8') + `<path d="M0 108h160v52H0z" fill="${c}"/>` + inner();
  const DAY = '#D6F1FF', DAWN = '#FFE7EE', GOLD = '#FFF1C9', FAR = '#C9EDB4', NEAR = '#A6DE93';
  /* The five reviews look alike: a worksheet with a stamp, and a friend from the lessons that it goes over. */
  const sheetOf = (s, row, friend) => land(s, FAR, NEAR, () => Pen.turn(R(36, 20, 76, 98, 8, '#FFFDF6', '#D9B98A') + [0, 1, 2].map(i => R(46, 32 + i * 24, 16, 15, 4, row[i], 'none') + LN(`M70 ${36 + i * 24}h32M70 ${44 + i * 24}h20`, '#D8DEE8', 4)).join(''), -6, 74, 70) + Art.leaves(108, 42, .36) + friend());
  const COVERS = {
    'math-g1-more': land(DAY, FAR, NEAR, () => put('twobaskets', 10, 44, .94)),
    'math-g1-market': land(GOLD, FAR, NEAR, () => put('grandma', 18, 20, .82) + put('basket', 80, 78, .62)),
    'math-g1-ten': water(DAY, '#8FD6F2', () => waves(122, 160) + put('fishpink', 28, 62, .7) + put('fishblue', 82, 82, .66) + put('fish', 44, 104, .72)),
    'math-g1-shape': () => sky(160, 160, '#6A62A8') + [[24, 30], [128, 24], [140, 78], [16, 90], [70, 14]].map(([x, y]) => A('twinkle', C(x, y, 2.6, '#FFE588'), '50% 50%')).join('') + P('M0 128Q80 98 160 128v40H0z', '#544C90') + put('lanternstar', 16, 34, .66) + put('lantern', 88, 38, .64),
    'math-pre-count': land(DAY, FAR, NEAR, () => put('strawberry', 14, 58, .58) + put('strawberry', 86, 54, .58) + put('strawberry', 46, 72, .7)),
    'math-g1-scale': land(DAWN, '#F6CFE0', '#F0B8D0', () => put('scale', 20, 34, .92)),
    'math-g1plus-pattern': land('#F1EBFE', '#D9CCF8', '#C6B4F1', () => put('scarf', 22, 38, .96)),
    'vi-pre-animals': land(DAWN, FAR, NEAR, () => put('hen', 40, 40, .78) + put('tuft', 8, 118, .6) + put('tuft', 112, 120, .6)),
    'vi-pre-ferry': water(DAWN, '#8FD6F2', () => put('ferry', 12, 34, .53)),
    'vi-pre-rain': land('#DCE8F5', FAR, NEAR, () => put('raincloud', 22, 22, .96)),
    'vi-g1-dinner': () => sky(160, 160, GOLD) + P('M0 112h160v50H0z', '#E8B47A') + LN('M0 114h160', '#C98A4B', 4) + put('ricebowl', 24, 32, 1),
    'vi-g1-kite': land(DAY, FAR, NEAR, () => put('cloud', 90, 22, .5) + put('kite', 28, 18, .94)),
    'vi-pre-tet': land(DAWN, '#FFD3E0', '#FFC1D3', () => put('mai', 20, 26, 1)),
    'vi-pre-vase': () => sky(160, 160, GOLD) + P('M0 118h160v44H0z', '#FFFDF6') + LN('M0 119h160', '#FF9FBB', 6) + put('vase', 20, 24, .74) + put('caneplate', 78, 92, .48),
    'vi-pre-crab': water('#DCE8F5', '#8FD6F2', () => put('heavyrain', 44, 6, .5) + waves(136, 160) + put('crab', 24, 66, .78)),
    'vi-pre-elephant': land(DAY, FAR, NEAR, () => put('elephantpick', 24, 24, .8)),
    'vi-pre-bat': land('#E6E0FD', FAR, NEAR, () => put('batletter', 10, 32, .8)),
    'vi-pre-plane': () => sky(160, 160, DAY) + put('cloud', 96, 14, .48) + put('cloud', -6, 32, .4) + A('bob', put('plane', 14, 44, .78)) + put('cloud', 22, 102, .78),
    'vi-pre-cat': water(DAY, '#8FD6F2', () => put('cat', 36, 6, .84) + put('boat', 12, 92, .6) + waves(146, 160)),
    'vi-pre-bear': land(DAY, FAR, NEAR, () => put('tent', 62, 20, .62) + put('bear', 26, 40, .8)),
    'vi-pre-pomegranate': () => sky(160, 160, GOLD) + put('laden', 14, 12, .82),
    'vi-pre-guitar': land(DAWN, '#F6CFE0', '#F0B8D0', () => put('guitargirl', 18, 12, .84)),
    'vi-pre-piglet': land(DAY, FAR, NEAR, () => put('piglethat', 26, 14, .86) + put('paintcan', 96, 88, .44)),
    'vi-pre-cricket': land('#DCD6FA', '#B7DDB0', '#9CCB97', () => put('cricketplay', 8, 20, .84)),
    'vi-pre-mushroom': land(DAY, FAR, NEAR, () => put('mushroom', 24, 26, .88)),
    'vi-pre-bird': () => sky(160, 160, '#6A65B0') + put('moon', 98, 6, .5) + put('star', 14, 14, .2) + put('star', 62, 6, .16) + put('star', 134, 74, .16) + put('sleepbird', 14, 24, .86),
    'vi-pre-spotdog': land(GOLD, FAR, NEAR, () => put('spotdog', 14, 36, .84)),
    'vi-pre-gecko': land(DAWN, FAR, NEAR, () => put('gecko', 18, 10, .84)),
    'vi-pre-squirrel': land(GOLD, FAR, NEAR, () => put('squirrel', 24, 16, .94)),
    'vi-pre-squid': water(DAY, '#8FD6F2', () => waves(130, 160) + put('squid', 28, 12, .88)),
    'vi-pre-tumbler': land(DAY, FAR, NEAR, () => put('tumbler', 24, 14, .92)),
    'vi-pre-parrot': land(DAWN, FAR, NEAR, () => put('peach', -14, 82, .7) + put('peach', 176, 82, .7, true) + put('parrot', 26, 6, .9)),
    'vi-pre-carrot': land(DAY, FAR, NEAR, () => put('carrot', 28, 6, .92)),
    'vi-pre-duck': water(DAY, '#8FD6F2', () => put('duckpen', 8, 16, .84) + waves(136, 160)),
    'vi-pre-cabbage': land(DAY, FAR, NEAR, () => put('rabbitcabbage', 14, 14, .82)),
    'vi-pre-chef': () => sky(160, 160, GOLD) + P('M0 118h160v44H0z', '#E8B47A') + LN('M0 119h160', '#C98A4B', 4) + put('chef', 22, 8, .92),
    'vi-pre-tiger': land('#E4F4DC', FAR, NEAR, () => put('tigercub', 28, 10, .92)),
    'vi-pre-doll': land(DAWN, '#F6CFE0', '#F0B8D0', () => put('doll', 30, 8, .94)),
    'vi-pre-frog': land(DAY, FAR, NEAR, () => put('frogswing', 8, 12, .74)),
    'vi-pre-seesaw': land(GOLD, FAR, NEAR, () => put('rabbit', 14, 24, .52) + put('teddy', 100, 16, .46) + put('seesaw', 6, 62, .66)),
    'vi-pre-moon': () => sky(160, 160, '#5F5AA6') + put('star', 16, 16, .18) + put('star', 126, 24, .2) + P('M0 122Q80 96 160 122v40H0z', '#7FAE9A') + put('fullmoon', 36, 4, .58) + put('rabbit', 48, 70, .62),
    'vi-pre-bee': land(DAY, FAR, NEAR, () => put('flower', 104, 74, .6) + put('daisy', 8, 104, .5) + put('bee', 6, 30, .74)),
    'vi-pre-magpie': land(DAWN, FAR, NEAR, () => put('magpie', 6, 20, .92)),
    'vi-pre-ant': land(DAY, '#F9E6B8', '#F1D79A', () => put('antleaf', 10, 26, .8)),
    'vi-pre-circus': land(GOLD, FAR, NEAR, () => put('circus', 16, 6, .68)),
    'vi-pre-butterfly': land(DAY, FAR, NEAR, () => put('butterflies', 10, 22, .78)),
    'vi-pre-deer': land(DAWN, FAR, NEAR, () => put('deer', 28, 6, .98)),
    'vi-pre-monkey': land(GOLD, FAR, NEAR, () => put('monkeybanana', 8, 18, .74)),
    'vi-pre-mouse': land(DAWN, FAR, NEAR, () => put('mousy', 26, 8, .92)),
    'vi-pre-magic': land(DAY, FAR, NEAR, () => put('magic', 24, 14, .62)),
    'vi-pre-potato': land(GOLD, FAR, NEAR, () => put('sweetpotato', 8, 34, .8)),
    'vi-pre-prince': land(DAWN, FAR, NEAR, () => put('prince', 16, 8, .84)),
    'vi-pre-cartoon': land(GOLD, FAR, NEAR, () => put('cartoon', 8, 14, .74)),
    'vi-pre-owl': land(DAWN, FAR, NEAR, () => put('owl', 14, 14, .8)),
    'vi-pre-bus': land(GOLD, FAR, NEAR, () => put('bus', 8, 46, .68)),
    'vi-pre-muntjac': land(DAY, FAR, NEAR, () => put('muntjac', 20, 10, .98)),
    'vi-pre-clown': land(GOLD, FAR, NEAR, () => put('clown', 14, 8, .82)),
    'vi-pre-ship': land(DAY, '#8FD3F2', '#5FB7E0', () => put('ship', 6, 34, .62)),
    'vi-pre-festival': land('#5D58A6', '#4E8A78', '#3F7866', () => put('lanternstar', 26, 20, .94)),
    'vi-pre-review-1': sheetOf(DAY, ['#FFB3C3', '#FFD97A', '#9ADCF5'], () => put('turtle', 52, 72, .78)),
    'vi-pre-review-2': sheetOf(GOLD, ['#FFC59B', '#9ADCF5', '#B8E8A4'], () => put('rabbit', 74, 62, .6)),
    'vi-pre-review-3': sheetOf('#E6F7DA', ['#FFD97A', '#FFB3C3', '#C9B4F8'], () => put('bee', 62, 82, .44)),
    'vi-pre-review-4': sheetOf(DAWN, ['#9ADCF5', '#FFC59B', '#FFD97A'], () => put('monkeybanana', 50, 78, .46)),
    'vi-pre-review-5': sheetOf('#E4DEFA', ['#C9B4F8', '#B8E8A4', '#FFC59B'], () => put('bus', 54, 86, .48)),
    'vi-pre-test': sheetOf('#FFE1E6', ['#9ADCF5', '#FFD97A', '#B8E8A4'], () => put('cup', 56, 62, .72)),
    'en-g1-farm': land(DAY, FAR, NEAR, () => put('barn', 78, 36, .44) + put('cow', 24, 52, .82)),
    'en-g1-toys': land(GOLD, '#FFDDB8', '#FFCE9E', () => put('teddy', 30, 26, .96)),
    'en-g1-colours': land('#F1EBFE', '#D9CCF8', '#C6B4F1', () => put('palette', 22, 32, .98))
  };
  Art.covers = Object.keys(COVERS);
  Art.cover = (id, cls = '') => Art.svg(160, 160, COVERS[id](), `cover ${cls}`, 'preserveAspectRatio="xMidYMid slice"');

  /* ---------- scenes that fill a stage: 600 x 360 ---------- */
  /* story: the same lake, drawn for the reading text (the stork has a big fish, the child has a small one) */
  const lake = story => `${sky(600, 360, '#D6F1FF')}${put('sun', 478, 8, .72)}${A('drift', put('cloud', 60, 26, .9))}${A('drift', put('cloud', 300, 14, .7))}
    ${P('M0 176q30-86 76-84 36 2 52 56 24-40 58-36 40 6 62 64z', '#BFE3DC')}${P('M330 176q26-62 66-62 32 2 48 40 30-34 66-26 50 10 90 60v-12z', '#CBE9DD')}
    ${P('M0 176Q120 134 260 164T600 150v60H0z', '#B9E6A2')}<path d="M0 186h600v174H0z" fill="#9ADCF5"/><path d="M0 186h600v16H0z" fill="#B9E9FA"/>${waves(224, 600)}${waves(330, 600)}
    ${P('M600 210q-124 4-172 60-14 60 40 90h132z', '#A6DE93', '#6DB765', 3.4)}${put('bamboo', 512, 82, .92)}${put('tuft', 446, 322, .8)}
    ${A('bob', `${who('bà', put('grandma', 84, 92, .98))}${who('bé', put('kid', 192, 114, .84) + (story ? put('fishpink', 262, 152, .44) : ''))}${who('đò', put('boat', 62, 206, 1.12))}`)}${waves(282, 300)}
    ${who('cò', put('stork', 446, 142, 1))}${who('cá', story ? A('sway', put('fish', 354, 148, 1), '100% 50%') : A('leap', put('fish', 326, 190, .9), '50% 100%'))}${put('lotus', 26, 292, .72)}${put('lotus', 300, 306, .56)}`;
  const farm = () => `${sky(600, 360, '#D6F1FF')}${put('sun', 24, 10, .7)}${A('drift', put('cloud', 180, 22, .8))}${A('drift', put('cloud', 420, 16, .7))}${ground(600, 360, 158, '#CDEEB6', '#B4E49E')}
    ${put('barn', 226, 40, .96)}${put('hay', 396, 112, .74)}${put('tree', 500, 28, .94)}${put('fence', 0, 128, .8)}${put('fence', 116, 128, .8)}${put('fence', 380, 146, .8)}${put('fence', 494, 146, .8)}
    ${O(494, 300, 118, 46, '#9ADCF5', '#5FB7E0')}${O(300, 316, 74, 26, '#D9A986', '#B9805A')}
    ${who('cow', put('cow', 34, 152, 1))}${who('sheep', put('sheep', 366, 150, .92))}${who('pig', put('pig', 238, 222, .94))}${who('duck', A('bob', put('duck', 452, 214, .92)))}${O(506, 312, 48, 9, '#9ADCF5')}${LN('M462 310q44-9 88 0', '#fff', 3.4)}${who('hen', put('hen', 116, 246, .92))}${put('cloverpatch', 14, 296, .8)}${put('daisy', 208, 200, .5)}`;
  const market = () => `${sky(600, 360, '#FFF1C9')}${put('sun', 20, 14, .7)}${A('drift', put('cloud', 130, 24, .7))}${ground(600, 360, 216, '#CDEEB6', '#B4E49E')}
    ${P('M290 190q2 70-26 128h112q-24-58-20-128z', '#D9A06A', '#9C6A3C')}${A('breathe', Pen.fluff([[214, 134, 62], [318, 76, 84], [424, 132, 62], [262, 170, 48], [372, 172, 50], [318, 160, 56]], '#A5E08F', '#57A85B', 7) + C(262, 62, 14, '#C6F0B0') + C(392, 96, 12, '#C6F0B0') + C(206, 128, 10, '#C6F0B0'))}
    ${put('grandma', 66, 184, 1.1)}${put('kid', 452, 206, .98)}${put('cloverpatch', 180, 306, .7)}${put('daisy', 558, 280, .7)}`;
  const night = () => `${sky(600, 360, '#5F5AA6')}${P('M0 0h600v120Q300 180 0 120z', '#6E68B8')}${put('moon', 496, 14, .8)}${[[40, 40], [150, 26], [250, 52], [360, 24], [440, 70], [560, 130], [90, 120], [300, 130]].map(([x, y]) => A('twinkle', C(x, y, 3, '#FFE588'), '50% 50%')).join('')}${P('M0 306Q150 262 320 300t280-20v90H0z', '#4B4589')}`;
  Object.assign(Art, { stage: { lake: () => lake(), story: () => lake(true), farm, market, night }, scene(name, cls = '') { return Art.svg(600, 360, Art.stage[name](), `scene ${cls}`, 'preserveAspectRatio="xMidYMid slice"'); } });

  /* ---------- the meadow at the bottom of the front page ---------- */
  Art.meadow = () => Art.svg(1600, 460, `${P('M0 300V230q80-120 180-110 90 10 130 90 60-70 150-50 90 20 130 90v50z', '#C2E8DC')}${P('M980 300q90-176 200-166 70 10 110 70 60-60 140-40 100 26 170 90v50z', '#CBECDD')}
    ${P('M0 250Q300 130 760 226T1600 190v270H0z', '#CDEEB6')}${P('M0 262q190-58 420-20M0 286q210-50 470-14M1180 232q210-30 420-4M1120 256q240-32 480-8', 'none', '#B2DE9A', 6)}${P('M0 330Q420 240 860 318T1600 286v174H0z', '#B0E29A')}
    ${put('bamboo', 330, 96, 1.2)}${put('tree', 110, 130, 1.2)}${put('tree', 1330, 92, 1.3)}${put('house', 1180, 150, 1)}${A('drift', put('kidhat', 676, 142, .8) + put('buffalo', 606, 196, 1))}${put('kite', 236, 12, .74)}${put('rabbit', 1050, 250, .92)}${put('turtle', 850, 268, 1)}${put('hen', 260, 300, .8)}
    ${[[40, 340], [420, 376], [640, 360], [860, 402], [1120, 380], [1290, 340], [1470, 372]].map(([x, y], i) => put(i % 2 ? 'cloverpatch' : 'daisy', x, y - (i % 2 ? 0 : 20), .9)).join('')}${[[180, 390], [560, 404], [760, 388], [1000, 396], [1230, 410], [1540, 384]].map(([x, y]) => put('tuft', x, y, 1)).join('')}`, 'meadow', 'preserveAspectRatio="xMidYMax slice"');
  Art.family = () => Art.svg(330, 190, `${put('dad', 34, 14, 1.14)}${put('mum', 184, 16, 1.12)}${put('kid', 118, 56, .9)}`, 'family');
  Art.pupils = () => Art.svg(330, 190, `${put('pupil', 60, 26, 1.1)}${put('girl', 156, 26, 1.1)}${put('butterfly', 14, 30, .8)}${put('cloverpatch', 4, 128, .8)}${put('daisy', 278, 104, .84)}`, 'pupils');
})();
