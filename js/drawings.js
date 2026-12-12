// Dibujos infantiles (SVG, 100×100) de las costumbres de cada comunidad:
// plato típico, fiesta popular, personaje histórico y construcción u obra de arte (y uno común para la capital).

const O = '#3b2f2f'; // contorno
const SKIN = '#f6cba5';
const SKIN_TAN = '#d9a066';
const GOLD = '#f6c445';
const RED = '#e5483f';
const CLAY = '#c0703c';
const STONE = '#e3cfa6';
const STONE_DARK = '#c7ad7f';
const GREEN = '#4caf50';
const LEAF = '#7cc26a';

// ---------- piezas básicas ----------

const c = (cx, cy, r, fill, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${x}/>`;
const e = (cx, cy, rx, ry, fill, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${x}/>`;
const p = (d, fill = 'none', x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
const r = (x0, y0, w, h, fill, rx = 0, x = '') => `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${x}/>`;
const NS = 'stroke="none"';
const thin = (w = 1.4) => `stroke-width="${w}"`;
const dots = (pts, rad, fill, x = NS) => pts.map(([a, b]) => c(a, b, rad, fill, x)).join('');

const plate = (cy = 64, rx = 42, ry = 20) => e(50, cy, rx, ry, '#fff') + e(50, cy - 1, rx - 8, ry - 6, '#eef3f8', thin());
const steam = (xs, y = 30) => xs.map((x) => p(`M${x},${y} q-5,-6 0,-12 q5,-6 0,-12`, 'none', `stroke="#b8c7d6" ${thin(2.4)}`)).join('');
const flower = (cx, cy, rad, petal, center = GOLD) =>
  [0, 72, 144, 216, 288].map((a) => c((cx + rad * Math.cos((a * Math.PI) / 180)).toFixed(1), (cy + rad * Math.sin((a * Math.PI) / 180)).toFixed(1), rad * 0.85, petal, thin(1.2))).join('') +
  c(cx, cy, rad * 0.7, center, thin(1.2));
const star = (cx, cy, rad, fill) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? rad * 0.45 : rad;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};
const hill = (fill = '#9ad06e') => p('M0,84 Q30,72 60,80 T100,76 V100 H0 Z', fill, NS);
const waves = (y, fill = '#4fb3e8') => p(`M0,${y} q8,-5 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0 V100 H0 Z`, fill);
const crenels = (x0, y0, n, w, fill) => Array.from({ length: n }, (_, i) => r(x0 + i * w * 2, y0, w, w * 0.9, fill)).join('');
const archWin = (x, y, w, h, fill = '#5a3e2b') => p(`M${x},${y + h} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} V${y + h} Z`, fill, thin(1.4));
const tower = (x, y, w, h, fill, roof) =>
  r(x, y, w, h, fill) + (roof ? p(`M${x - 2},${y} L${x + w / 2},${y - roof} L${x + w + 2},${y} Z`, '#5e6b7a') : crenels(x, y - w * 0.22, Math.ceil(w / 8), w / Math.ceil(w / 8) / 2, fill));

// ---------- personajes ----------

const HAIR = {
  short: (h) => p('M32,44 Q30,22 50,22 Q70,22 68,44 Q64,31 50,31 Q36,31 32,44 Z', h),
  bald: (h) => p('M32,46 Q31,36 35,34 L36,46 Z', h) + p('M68,46 Q69,36 65,34 L64,46 Z', h),
  tonsure: (h) => p('M32,46 Q30,28 40,26 Q42,34 50,34 Q58,34 60,26 Q70,28 68,46 Q64,36 50,38 Q36,36 32,46 Z', h),
  long: (h) => p('M30,72 Q24,40 34,26 Q50,14 66,26 Q76,40 70,72 Q64,58 66,44 Q60,30 50,30 Q40,30 34,44 Q36,58 30,72 Z', h),
  bun: (h) => c(50, 20, 8, h) + p('M32,46 Q30,24 50,24 Q70,24 68,46 Q66,34 56,32 L50,28 L44,32 Q34,34 32,46 Z', h),
  wild: (h) =>
    p('M26,66 L30,54 L24,46 L31,40 L27,30 L36,28 L38,18 L46,22 L52,14 L57,22 L66,18 L66,28 L74,30 L70,40 L77,46 L70,54 L74,66 Q66,52 66,42 Q60,30 50,30 Q40,30 34,42 Q34,52 26,66 Z', h),
};
const BEARD = {
  full: (h) => p('M33,48 Q34,74 50,76 Q66,74 67,48 Q64,60 50,62 Q36,60 33,48 Z', h) + p('M42,56 Q50,52 58,56 Q50,60 42,56 Z', h, thin(1.2)),
  long: (h) => p('M33,48 Q32,84 50,90 Q68,84 67,48 Q64,60 50,62 Q36,60 33,48 Z', h) + p('M42,56 Q50,52 58,56 Q50,60 42,56 Z', h, thin(1.2)),
  goatee: (h) => p('M42,56 Q50,51 58,56 Q50,59 42,56 Z', h, thin(1.2)) + p('M46,62 Q50,72 54,62 Z', h, thin(1.2)),
  mustache: (h) => p('M40,57 Q50,50 60,57 Q50,58 40,57 Z', h, thin(1.2)),
  pointed: (h) => p('M35,50 Q38,70 50,80 Q62,70 65,50 Q60,60 50,61 Q40,60 35,50 Z', h) + p('M42,56 Q50,52 58,56 Q50,59 42,56 Z', h, thin(1.2)),
};
const HAT = {
  crown: () => p('M34,28 L33,12 L41,20 L50,8 L59,20 L67,12 L66,28 Z', GOLD) + c(50, 18, 2.4, RED, thin(1)) + c(40, 23, 1.8, '#3d8bfd', thin(1)) + c(60, 23, 1.8, '#3d8bfd', thin(1)),
  turban: () => p('M30,38 Q28,14 50,12 Q72,14 70,38 Q60,30 50,31 Q40,30 30,38 Z', '#fffaf0') + p('M34,30 Q50,20 66,30 M36,22 Q50,16 64,24', 'none', thin(1.4)),
  hood: (h) => p('M26,90 Q22,30 50,20 Q78,30 74,90 Z', h),
  helmet: () => p('M30,34 Q50,8 70,34 Z', '#c3ccd6') + p('M24,36 Q50,26 76,36 Q50,32 24,36 Z', '#aab4c0') + p('M44,14 Q50,2 56,14', '#aab4c0'),
  beret: (h = '#2b3a67') => p('M30,32 Q32,16 52,16 Q72,18 70,32 Q50,26 30,32 Z', h) + c(52, 15, 2.5, h),
  veil: () => p('M28,80 Q24,36 34,26 Q50,18 66,26 Q76,36 72,80 Q66,56 66,44 Q60,32 50,32 Q40,32 34,44 Q34,56 28,80 Z', '#fffaf0'),
  boater: () => e(50, 28, 24, 5, '#f2d38b') + p('M38,28 V18 H62 V28 Z', '#f2d38b') + r(38, 22, 24, 4, '#c0392b', 0, thin(1)),
};
const ACC = {
  book: () => p('M64,74 L80,70 L96,74 V94 L80,90 L64,94 Z', '#2f7d4f') + p('M80,70 V90', 'none'),
  openbook: () => p('M62,78 Q71,72 80,78 Q89,72 98,78 V96 Q89,90 80,96 Q71,90 62,96 Z', '#fff') + p('M80,78 V96 M66,82 H76 M66,87 H76 M84,82 H94 M84,87 H94', 'none', thin(1.2)),
  scroll: () => r(66, 70, 26, 22, '#f8ecc6', 2) + c(66, 81, 4, '#e8d49a') + c(92, 81, 4, '#e8d49a') + p('M71,76 H87 M71,81 H87 M71,86 H82', 'none', thin(1.2)),
  quill: () => p('M70,94 Q72,74 92,60 Q86,80 70,94 Z', '#fff') + p('M70,94 L84,72', 'none', thin(1.2)) + r(62, 86, 12, 10, '#2b3a67', 2),
  palette: () =>
    p('M62,84 Q62,68 80,68 Q98,68 96,82 Q94,92 84,88 Q78,86 76,92 Q72,98 66,94 Q62,90 62,84 Z', '#e6b67a') +
    c(70, 78, 2.8, RED, NS) + c(78, 74, 2.8, GOLD, NS) + c(87, 76, 2.8, '#3d8bfd', NS) + c(90, 83, 2.8, GREEN, NS) +
    p('M70,98 L92,58', 'none', `stroke="${O}" stroke-width="4"`) + p('M70,98 L92,58', 'none', `stroke="#8d6e63" stroke-width="2"`),
  wheel: () => c(80, 80, 15, '#fff') + c(80, 80, 9, '#f8ecc6') + c(80, 80, 3, RED) + p('M80,65 V95 M65,80 H95 M69,69 L91,91 M91,69 L69,91', 'none', thin(1)),
  map: () => r(62, 68, 34, 26, '#f8ecc6', 3) + p('M66,90 Q70,76 76,80 Q80,72 84,76 Q86,84 82,90 Z', LEAF, thin(1.2)) + p('M88,72 Q92,80 90,88', 'none', thin(1.2)) + c(90, 74, 3, '#3d8bfd', thin(1)),
  scepter: () => p('M70,96 L86,62', 'none', `stroke-width="4" stroke="${O}"`) + p('M70,96 L86,62', 'none', `stroke-width="2" stroke="${GOLD}"`) + c(87, 59, 6, GOLD) + p('M87,53 V49 M85,51 H89', 'none', thin(1.2)),
  astrolabe: () => c(80, 80, 15, GOLD) + c(80, 80, 10, '#fff3c4') + p('M68,74 L92,86', 'none') + c(80, 80, 2.5, O, NS) + c(80, 63, 3.5, 'none') + star(92, 66, 5, '#fff'),
  shield: () => p('M66,68 H94 V84 Q94,96 80,98 Q66,96 66,84 Z', GOLD) + [70, 76, 82, 88].map((x) => r(x, 68, 3.2, 28, RED, 0, NS)).join('') + p('M66,68 H94 V84 Q94,96 80,98 Q66,96 66,84 Z', 'none'),
  easel: () =>
    p('M68,98 L76,64 M92,98 L84,64 M80,64 V98', 'none') + r(64, 66, 32, 22, '#fff', 2) +
    p('M66,80 q2.5,-3 5,0 t5,0 t5,0 t5,0 t5,0 t3,0 V86 H66 Z', '#4fb3e8', thin(1)) + c(88, 72, 3.5, GOLD, thin(1)),
  sword: () => p('M66,98 L92,64', 'none', `stroke-width="5" stroke="${O}"`) + p('M66,98 L92,64', 'none', `stroke-width="2.6" stroke="#dfe6ee"`) + p('M66,86 L78,96', 'none', `stroke-width="4" stroke="${O}"`) + p('M66,86 L78,96', 'none', `stroke-width="2" stroke="${GOLD}"`),
  masks: () => p('M62,70 H80 V82 Q80,94 71,94 Q62,94 62,82 Z', '#fff') + p('M66,78 h4 M74,78 h4 M66,86 Q71,91 76,86', 'none', thin(1.4)) + p('M78,74 H96 V86 Q96,98 87,98 Q78,98 78,86 Z', '#ffd166') + p('M82,82 h4 M90,82 h4 M83,93 Q87,88 92,93', 'none', thin(1.4)),
  chisel: () => r(64, 66, 18, 22, '#fffaf0', 6) + c(73, 70, 5, '#fffaf0') + p('M86,98 L94,70', 'none', `stroke-width="5" stroke="${O}"`) + p('M86,98 L94,70', 'none', `stroke-width="2.4" stroke="#c0703c"`) + r(66, 88, 14, 8, '#c7ad7f', 1),
  cross: () => r(77, 62, 6, 34, GOLD, 1) + r(68, 72, 24, 6, GOLD, 1),
  victory: () => r(77, 62, 6, 34, GOLD, 1) + r(68, 70, 24, 6, GOLD, 1) + `<text x="71" y="88" font-size="9" font-weight="700" fill="${GOLD}" stroke="${O}" stroke-width=".6" font-family="Georgia,serif">A</text><text x="84" y="88" font-size="9" font-weight="700" fill="${GOLD}" stroke="${O}" stroke-width=".6" font-family="Georgia,serif">Ω</text>`,
  globe: () => c(80, 80, 15, '#4fb3e8') + p('M70,72 Q76,68 80,74 Q76,82 70,80 Z M82,82 Q90,80 92,86 Q86,92 82,88 Z', LEAF, thin(1.2)) + p('M62,70 Q80,56 98,72', 'none', `stroke="${RED}" stroke-width="2.4"`) + p('M94,66 l4,6 l-7,1', RED, thin(1)),
};

function person({ skin = SKIN, hair = '#6b4226', style = 'short', beard, hat, outfit = '#3d8bfd', collar, halo, acc }) {
  const behind = hat === 'hood' ? HAT.hood('#8b5e3c') : hat === 'veil' ? HAT.veil() : style === 'long' ? HAIR.long(hair) : '';
  const front = style === 'long' ? p('M34,40 Q36,26 50,26 Q64,26 66,40 Q58,32 50,32 Q42,32 34,40 Z', hair) : HAIR[style](hair);
  return [
    halo ? e(50, 14, 18, 5, 'none', `stroke="${GOLD}" stroke-width="3"`) : '',
    behind,
    p('M14,100 Q16,72 50,70 Q84,72 86,100 Z', outfit),
    r(44, 58, 12, 14, skin),
    collar === 'ruff' ? e(50, 70, 20, 7, '#fff') + p('M32,70 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0 q4,4 8,0', 'none', thin(1.2)) : '',
    collar === 'white' ? p('M40,72 L50,82 L60,72 Z', '#fff') : '',
    e(50, 44, 17, 19, skin),
    c(43, 44, 2.2, O, NS) + c(57, 44, 2.2, O, NS),
    c(39, 51, 3, '#f4978e', 'stroke="none" opacity=".6"') + c(61, 51, 3, '#f4978e', 'stroke="none" opacity=".6"'),
    beard ? BEARD[beard](hair) : p('M44,54 Q50,58 56,54', 'none', thin(1.8)),
    front,
    hat && hat !== 'hood' && hat !== 'veil' ? HAT[hat]() : '',
    hat === 'veil' ? HAT.crown() : '',
    acc ? ACC[acc]() : '',
  ].join('');
}

// ---------- dibujos ----------

const D = {
  '01': {
    plato: () =>
      p('M18,50 H82 Q82,82 50,84 Q18,82 18,50 Z', '#fff') + p('M22,62 Q50,70 78,62', 'none', `stroke="#3d8bfd" stroke-width="3"`) +
      e(50, 50, 32, 8, '#e8553d') + c(40, 49, 3.5, '#9bd48a', thin(1.2)) + c(56, 51, 3, '#9bd48a', thin(1.2)) + r(48, 46, 4, 4, '#f2c66d', 1, thin(1)) + r(62, 47, 4, 4, '#f2c66d', 1, thin(1)) +
      c(78, 28, 12, RED) + p('M72,18 l6,5 l6,-5 l-6,2 Z', GREEN, thin(1.2)) + e(20, 28, 9, 6, '#9bd48a', 'transform="rotate(-30 20 28)"'),
    fiesta: () =>
      p('M10,12 Q50,26 90,12', 'none', thin(1.4)) + [[22, 16, RED], [50, 20, GOLD], [78, 16, '#3d8bfd']].map(([x, y, f]) => e(x, y + 9, 6, 8, f) + p(`M${x - 6},${y + 9} H${x + 6}`, 'none', thin(1))).join('') +
      p('M50,40 L40,62 Q30,68 20,88 Q50,96 80,88 Q70,68 60,62 Z', RED) + p('M26,80 q6,4 12,0 q6,4 12,0 q6,4 12,0 q6,4 12,0', 'none', `stroke="#fff" stroke-width="2.4"`) +
      dots([[44, 70], [56, 70], [50, 78], [38, 84], [62, 84], [50, 88]], 2.2, '#fff') +
      p('M44,44 Q32,40 28,30 M56,44 Q68,40 72,30', 'none', `stroke="${SKIN}" stroke-width="4"`) + c(50, 34, 8, SKIN) + c(56, 28, 5, '#2b2b2b') + p('M42,34 Q42,24 50,25 Q58,26 58,32 Q50,28 42,34 Z', '#2b2b2b') + c(44, 26, 3.5, RED, thin(1)),
    personaje: () => person({ skin: SKIN_TAN, hair: '#2b2b2b', beard: 'full', hat: 'turban', outfit: '#2e8b57', acc: 'book' }),
    obra: () =>
      p('M0,52 L18,30 L30,44 L46,24 L62,42 L78,28 L100,50 V70 H0 Z', '#e7eef6') + p('M14,35 L18,30 L22,35 M42,29 L46,24 L50,29 M74,33 L78,28 L82,33', 'none', thin(1.4)) +
      hill() + r(14, 54, 72, 24, '#d97b4f') + tower(20, 40, 14, 38, '#d97b4f') + tower(58, 34, 18, 44, '#d97b4f') +
      [30, 42, 50].map((x) => archWin(x, 62, 7, 12)).join('') + archWin(63, 46, 8, 12),
  },
  '02': {
    plato: () =>
      plate() + p('M28,62 Q24,44 42,42 Q62,40 64,52 Q66,62 50,66 Q36,70 28,62 Z', '#b5652b') + p('M38,50 Q48,46 56,50', 'none', `stroke="#e5a068" stroke-width="2"`) +
      p('M62,50 L80,41', 'none', `stroke="${O}" stroke-width="8"`) + p('M62,50 L80,41', 'none', `stroke="#fffaf0" stroke-width="4.5"`) + c(82, 38, 4, '#fffaf0') + c(84, 43, 4, '#fffaf0') +
      c(34, 72, 5.5, '#f2c14e') + c(46, 75, 5.5, '#f2c14e') + c(60, 73, 5.5, '#f2c14e') + p('M70,68 l12,-4 M74,66 l2,-4 M78,65 l2,-4', 'none', `stroke="${GREEN}" stroke-width="2"`),
    fiesta: () =>
      p('M36,58 L50,94 L64,58 Z', '#fffaf0') + p('M40,66 L60,66 M43,74 L57,74', 'none', thin(1.2)) +
      p('M32,58 Q40,50 50,56 Q60,50 68,58', 'none', `stroke="${GREEN}" stroke-width="3"`) +
      flower(38, 40, 8, RED) + flower(62, 40, 8, '#fff') + flower(50, 26, 8, GOLD, RED) + flower(30, 24, 6, '#ff9ec7') + flower(70, 24, 6, RED) +
      p('M44,62 Q34,70 30,80 M56,62 Q66,70 70,80', 'none', `stroke="${RED}" stroke-width="3"`) + p('M44,62 Q34,70 30,80 M56,62 Q66,70 70,80', 'none', `stroke="${GOLD}" stroke-width="1.4"`),
    personaje: () => person({ hair: '#5a3a24', style: 'wild', outfit: '#6b4a32', collar: 'white', acc: 'palette' }),
    obra: () =>
      r(8, 22, 84, 14, '#f3d9a4') + p('M8,22 H92', 'none') + dots([[16, 29], [28, 29], [40, 29], [52, 29], [64, 29], [76, 29], [88, 29]], 2.4, '#c98a3c') +
      r(8, 36, 84, 50, '#f6e7c6') +
      [14, 40, 66].map((x) => p(`M${x},86 V58 Q${x},50 ${x + 3},48 Q${x + 2},42 ${x + 7},40 Q${x + 10},36 ${x + 13},40 Q${x + 18},42 ${x + 17},48 Q${x + 20},50 ${x + 20},58 V86 Z`, '#7a4b2a')).join('') +
      [12, 36, 62, 88].map((x) => r(x - 2, 46, 4, 40, STONE_DARK, 1)).join('') + r(4, 86, 92, 8, STONE_DARK),
  },
  '03': {
    plato: () =>
      e(10, 52, 5, 4, CLAY) + e(90, 52, 5, 4, CLAY) + p('M12,48 H88 Q86,80 50,82 Q14,80 12,48 Z', CLAY) + e(50, 48, 38, 10, '#f0d9a8') +
      dots([[28, 47], [36, 51], [46, 45], [55, 50], [64, 46], [72, 50], [42, 52], [60, 53], [32, 44]], 3, '#fffaf0', thin(1.1)) +
      c(38, 46, 4.5, '#d9472b', thin(1.2)) + c(68, 48, 5, '#3b2a2a', thin(1.2)) + r(48, 43, 9, 6, '#f4a5a5', 2, thin(1.2)) + steam([38, 50, 62], 34),
    fiesta: () =>
      waves(70) + p('M10,62 Q50,82 90,62 L84,60 Q50,70 16,60 Z', GOLD) + p('M42,60 V46 Q50,40 58,46 V60', '#e5483f') + c(50, 38, 7, SKIN) + p('M42,36 Q50,26 58,36 Z', RED) +
      p('M24,40 L78,64', 'none', `stroke="${O}" stroke-width="3"`) + e(22, 39, 5, 3, '#3d8bfd', 'transform="rotate(25 22 39)"') + e(80, 65, 5, 3, '#3d8bfd', 'transform="rotate(25 80 65)"') +
      p('M88,56 q4,-4 6,0 M6,58 q4,-4 6,0', 'none', `stroke="#4fb3e8" stroke-width="2.4"`),
    personaje: () => person({ hair: '#6b4226', style: 'long', beard: 'full', hat: 'crown', outfit: '#b23a48', acc: 'victory' }),
    obra: () =>
      hill() + p('M16,44 L50,24 L84,44 Z', '#a0522d') + r(18, 44, 64, 36, STONE) + [24, 70].map((x) => r(x, 44, 6, 36, STONE_DARK)).join('') +
      archWin(34, 52, 9, 16) + archWin(46, 50, 9, 18) + archWin(58, 52, 9, 16) + r(14, 78, 72, 6, STONE_DARK),
  },
  '04': {
    plato: () =>
      e(50, 66, 42, 16, '#fff') + e(50, 56, 36, 22, '#f3c27a') +
      p('M50,56 a4,3 0 1 1 8,0 a8,6 0 1 1 -16,0 a12,9 0 1 1 24,0 a16,12 0 1 1 -32,0 a20,15 0 1 1 40,0', 'none', `stroke="#c98a3c" stroke-width="2.4"`) +
      dots([[34, 48], [44, 40], [58, 42], [66, 52], [40, 64], [56, 68], [28, 58], [72, 60], [50, 50]], 1.8, '#fff'),
    fiesta: () =>
      p('M10,90 H90', 'none', `stroke="#9ad06e" stroke-width="4"`) +
      p('M32,66 Q18,70 22,86', 'none', `stroke="#2b2b2b" stroke-width="5"`) +
      p('M38,66 L32,88 M46,70 L48,88', 'none', `stroke="#2b2b2b" stroke-width="6"`) +
      e(48, 60, 21, 11, '#2b2b2b', 'transform="rotate(-35 48 60)"') +
      p('M56,52 L62,30 Q64,20 74,20 L84,27 Q86,32 80,34 L72,34 L68,50 Z', '#2b2b2b') + p('M68,21 L70,12 L75,20 Z', '#2b2b2b') +
      p('M62,46 L76,42 L80,52 M60,54 L72,58 L72,68', 'none', `stroke="#2b2b2b" stroke-width="6"`) + c(76, 27, 1.8, '#fff', NS) +
      p('M42,52 V38', 'none', `stroke="#fff" stroke-width="6"`) + p('M38,54 H48', 'none', `stroke="#fff" stroke-width="4"`) + c(42, 32, 6, SKIN) + p('M34,30 Q42,20 50,30 Z', '#2b2b2b') +
      p('M44,42 L62,34', 'none', `stroke="${SKIN}" stroke-width="3"`) + flower(16, 24, 4, '#fff') + flower(86, 54, 4, '#fff') + flower(24, 46, 3, '#fff'),
    personaje: () => person({ hair: '#d9d9d9', style: 'bald', beard: 'long', hat: 'hood', outfit: '#8b5e3c', acc: 'wheel' }),
    obra: () =>
      waves(84) + p('M18,84 V42 H82 V84 Z', STONE) + [18, 34, 50, 66, 82].map((x) => p(`M${x - 4},42 L${x},16 L${x + 4},42 Z`, STONE_DARK)).join('') +
      c(50, 56, 10, '#fff3c4') + p('M50,46 V66 M40,56 H60 M43,49 L57,63 M57,49 L43,63', 'none', thin(1.2)) + archWin(28, 62, 8, 18) + archWin(64, 62, 8, 18) +
      p('M90,84 Q92,66 88,56 M88,56 q-10,-2 -14,4 M88,56 q8,-6 12,0 M88,56 q-4,-8 -10,-8 M88,56 q6,-8 10,-6', 'none', `stroke="${GREEN}" stroke-width="3"`),
  },
  '05': {
    plato: () =>
      plate(68) + c(30, 30, 11, '#d8432c') + c(30, 30, 6, '#f07a5a', NS) + c(58, 26, 11, '#6aa84f') + c(58, 26, 6, '#9bd48a', NS) +
      [[30, 64], [46, 70], [62, 64], [40, 58], [56, 58], [70, 72]].map(([x, y]) => e(x, y, 9, 7, '#c99b5a') + p(`M${x - 4},${y - 2} q2,2 4,0 q2,2 4,0`, 'none', thin(1)) + dots([[x - 3, y + 2], [x + 3, y + 3]], 1.2, '#fff')).join(''),
    fiesta: () =>
      p('M46,30 L40,4 L52,26 Z', '#ff6fb5') + p('M50,28 L56,2 L58,28 Z', GOLD) + p('M56,30 L72,8 L62,32 Z', '#3ccfcf') + p('M44,32 L24,12 L40,34 Z', '#9b5de5') +
      p('M14,48 Q14,32 32,34 Q44,36 50,42 Q56,36 68,34 Q86,32 86,48 Q86,64 68,62 Q56,60 50,54 Q44,60 32,62 Q14,64 14,48 Z', '#9b5de5') +
      e(33, 48, 8, 6, '#fff') + e(67, 48, 8, 6, '#fff') + p('M14,48 Q14,32 32,34 Q44,36 50,42 Q56,36 68,34 Q86,32 86,48', 'none', `stroke="${GOLD}" stroke-width="3"`) +
      p('M78,60 L84,92', 'none', `stroke="${O}" stroke-width="4"`) +
      [[12, 80, '#ff6fb5'], [24, 88, GOLD], [40, 82, '#3ccfcf'], [56, 90, '#ff6fb5'], [66, 78, GOLD], [92, 74, '#3ccfcf'], [10, 66, '#9b5de5']].map(([x, y, f]) => c(x, y, 2.6, f, NS)).join(''),
    personaje: () => person({ hair: '#9aa0a6', style: 'bald', beard: 'mustache', outfit: '#2f3542', collar: 'white', acc: 'openbook' }),
    obra: () =>
      p('M0,30 Q20,8 50,10 Q80,8 100,30 V100 H0 Z', '#5d5d6e') + p('M10,100 V54 Q10,26 50,26 Q90,26 90,54 V100 Z', '#2f2f3d') +
      e(50, 76, 34, 12, '#2ec4b6') + e(50, 74, 26, 7, '#7ee8dc', NS) + p('M18,46 q6,-10 10,0 M70,40 q6,-12 12,0', 'none', `stroke="${GREEN}" stroke-width="3"`) +
      [[38, 74], [60, 78]].map(([x, y]) => e(x, y, 3.4, 2.4, '#fff', thin(1)) + p(`M${x - 4},${y - 2} l-2,-2 M${x + 4},${y - 2} l2,-2 M${x - 3},${y + 2} l-3,2 M${x + 3},${y + 2} l3,2`, 'none', thin(1))).join(''),
  },
  '06': {
    plato: () =>
      p('M20,40 H80 V70 Q80,84 50,84 Q20,84 20,70 Z', '#5b6b7a') + r(16, 36, 68, 8, '#7d8d9c', 4) + r(8, 46, 12, 6, '#5b6b7a', 3) + r(80, 46, 12, 6, '#5b6b7a', 3) +
      p('M28,38 Q30,20 44,30 Q46,22 56,26 Q66,16 72,38 Z', LEAF) + p('M36,36 Q40,28 44,30 M58,36 Q62,26 66,26', 'none', thin(1.2)) +
      dots([[30, 39], [42, 40], [52, 39], [64, 40], [72, 39]], 2.6, '#fffaf0', thin(1)) + c(48, 37, 3.5, '#d9472b', thin(1.2)) + steam([34, 66], 20),
    fiesta: () =>
      p('M12,60 Q20,30 50,34 Q80,30 88,60 Z', '#ffc6e0') + r(10, 58, 80, 16, '#ff8cc6', 4) +
      [[24, 50, '#fff'], [38, 42, GOLD], [52, 46, RED], [66, 42, '#fff'], [78, 52, GOLD], [32, 56, RED], [60, 56, '#fff'], [46, 56, GOLD]].map(([x, y, f]) => flower(x, y, 4.2, f, f === GOLD ? '#ff8cc6' : GOLD)).join('') +
      c(26, 80, 9, '#8d6e63') + c(26, 80, 3, GOLD) + c(74, 80, 9, '#8d6e63') + c(74, 80, 3, GOLD) + p('M50,34 V14', 'none') + p('M50,14 L64,18 L50,22 Z', '#3d8bfd'),
    personaje: () => person({ hair: '#6b4226', beard: 'full', hat: 'beret', outfit: '#2b4f81', acc: 'map' }),
    obra: () =>
      r(0, 0, 100, 100, '#c9a679', 0, NS) + p('M0,88 Q30,78 60,86 T100,84 V100 H0 Z', '#8d6e4c', NS) +
      p('M20,62 Q18,40 34,36 Q46,24 60,32 L72,30 Q82,32 82,44 Q86,56 78,64 L72,64 L70,78 H64 L62,66 H40 L38,78 H32 L30,66 Q22,66 20,62 Z', '#b5402b') +
      c(74, 40, 1.8, O, NS) + p('M76,30 q4,-6 0,-10 M68,30 q-2,-6 2,-10', 'none', `stroke="${O}" stroke-width="2"`) + p('M12,30 l4,-10 l4,10 l3,-6 l2,8 l-14,0 Z', '#b5402b', thin(1.2)),
  },
  '07': {
    plato: () =>
      r(10, 44, 80, 36, CLAY, 14) + r(17, 49, 66, 26, '#e7a86a', 10) +
      p('M24,64 Q22,50 40,50 Q58,48 62,58 Q64,70 46,72 Q28,72 24,64 Z', '#a2521f') + p('M34,56 L52,56 M32,62 L54,62 M36,68 L50,68', 'none', `stroke="#6e3412" stroke-width="2"`) +
      p('M64,52 q6,-4 10,0 q6,2 4,8 q4,6 -2,10 q-6,4 -10,-2 q-6,-4 -2,-10 q-4,-4 0,-6 Z', LEAF) + p('M66,56 L76,66', 'none', thin(1.2)) + steam([40, 56], 36),
    fiesta: () =>
      p('M50,6 L34,46 H66 Z', '#6a3d9a') + p('M34,46 L26,92 H74 L66,46 Z', '#6a3d9a') + e(44, 34, 3, 2.2, O, NS) + e(56, 34, 3, 2.2, O, NS) +
      p('M34,62 Q50,68 66,62', 'none', `stroke="${GOLD}" stroke-width="3"`) + r(70, 38, 6, 30, '#fffaf0', 1) + p('M73,38 Q68,30 73,24 Q78,30 73,38 Z', '#ffb02e') + c(73, 58, 4.5, SKIN, thin(1.2)),
    personaje: () => person({ hair: '#a0522d', style: 'long', hat: 'veil', outfit: '#b23a48', acc: 'scepter' }),
    obra: () =>
      r(0, 78, 100, 22, '#9ad06e', 0, NS) + r(4, 24, 92, 8, '#b8b2a6') +
      [6, 22, 38, 54, 70, 86].map((x) => r(x, 32, 8, 54, '#cfc8bb')).join('') + [14, 30, 46, 62, 78].map((x) => p(`M${x},86 V44 Q${x + 4},36 ${x + 8},44 V86 Z`, '#bfe6ff', thin(1.4))).join('') +
      [6, 22, 38, 54, 70, 86].map((x) => r(x, 14, 8, 10, '#cfc8bb')).join('') + [14, 30, 46, 62, 78].map((x) => p(`M${x},24 V20 Q${x + 4},14 ${x + 8},20 V24 Z`, '#bfe6ff', thin(1.2))).join(''),
  },
  '08': {
    plato: () =>
      p('M74,52 L96,44', 'none', `stroke="${O}" stroke-width="8"`) + p('M74,52 L96,44', 'none', `stroke="#8d6e63" stroke-width="4.5"`) +
      c(44, 58, 32, '#3b3f46') + c(44, 58, 26, '#c9361f') +
      [[30, 50, '#5bb04a'], [56, 46, GOLD], [36, 70, '#5bb04a'], [58, 68, GOLD], [24, 60, GOLD], [64, 58, '#5bb04a'], [46, 76, '#7a3e8e']].map(([x, y, f]) => r(x, y, 6, 6, f, 1.5, thin(1.1))).join('') +
      p('M32,56 Q30,44 44,44 Q58,44 56,58 Q54,68 44,66 Q32,68 32,56 Z', '#fff') + c(44, 55, 6.5, '#ffb300'),
    fiesta: () =>
      p('M18,92 Q30,84 50,86 Q70,84 82,92', 'none', `stroke="#f48fb1" stroke-width="4"`) + dots([[24, 90], [40, 88], [60, 88], [76, 90]], 2.4, '#e5483f') +
      p('M38,92 H62 L56,82 H44 Z', GOLD) + r(46, 54, 8, 28, GOLD) + c(50, 68, 6, GOLD) +
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * Math.PI) / 8;
        const l = i % 2 ? 22 : 30;
        return p(`M${(50 + 12 * Math.cos(a)).toFixed(1)},${(32 + 12 * Math.sin(a)).toFixed(1)} L${(50 + l * Math.cos(a)).toFixed(1)},${(32 + l * Math.sin(a)).toFixed(1)}`, 'none', `stroke="${GOLD}" stroke-width="${i % 2 ? 3 : 4}"`);
      }).join('') +
      c(50, 32, 13, GOLD) + c(50, 32, 8, '#fffaf0'),
    personaje: () => person({ hair: '#5a3a24', beard: 'full', hat: 'crown', outfit: '#6a3d9a', acc: 'astrolabe' }),
    obra: () =>
      p('M0,100 V60 L14,56 L22,70 L30,62 V100 Z', '#a7a39c') + p('M30,100 V62 L44,58 L54,78 L60,100 Z', '#8f8a82') +
      p('M14,56 V30 L26,22 L38,30 V60', '#fffaf0') + p('M12,30 L26,18 L40,30', '#b5402b') + r(18, 34, 16, 6, '#8b5e3c', 0, thin(1.2)) + r(18, 46, 16, 6, '#8b5e3c', 0, thin(1.2)) +
      p('M40,58 V26 L56,18 L72,26 V56', '#fffaf0') + p('M38,26 L56,14 L74,26', '#b5402b') + r(44, 32, 24, 6, '#8b5e3c', 0, thin(1.2)) + r(44, 44, 24, 6, '#8b5e3c', 0, thin(1.2)) +
      p('M72,40 L84,36 L96,42 V100 H70 Z', '#a7a39c') + p('M60,100 Q66,86 70,100', '#4fb3e8'),
  },
  '09': {
    plato: () =>
      p('M14,54 Q12,30 34,28 H66 Q88,30 86,54 L82,74 Q50,82 18,74 Z', '#e8b66b') + p('M22,54 Q20,38 36,36 H64 Q80,38 78,54 L75,68 Q50,74 25,68 Z', '#f7dfa5') +
      p('M28,50 Q34,42 44,46 Q52,40 60,46 Q70,44 72,54 Q66,62 54,58 Q44,64 34,60 Q26,58 28,50 Z', '#e8553d', 'stroke="none" opacity=".85"') +
      c(80, 76, 13, RED) + c(80, 76, 9, '#f07a62', NS) + dots([[76, 72], [84, 74], [78, 80], [83, 80]], 1.4, '#ffe5a8') + p('M20,18 Q24,10 28,18 Q28,24 24,24 Q20,24 20,18 Z', '#cdbb2f'),
    fiesta: () =>
      [[30, 78], [50, 78], [70, 78]].map(([x, y]) => r(x - 7, y - 14, 14, 24, '#e5483f', 5) + c(x, y - 20, 6, SKIN) + r(x - 7, y - 2, 14, 4, '#2b2b2b', 0, NS)).join('') +
      [[40, 50], [60, 50]].map(([x, y]) => r(x - 6, y - 12, 12, 20, '#e5483f', 5) + c(x, y - 17, 5.5, SKIN) + r(x - 6, y - 1, 12, 3, '#2b2b2b', 0, NS)).join('') +
      r(45, 22, 10, 14, '#e5483f', 4) + c(50, 17, 5, SKIN) + p('M54,24 L62,10', 'none', `stroke="${SKIN}" stroke-width="3"`) +
      [[14, 18, '#ff6fb5'], [86, 22, GOLD]].map(([x, y, f]) => Array.from({ length: 8 }, (_, i) => p(`M${x},${y} l${(9 * Math.cos((i * Math.PI) / 4)).toFixed(1)},${(9 * Math.sin((i * Math.PI) / 4)).toFixed(1)}`, 'none', `stroke="${f}" stroke-width="2.4"`)).join('')).join(''),
    personaje: () => person({ hair: '#8a4b2a', style: 'wild', beard: 'long', outfit: '#8a96a3', acc: 'shield' }),
    obra: () =>
      r(0, 86, 100, 14, '#d9c7a0', 0, NS) + [[14, 40], [30, 20], [46, 10], [62, 18], [78, 34]].map(([x, h]) => p(`M${x - 7},86 V${h + 14} Q${x - 7},${h} ${x},${h - 4} Q${x + 7},${h} ${x + 7},${h + 14} V86 Z`, '#e2c48f') + c(x, h - 6, 3.5, [RED, GOLD, '#fff', GOLD, RED][(x / 16) | 0] || GOLD, thin(1.2)) + dots([[x, h + 16], [x, h + 26], [x, h + 36]], 1.8, '#8b5e3c')).join('') +
      p('M8,86 V64 H92 V86 Z', '#e2c48f') + archWin(42, 66, 16, 20) + archWin(20, 70, 10, 16) + archWin(70, 70, 10, 16),
  },
  '10': {
    plato: () =>
      e(8, 58, 7, 5, '#2f3640') + e(92, 58, 7, 5, '#2f3640') + e(50, 58, 42, 28, '#2f3640') + e(50, 57, 37, 23, '#f4c542') +
      [[30, 50], [52, 44], [66, 62]].map(([x, y]) => p(`M${x},${y} q7,-10 14,0 q-7,5 -14,0 Z`, '#f28c5b') + p(`M${x + 2},${y - 1} q5,-6 10,0`, 'none', thin(1))).join('') +
      [[40, 62], [58, 54], [34, 70]].map(([x, y]) => r(x, y, 10, 4, '#6aa84f', 2, thin(1.1))).join('') + [[46, 52], [70, 50], [26, 58]].map(([x, y]) => c(x, y, 4, '#b86b2e', thin(1.1))).join('') +
      p('M60,70 L76,72 L70,80 Z', '#ffe066'),
    fiesta: () =>
      p('M26,94 L32,74 H68 L74,94 Z', '#3d8bfd') + p('M32,74 L36,62 H64 L68,74 Z', GOLD) +
      e(50, 44, 18, 20, '#ff9ec7') + c(43, 40, 3, '#fff', thin(1.2)) + c(57, 40, 3, '#fff', thin(1.2)) + c(43, 41, 1.4, O, NS) + c(57, 41, 1.4, O, NS) +
      c(50, 48, 4, '#ff6f61', thin(1.2)) + p('M42,54 Q50,60 58,54', 'none', thin(1.8)) + p('M32,30 L50,6 L68,30 Z', '#9b5de5') + c(50, 6, 3, GOLD, thin(1.2)) +
      p('M30,62 Q20,52 24,40 M70,62 Q80,52 76,40', 'none', `stroke="#ff9ec7" stroke-width="5"`) +
      [[14, 16, RED], [86, 14, GOLD], [86, 44, '#3ccfcf']].map(([x, y, f]) => Array.from({ length: 8 }, (_, i) => p(`M${x},${y} l${(7 * Math.cos((i * Math.PI) / 4)).toFixed(1)},${(7 * Math.sin((i * Math.PI) / 4)).toFixed(1)}`, 'none', `stroke="${f}" stroke-width="2.2"`)).join('')).join('') +
      p('M12,96 Q10,86 16,82 Q18,88 22,84 Q24,92 20,96 Z M80,96 Q78,86 84,82 Q86,88 90,84 Q92,92 88,96 Z', '#ff7a1a', thin(1.4)),
    personaje: () => person({ hair: '#3b2a20', beard: 'pointed', hat: 'boater', outfit: '#f1efe7', collar: 'white', acc: 'easel' }),
    obra: () =>
      r(0, 70, 100, 30, '#4fb3e8', 0, NS) + p('M0,74 q8,-3 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0', 'none', `stroke="#bfe6ff" stroke-width="2"`) +
      p('M8,66 Q50,22 92,66 Q50,58 8,66 Z', '#fff') + e(50, 56, 16, 8, '#bfe6ff') + c(50, 56, 5, '#3d8bfd', thin(1.2)) +
      p('M8,66 Q50,74 92,66', 'none') + p('M8,72 Q50,96 92,72 Q50,84 8,72 Z', '#d9f1ff', 'opacity=".8"') + p('M60,30 Q76,10 96,20', 'none', `stroke="#fff" stroke-width="5"`) + p('M60,30 Q76,10 96,20', 'none', thin(1.2)),
  },
  '11': {
    plato: () =>
      e(50, 62, 42, 22, CLAY) + e(50, 60, 36, 17, '#d6a45d') +
      dots([[26, 58], [32, 52], [40, 64], [46, 54], [54, 62], [60, 52], [66, 60], [72, 56], [36, 58], [50, 68], [62, 68], [44, 48], [56, 46]], 3.2, '#e8b96a', thin(1)) +
      [[30, 62], [52, 56], [68, 64]].map(([x, y]) => r(x, y, 8, 5, '#b5452b', 1.5, thin(1.1)) + p(`M${x + 1},${y + 2.5} H${x + 7}`, 'none', `stroke="#fff3e0" stroke-width="1.4"`)).join('') +
      dots([[76, 30], [84, 30], [80, 36], [72, 36], [88, 36], [76, 42], [84, 42], [80, 48]], 4.4, '#7b3f8c', thin(1.1)) + p('M80,26 q2,-8 8,-10', 'none', `stroke="${GREEN}" stroke-width="2.4"`),
    fiesta: () =>
      r(8, 30, 84, 8, '#8b5e3c', 2) + p('M30,34 Q50,30 70,34', 'none', `stroke="#d9c7a0" stroke-width="2"`) +
      p('M34,38 L28,92 H72 L66,38 Z', '#fffaf0') + p('M38,38 L32,92 M50,38 V92 M62,38 L68,92', 'none', `stroke="#e8e2d6" stroke-width="2"`) +
      c(50, 26, 10, '#fffaf0') + p('M42,24 Q50,30 58,24', 'none', thin(1.2)) + p('M24,30 l6,10 M40,30 l-6,10 M60,30 l6,10 M76,30 l-6,10', 'none', `stroke="#c9a36b" stroke-width="2"`) +
      [[14, 62], [86, 62]].map(([x, y]) => r(x - 2, y, 4, 22, '#fffaf0', 1) + p(`M${x},${y} q-3,-6 0,-10 q3,4 0,10 Z`, '#ffb02e')).join(''),
    personaje: () => person({ hair: '#3b2a20', beard: 'full', hat: 'helmet', outfit: '#9aa5b1', acc: 'sword' }),
    obra: () =>
      p('M4,96 Q50,58 96,96 Z', '#d9c7a0') + p('M14,96 Q50,68 86,96 M24,96 Q50,78 76,96', 'none', thin(1.4)) +
      r(8, 18, 84, 8, '#eadfca') + r(8, 50, 84, 6, '#eadfca') + [12, 26, 40, 56, 70, 84].map((x) => r(x, 26, 5, 24, '#fffaf0', 2) + r(x, 56, 5, 22, '#fffaf0', 2)).join('') +
      r(8, 78, 84, 6, '#eadfca') + p('M40,26 V14 H60 V26', '#eadfca'),
  },
  '12': {
    plato: () =>
      c(50, 62, 38, '#d79b5b') + c(50, 62, 32, '#e7b47a', thin(1.4)) +
      [[24, 76], [34, 82], [50, 84], [66, 82], [76, 76]].map(([x, y], i) => p(`M${44 + i * 3},60 Q${x - 6},${y - 10} ${x},${y} Q${x + 4},${y + 4} ${x + 6},${y}`, 'none', `stroke="${O}" stroke-width="8"`) + p(`M${44 + i * 3},60 Q${x - 6},${y - 10} ${x},${y} Q${x + 4},${y + 4} ${x + 6},${y}`, 'none', `stroke="#d56a9a" stroke-width="5"`)).join('') +
      e(50, 46, 18, 17, '#d56a9a') + c(44, 44, 4.5, '#fff', thin(1.2)) + c(56, 44, 4.5, '#fff', thin(1.2)) + c(45, 45, 2, O, NS) + c(57, 45, 2, O, NS) + p('M45,54 Q50,58 55,54', 'none', thin(1.8)) +
      dots([[30, 60], [72, 58], [64, 72], [36, 70], [50, 74], [26, 52]], 1.6, '#c62828'),
    fiesta: () =>
      p('M20,96 L28,62 Q24,40 40,28 L52,14 L56,26 Q72,30 74,46 L66,52 L58,48 Q56,62 62,72 L58,96 Z', '#a0673a') + c(58, 34, 2.4, O, NS) + p('M70,44 h2', 'none', thin(2)) +
      p('M40,28 Q30,40 30,58 Q26,70 28,86 Q36,72 38,58 Q40,46 48,34', '#3b2a20') +
      p('M70,70 L92,58 M70,58 L92,70', 'none', `stroke="#9aa5b1" stroke-width="4"`) + c(70, 70, 4, 'none', `stroke="${O}" stroke-width="2.4"`) + c(70, 58, 4, 'none', `stroke="${O}" stroke-width="2.4"`) +
      p('M80,80 l6,4 M84,76 l6,2 M78,86 l4,6', 'none', `stroke="#3b2a20" stroke-width="2"`),
    personaje: () => person({ hair: '#2b2b2b', style: 'bun', outfit: '#2f3542', collar: 'white', acc: 'quill' }),
    obra: () =>
      r(14, 40, 72, 50, STONE) + [14, 66].map((x) => r(x, 18, 20, 72, STONE) + p(`M${x - 2},18 L${x + 10},4 L${x + 22},18 Z`, STONE_DARK) + archWin(x + 6, 28, 8, 14) + archWin(x + 6, 50, 8, 12)).join('') +
      p('M40,40 L50,26 L60,40 Z', STONE_DARK) + archWin(40, 58, 20, 32, '#7a4b2a') + c(50, 48, 5, '#fff3c4', thin(1.2)) +
      p('M74,94 Q70,80 82,78 Q94,80 90,94 Z', '#ffd8a8') + p('M82,80 V94 M78,81 L76,93 M86,81 L88,93', 'none', thin(1.2)),
  },
  '13': {
    plato: () =>
      p('M26,30 H64 L68,76 Q46,86 22,76 Z', CLAY) + e(45, 30, 20, 6, '#a85c2c') + e(45, 30, 16, 4, '#e9c37a', thin(1.2)) + p('M64,40 Q76,44 66,56', 'none', `stroke="${O}" stroke-width="3"`) +
      p('M36,28 L42,12 L46,28 Z', '#ff8c1a') + c(52, 28, 4, '#d9472b', thin(1.2)) + steam([30, 58], 14) +
      e(74, 80, 22, 9, '#fff') + dots([[64, 78], [70, 76], [76, 78], [82, 76], [68, 82], [74, 83], [80, 82], [86, 79]], 3, '#e9c37a', thin(1)),
    fiesta: () =>
      p('M18,46 Q18,22 46,20 Q76,20 78,44 Q90,46 92,54 Q70,58 18,54 Z', '#8d8d8d') + [[30, 30], [42, 26], [54, 26], [66, 30], [36, 40], [48, 36], [60, 38], [72, 42], [28, 46], [84, 50]].map(([x, y]) => r(x, y, 4, 4, '#2b2b2b', 0, NS)).join('') +
      p('M18,46 Q18,22 46,20 Q76,20 78,44 Q90,46 92,54 Q70,58 18,54 Z', 'none') + c(24, 40, 6, RED) + p('M24,46 V60', 'none', `stroke="${GREEN}" stroke-width="2.4"`) +
      c(34, 78, 13, '#e8b96a') + c(34, 78, 4.5, '#fff') + c(66, 78, 13, '#fff7e6') + c(66, 78, 4.5, '#fff') + dots([[60, 72], [70, 70], [72, 82], [62, 84]], 1.4, '#f48fb1'),
    personaje: () => person({ hair: '#2b2b2b', beard: 'goatee', outfit: '#2b2b2b', collar: 'ruff', acc: 'masks' }),
    obra: () =>
      p('M0,50 L16,30 L28,44 L42,26 L60,42 L74,28 L100,46 V70 H0 Z', '#a9b8c8') + hill('#9ad06e') +
      r(10, 52, 80, 30, '#c9c3b6') + [10, 82].map((x) => r(x - 2, 40, 12, 42, '#c9c3b6') + p(`M${x - 3},40 L${x + 4},24 L${x + 11},40 Z`, '#5e6b7a')).join('') +
      c(50, 46, 11, '#c9c3b6') + p('M39,46 A11,11 0 0 1 61,46 Z', '#5e6b7a') + p('M50,35 V28', 'none') + c(50, 27, 2, GOLD, thin(1)) +
      Array.from({ length: 7 }, (_, i) => r(18 + i * 9, 60, 4, 6, '#5a6470', 0, thin(1)) + r(18 + i * 9, 70, 4, 6, '#5a6470', 0, thin(1))).join(''),
  },
  '14': {
    plato: () =>
      plate() + p('M26,62 Q22,50 34,50 Q38,42 48,48 Q58,42 64,50 Q76,48 74,60 Q80,68 68,72 Q60,78 50,72 Q40,78 32,72 Q22,70 26,62 Z', '#ffd54f') +
      [[34, 58], [50, 56], [62, 64], [42, 68]].map(([x, y]) => p(`M${x},${y} a6,6 0 0 1 12,0 Z`, '#8bc34a', thin(1.2)) + p(`M${x + 2},${y} a4,4 0 0 1 8,0`, '#e6f4c8', 'stroke="none"')).join('') +
      p('M56,52 q6,-4 10,2 M30,66 q4,4 10,2', 'none', `stroke="#fff" stroke-width="2.4"`),
    fiesta: () =>
      p('M18,92 L22,62 H78 L82,92 Z', '#d4a35a') + p('M22,70 H78 M20,80 H80 M34,62 L32,92 M50,62 V92 M66,62 L68,92', 'none', thin(1.2)) +
      c(36, 56, 10, RED) + p('M30,48 l6,4 l6,-4', GREEN, thin(1.2)) + p('M48,62 Q44,40 56,36 Q66,40 62,62 Z', LEAF) + p('M55,40 V62', 'none', thin(1.2)) +
      p('M66,60 Q64,46 74,44 Q82,48 78,62 Z', '#7a3e8e') + p('M72,44 l2,-4', 'none', `stroke="${GREEN}" stroke-width="3"`) +
      e(30, 26, 24, 6, '#f2d38b', 'transform="rotate(-12 30 26)"') + p('M18,24 Q20,10 32,10 Q42,12 42,22 Z', '#f2d38b') + p('M19,22 Q30,18 42,20', 'none', `stroke="${RED}" stroke-width="3"`),
    personaje: () => person({ hair: '#d0d0d0', style: 'short', outfit: '#7a4b2a', collar: 'white', acc: 'chisel' }),
    obra: () =>
      r(10, 56, 80, 34, '#efd9b0') + archWin(40, 64, 20, 26, '#7a4b2a') + [16, 74].map((x) => archWin(x, 66, 10, 16)).join('') +
      r(32, 34, 36, 22, '#efd9b0') + r(38, 18, 24, 16, '#efd9b0') + p('M38,18 A12,12 0 0 1 62,18 Z', '#9ec8c8') + p('M50,6 V2', 'none') + c(50, 6, 2, GOLD, thin(1)) +
      archWin(44, 38, 12, 14) + p('M10,56 L50,46 L90,56', 'none') + r(4, 88, 92, 6, STONE_DARK),
  },
  '15': {
    plato: () =>
      plate(66) + [[30, 60, -20], [50, 56, 0], [70, 60, 20]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${p(`M${x - 9},${y - 14} Q${x - 10},${y + 4} ${x},${y + 18} Q${x + 10},${y + 4} ${x + 9},${y - 14} Q${x},${y - 18} ${x - 9},${y - 14} Z`, '#d93a2b')}${p(`M${x - 4},${y - 8} Q${x - 4},${y + 2} ${x - 1},${y + 8}`, 'none', `stroke="#ff8a7a" stroke-width="2.4"`)}${p(`M${x},${y - 16} V${y - 24}`, 'none', `stroke="${GREEN}" stroke-width="3"`)}</g>`).join(''),
    fiesta: () =>
      p('M22,30 Q8,22 10,10 Q20,20 30,22 Z M78,30 Q92,22 90,10 Q80,20 70,22 Z', '#fffaf0') +
      p('M24,36 Q24,20 50,20 Q76,20 76,36 Q80,60 66,74 Q50,84 34,74 Q20,60 24,36 Z', '#3b2a20') + e(50, 66, 14, 10, '#6b4a3a') + c(45, 66, 2.2, O, NS) + c(55, 66, 2.2, O, NS) +
      c(38, 44, 5, '#fff') + c(62, 44, 5, '#fff') + c(39, 45, 2.4, O, NS) + c(61, 45, 2.4, O, NS) + p('M40,76 L50,94 L60,76 Z', RED) + p('M30,72 Q50,84 70,72 L66,80 Q50,90 34,80 Z', RED),
    personaje: () => person({ hair: '#2b2b2b', beard: 'full', outfit: '#2b2b2b', collar: 'white', halo: true, acc: 'cross' }),
    obra: () =>
      r(8, 54, 84, 36, '#e5c99a') + crenels(8, 50, 7, 6, '#e5c99a') +
      [[14, 34, 16, 12], [36, 24, 14, 16], [56, 30, 12, 12], [74, 22, 16, 16]].map(([x, y, w, h]) => r(x, y, w, 90 - y, '#e5c99a') + p(`M${x - 2},${y} L${x + w / 2},${y - h} L${x + w + 2},${y} Z`, '#5e6b7a') + archWin(x + w / 2 - 3, y + 8, 6, 9)).join('') +
      archWin(44, 68, 12, 22, '#7a4b2a') + p('M82,6 V-1', 'none', thin(1.6)) + p('M82,-1 L91,2 L82,5 Z', RED, thin(1)),
  },
  '16': {
    plato: () =>
      e(10, 58, 5, 4, CLAY) + e(90, 58, 5, 4, CLAY) + e(50, 60, 42, 24, CLAY) + e(50, 58, 36, 18, '#f4d77a') +
      r(30, 44, 40, 24, '#fdf6ec', 8) + p('M30,48 Q50,40 70,48', 'none', `stroke="#8a8f98" stroke-width="4"`) + p('M40,52 q4,6 0,12 M50,52 q4,6 0,12 M60,52 q4,6 0,12', 'none', `stroke="#e8dccb" stroke-width="1.6"`) +
      dots([[24, 58], [76, 60], [36, 72], [64, 72]], 3, '#fff3d0', thin(1)) + p('M72,70 q6,-2 10,2', 'none', `stroke="${RED}" stroke-width="3"`),
    fiesta: () =>
      p('M26,26 Q20,10 34,10 Q38,2 50,6 Q62,2 66,10 Q80,10 74,26 Z', '#fff') + r(28, 24, 44, 8, '#fff', 2) +
      r(20, 48, 60, 34, '#e5483f') + e(50, 48, 30, 9, '#fffaf0') + e(50, 82, 30, 9, '#e5483f') +
      p('M22,52 L34,80 L46,52 L58,80 L70,52 L78,72', 'none', `stroke="#fff" stroke-width="2"`) +
      p('M30,36 L60,46 M70,36 L44,46', 'none', `stroke="${O}" stroke-width="5"`) + p('M30,36 L60,46 M70,36 L44,46', 'none', `stroke="#d4a35a" stroke-width="2.6"`),
    personaje: () => person({ hair: '#6b4226', beard: 'full', hat: 'beret', outfit: '#2b4f81', acc: 'globe' }),
    obra: () =>
      r(0, 82, 100, 18, '#4fb3e8', 0, NS) +
      p('M12,82 Q8,56 26,48 Q22,30 40,26 Q50,10 64,24 Q82,22 80,44 Q94,52 88,82 Z', '#cfd8e3') +
      p('M26,48 Q40,52 44,82 M40,26 Q52,40 56,82 M64,24 Q66,50 70,82 M80,44 Q74,60 80,82', 'none', `stroke="#9fb0c4" stroke-width="2.4"`) +
      c(20, 74, 6, '#ff6fb5', thin(1.2)) + c(28, 70, 6, GOLD, thin(1.2)) + c(26, 80, 6, '#7cc26a', thin(1.2)) + c(17, 66, 4.5, '#9b5de5', thin(1.2)) + p('M30,64 l4,-4', 'none', `stroke="${GREEN}" stroke-width="3"`),
  },
  '17': {
    plato: () =>
      p('M16,46 H84 Q82,80 50,82 Q18,80 16,46 Z', '#fff') + p('M20,58 Q50,66 80,58', 'none', `stroke="${RED}" stroke-width="3"`) + e(50, 46, 34, 9, '#d9541e') +
      [[34, 44], [52, 42], [64, 47], [42, 48]].map(([x, y]) => r(x, y, 8, 6, '#f6c56b', 2, thin(1.1))).join('') + c(58, 48, 3.5, '#a3241c', thin(1.1)) + c(30, 48, 3.5, '#a3241c', thin(1.1)) +
      p('M70,28 Q82,18 90,24 Q82,34 70,28 Z', GREEN) + p('M70,28 L88,24', 'none', thin(1)) + steam([40, 56], 32),
    fiesta: () =>
      p('M20,30 Q30,16 44,22 L50,18 L56,24 L50,30 Q58,46 44,62 Q30,74 18,62 Q8,48 20,30 Z', '#a0673a') + p('M26,34 Q40,30 44,48', 'none', `stroke="#7a4b2a" stroke-width="2" stroke-dasharray="3 3"`) +
      r(51, 14, 8, 8, '#2b2b2b', 2) + p('M16,40 Q4,20 30,14', 'none', `stroke="${RED}" stroke-width="3"`) +
      p('M58,16 Q74,8 82,30 Q86,44 80,56', 'none', `stroke="${O}" stroke-width="6"`) + p('M58,16 Q74,8 82,30 Q86,44 80,56', 'none', `stroke="#8e24aa" stroke-width="3.4"`) +
      p('M60,72 Q64,58 80,60 Q96,62 92,76 Q88,90 72,86 Q58,84 60,72 Z', '#8e24aa') + dots([[90, 54], [70, 56], [94, 66], [56, 64]], 2.8, '#8e24aa', thin(1)) +
      p('M64,70 Q70,64 78,68', 'none', `stroke="#ce93d8" stroke-width="2.4"`),
    personaje: () => person({ hair: '#3b2a20', style: 'tonsure', outfit: '#2b2b2b', acc: 'scroll' }),
    obra: () =>
      p('M0,70 Q30,50 64,60 T100,52 V100 H0 Z', '#9ad06e', NS) + r(18, 42, 52, 34, '#e9d3a8') + p('M16,42 L44,30 L72,42 Z', '#b5402b') + r(60, 18, 14, 58, '#e9d3a8') + p('M58,18 L67,6 L76,18 Z', '#b5402b') +
      archWin(64, 24, 6, 10) + [26, 38, 50].map((x) => archWin(x, 52, 7, 12)).join('') +
      p('M18,92 Q30,84 42,90 Q54,84 66,92 V100 Q54,92 42,98 Q30,92 18,100 Z', '#fff') + p('M42,90 V98 M24,92 H36 M48,92 H60', 'none', thin(1.2)),
  },
};

// Capital: el mismo dibujo para todas (una ciudad con una chincheta de mapa).
const windows = (x0, y0, cols, rows, dx, dy) =>
  Array.from({ length: cols * rows }, (_, i) => r(x0 + (i % cols) * dx, y0 + Math.floor(i / cols) * dy, 4, 5, '#fff8d6', thin(1))).join('');
const CAPITAL = () =>
  p('M0,82 H100 V100 H0 Z', '#9ad06e', NS) +
  r(6, 50, 18, 34, '#9fc5e8') + windows(10, 55, 2, 4, 6, 7) +
  r(26, 38, 16, 46, '#f4b183') + windows(29, 43, 2, 5, 6, 7) +
  r(58, 44, 18, 40, '#a8d5a2') + windows(62, 49, 2, 4, 6, 7) +
  r(78, 56, 16, 28, '#f7d774') + windows(81, 61, 2, 3, 6, 7) +
  r(42, 58, 16, 26, '#c9b3e6') + archWin(46, 70, 8, 14) +
  p('M50,6 C37,6 29,15 29,27 C29,41 50,58 50,58 C50,58 71,41 71,27 C71,15 63,6 50,6 Z', RED) + star(50, 26, 10, GOLD);

// Fondos suaves por temática.
export const THEME_BG = { plato: '#fff1d6', fiesta: '#ffe3f1', personaje: '#e2ecff', obra: '#e3f4dc', capital: '#fff6c9' };

const wrap = (inner) => `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;

/** Contenido SVG (sin la etiqueta <svg>) de un dibujo, en un cuadro de 100×100. */
export function drawingInner(id, theme) {
  return wrap(theme === 'capital' ? CAPITAL() : D[id][theme]());
}

/** Dibujo completo como <svg>. */
export function drawingSVG(id, theme, label = '') {
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="drawing" viewBox="0 0 100 100" ${aria}>${drawingInner(id, theme)}</svg>`;
}
