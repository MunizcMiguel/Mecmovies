// Banderas de las comunidades autónomas dibujadas en SVG (proporción 3:2).
// Los escudos están simplificados: lo justo para reconocer cada bandera.

const Y = '#fcdd09';
const R = '#da121a';
const GOLD = '#f2b705';
const INK = '#3b2a10';

let uid = 0;

const stripes = (colors, vertical = false) => {
  const n = colors.length;
  return colors
    .map((c, i) =>
      vertical
        ? `<rect x="${(300 / n) * i}" width="${300 / n + 0.5}" height="200" fill="${c}"/>`
        : `<rect y="${(200 / n) * i}" width="300" height="${200 / n + 0.5}" fill="${c}"/>`,
    )
    .join('');
};

// Cuatro barras rojas sobre amarillo (nueve franjas).
const senyera = () => stripes([Y, R, Y, R, Y, R, Y, R, Y]);

const star = (cx, cy, r, fill = '#fff') => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.4 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};

// Castillo de tres torres, centrado en (cx, cy); s = escala (1 ≈ 60 px de ancho).
const castle = (cx, cy, s, fill, door = '#1f4e9c') => `
  <g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}" stroke="${INK}" stroke-width="${1.2 / s}">
    <path d="M-30,30 V0 H-24 V-20 H-30 V-28 H-24 V-24 H-19 V-28 H-14 V-24 H-9 V-28 H-4 V0 H4 V-28 H9 V-24 H14 V-28 H19 V-24 H24 V-28 H30 V-20 H24 V0 H30 V30 Z"/>
    <path d="M-7,0 V-34 H-9 V-40 H-5 V-37 H-2 V-40 H2 V-37 H5 V-40 H9 V-34 H7 V0 Z"/>
    <path d="M-6,30 V18 A6,6 0 0 1 6,18 V30 Z" fill="${door}"/>
  </g>`;

// Corona real sencilla centrada en (cx, cy); s = escala (1 ≈ 40 px de ancho).
const crown = (cx, cy, s, fill = GOLD) => `
  <g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}" stroke="${INK}" stroke-width="${1 / s}">
    <path d="M-20,10 L-22,-8 L-12,0 L-6,-12 L0,-2 L6,-12 L12,0 L22,-8 L20,10 Z"/>
    <rect x="-20" y="10" width="40" height="6"/>
    <circle cx="0" cy="-16" r="3"/>
  </g>`;

// León rampante mirando al asta, en una caja de unos 60×72 px centrada en (cx, cy).
const lion = (cx, cy, s, fill) => `
  <g transform="translate(${cx - 30 * s} ${cy - 36 * s}) scale(${s})">
    <path d="M47,47 C60,40 61,25 52,17 C57,15 60,20 59,24" fill="none" stroke="${fill}" stroke-width="3.5" stroke-linecap="round"/>
    <path fill="${fill}" d="M18,6 C26,2 31,8 31,14 L37,20 C45,26 47,36 45,44 L49,50 C53,54 53,61 49,65 L53,72 H40 V65 C36,61 34,57 34,53 L30,57 V72 H19 L22,65 L24,53 C20,47 20,41 22,35 L12,41 L3,39 L8,35 L16,31 L8,27 L2,23 L6,19 L14,22 L16,19 L9,17 L12,13 L8,10 L14,6 Z"/>
    <path d="M13,3 L15,-3 L18,1 L21,-4 L24,1 L27,-3 L28,4 Z" fill="${GOLD}"/>
  </g>`;

// Escudo español (lados rectos, base redondeada) con recorte para su contenido.
const shield = (x, y, w, h, inner, outline = INK) => {
  const id = `sh${++uid}`;
  const r = w / 2;
  const d = `M${x},${y} H${x + w} V${y + h - r} A${r},${r} 0 0 1 ${x},${y + h - r} Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>
    <g clip-path="url(#${id})">${inner}</g>
    <path d="${d}" fill="none" stroke="${outline}" stroke-width="1.5"/>`;
};

const FLAGS = {
  // Andalucía: verde, blanca y verde, con Hércules entre dos columnas.
  '01': () => `${stripes(['#007a33', '#fff', '#007a33'])}
    <g fill="#d8a93b" stroke="${INK}" stroke-width="1.2">
      <path d="M121,78 Q150,46 179,78 L173,82 Q150,58 127,82 Z"/>
      <rect x="121" y="82" width="10" height="50"/><rect x="118" y="78" width="16" height="5"/><rect x="118" y="130" width="16" height="5"/>
      <rect x="169" y="82" width="10" height="50"/><rect x="166" y="78" width="16" height="5"/><rect x="166" y="130" width="16" height="5"/>
      <circle cx="150" cy="88" r="6"/>
      <path d="M142,135 L145,97 H155 L158,135 Z"/>
    </g>`,

  // Aragón: barras de Aragón con el escudo desplazado hacia el asta.
  '02': () => {
    const [x, y, w, h] = [62, 64, 60, 80];
    const mx = x + w / 2, my = y + 30;
    const bars = [0, 1, 2, 3].map((i) => `<rect x="${mx + 3.3 + i * 6.7}" y="${my}" width="3.3" height="60" fill="${R}"/>`).join('');
    const inner = `
      <rect x="${x}" y="${y}" width="30" height="30" fill="${Y}"/>
      <rect x="${x + 13.5}" y="${y + 18}" width="3" height="10" fill="#6b3d17"/>
      <circle cx="${x + 15}" cy="${y + 13}" r="9" fill="#1d7a2f"/>
      <rect x="${mx}" y="${y}" width="30" height="30" fill="#1f4ea0"/>
      <rect x="${mx + 13}" y="${y + 5}" width="4" height="20" fill="#fff"/>
      <rect x="${mx + 7}" y="${y + 10}" width="16" height="4" fill="#fff"/>
      <rect x="${x}" y="${my}" width="30" height="60" fill="#fff"/>
      <rect x="${x + 13}" y="${my}" width="4" height="60" fill="${R}"/>
      <rect x="${x}" y="${my + 14}" width="30" height="4" fill="${R}"/>
      ${[[6, 7], [24, 7], [6, 25], [24, 25]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${my + dy}" r="3" fill="#222"/>`).join('')}
      <rect x="${mx}" y="${my}" width="30" height="60" fill="${Y}"/>${bars}`;
    return `${senyera()}${shield(x, y, w, h, inner)}${crown(mx, y - 13, 0.75)}`;
  },

  // Asturias: Cruz de la Victoria con alfa y omega sobre azul.
  '03': () => `<rect width="300" height="200" fill="#0b5bc4"/>
    <g fill="${GOLD}" stroke="${INK}" stroke-width="1">
      <rect x="141" y="30" width="18" height="146"/>
      <rect x="106" y="62" width="88" height="18"/>
      <rect x="135" y="24" width="30" height="9"/>
      <rect x="135" y="173" width="30" height="9"/>
      <rect x="100" y="56" width="9" height="30"/>
      <rect x="191" y="56" width="9" height="30"/>
      <circle cx="150" cy="71" r="7"/>
    </g>
    <g stroke="${GOLD}" stroke-width="1.5"><line x1="122" y1="80" x2="122" y2="92"/><line x1="178" y1="80" x2="178" y2="92"/></g>
    <g fill="${GOLD}" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" text-anchor="middle">
      <text x="122" y="119">A</text><text x="178" y="119">Ω</text>
    </g>`,

  // Islas Baleares: barras con cuartel morado y castillo blanco de cinco torres.
  '04': () => `${senyera()}
    <rect width="118" height="${(200 / 9) * 5}" fill="#5b2a86"/>
    <g fill="#fff">
      <rect x="26" y="62" width="66" height="34"/>
      <rect x="26" y="46" width="11" height="18"/><rect x="40" y="52" width="10" height="12"/>
      <rect x="53" y="36" width="12" height="28"/>
      <rect x="68" y="52" width="10" height="12"/><rect x="81" y="46" width="11" height="18"/>
    </g>
    <path d="M53,96 V82 A6,6 0 0 1 65,82 V96 Z" fill="#5b2a86"/>`,

  // Canarias: blanco, azul y amarillo en vertical.
  '05': () => stripes(['#fff', '#0768a9', '#ffcc00'], true),

  // Cantabria: blanco sobre rojo.
  '06': () => stripes(['#fff', '#d52b1e']),

  // Castilla y León: cuartelado de castillos y leones.
  '07': () => `
    <rect width="150" height="100" fill="#c60b1e"/><rect x="150" y="100" width="150" height="100" fill="#c60b1e"/>
    <rect x="150" width="150" height="100" fill="#fff"/><rect y="100" width="150" height="100" fill="#fff"/>
    ${castle(75, 52, 0.95, GOLD)}${castle(225, 152, 0.95, GOLD)}
    ${lion(225, 52, 1, '#7b2a8a')}${lion(75, 152, 1, '#7b2a8a')}`,

  // Castilla-La Mancha: carmesí con castillo de oro y blanco.
  '08': () => `<rect width="150" height="200" fill="#a6192e"/><rect x="150" width="150" height="200" fill="#fff"/>
    ${castle(75, 104, 1.35, GOLD)}`,

  // Cataluña: cuatro barras rojas sobre amarillo.
  '09': () => senyera(),

  // Comunidad Valenciana: barras con franja azul y corona junto al asta.
  '10': () => `${senyera()}<rect width="66" height="200" fill="#0b4ea2"/><rect x="66" width="4" height="200" fill="${R}"/>
    ${crown(33, 40, 1.15)}`,

  // Extremadura: verde, blanca y negra.
  '11': () => stripes(['#00a650', '#fff', '#000']),

  // Galicia: blanca con banda azul en diagonal.
  '12': () => `<rect width="300" height="200" fill="#fff"/>
    <line x1="-12" y1="-8" x2="312" y2="208" stroke="#0099d8" stroke-width="44"/>`,

  // Comunidad de Madrid: carmesí con siete estrellas blancas.
  '13': () => `<rect width="300" height="200" fill="#c8102e"/>
    ${[87, 129, 171, 213].map((x) => star(x, 78, 17)).join('')}
    ${[108, 150, 192].map((x) => star(x, 122, 17)).join('')}`,

  // Región de Murcia: cuatro castillos y siete coronas sobre carmesí.
  '14': () => `<rect width="300" height="200" fill="#9b1b30"/>
    ${[[38, 36], [92, 36], [38, 88], [92, 88]].map(([x, y]) => castle(x, y, 0.62, GOLD, '#9b1b30')).join('')}
    ${[[234, 104], [196, 130], [234, 130], [272, 130], [215, 156], [253, 156], [234, 182]].map(([x, y]) => crown(x, y, 0.62)).join('')}`,

  // Navarra: roja con el escudo de las cadenas y la corona.
  '15': () => {
    const [x, y, w, h] = [110, 48, 80, 112];
    const cx = x + w / 2, cy = y + 48;
    const chain = `stroke="${GOLD}" stroke-width="6" stroke-dasharray="6 3" fill="none"`;
    const inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#c8102e"/>
      <path d="M${x + 6},${y + 6} H${x + w - 6} V${y + h - 40} A34,34 0 0 1 ${x + 6},${y + h - 40} Z" ${chain}/>
      <line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + h}" ${chain}/>
      <line x1="${x}" y1="${cy}" x2="${x + w}" y2="${cy}" ${chain}/>
      <line x1="${x}" y1="${y}" x2="${x + w}" y2="${y + h}" ${chain}/>
      <line x1="${x + w}" y1="${y}" x2="${x}" y2="${y + h}" ${chain}/>
      <circle cx="${cx}" cy="${cy}" r="8" fill="#139a43" stroke="${INK}"/>`;
    return `<rect width="300" height="200" fill="#d0103a"/>${shield(x, y, w, h, inner, GOLD)}${crown(cx, y - 15, 0.95)}`;
  },

  // País Vasco: ikurriña.
  '16': () => `<rect width="300" height="200" fill="#d52b1e"/>
    <g stroke="#009b48" stroke-width="30"><line x1="0" y1="0" x2="300" y2="200"/><line x1="300" y1="0" x2="0" y2="200"/></g>
    <g stroke="#fff" stroke-width="22"><line x1="150" y1="0" x2="150" y2="200"/><line x1="0" y1="100" x2="300" y2="100"/></g>`,

  // La Rioja: roja, blanca, verde y amarilla.
  '17': () => stripes(['#da121a', '#fff', '#00843d', '#fcdd09']),
};

/** Contenido SVG (sin la etiqueta <svg>) de una bandera, en un cuadro de 300×200. */
export function flagInner(id) {
  return FLAGS[id]();
}

export function flagSVG(id, label = '') {
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg class="flag" viewBox="0 0 300 200" ${aria} preserveAspectRatio="xMidYMid meet">${FLAGS[id]()}<rect x="0.5" y="0.5" width="299" height="199" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
}
