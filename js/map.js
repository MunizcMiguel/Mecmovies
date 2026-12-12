// Mapa mudo de España en SVG: una silueta por comunidad, Canarias en recuadro,
// mar con olas, países vecinos y decoraciones (bandera o dibujo dentro de una comunidad).
import { VIEWBOX, REGION_PATHS, CANARIAS_INSET, NEIGHBORS, LABELS, BOATS } from './map-data.js';
import { flagInner } from './flags.js';
import { drawingInner, THEME_BG } from './drawings.js';

const NS = 'http://www.w3.org/2000/svg';

// Proporción del mapa para los contenedores (CSS --map-ratio).
document.documentElement.style.setProperty('--map-ratio', `${VIEWBOX[2]} / ${VIEWBOX[3]}`);

const el = (name, attrs = {}) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

// Comunidades formadas por islas pequeñas: sus decoraciones se refuerzan con una pegatina.
const ARCHIPELAGOS = new Set(['04', '05']);
// Por debajo de este radio libre (unidades del mapa) el dibujo va en pegatina, no dentro.
const SMALL = 22;
const HIT_PAD = 8;
// Margen que se recorta con setTight (el viewBox generado deja 16 unidades alrededor).
const TIGHT = 12;

const BOAT = `
  <path d="M-12,2 H12 L8,9 H-8 Z" fill="#e5483f" stroke="#3b2f2f" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M0,1 V-20" stroke="#3b2f2f" stroke-width="1.6"/>
  <path d="M1,-19 L12,-1 H1 Z" fill="#fff" stroke="#3b2f2f" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M-1,-15 L-9,-1 H-1 Z" fill="#ffe08a" stroke="#3b2f2f" stroke-width="1.6" stroke-linejoin="round"/>`;

let uid = 0;

/**
 * @param {object} opts
 * @param {(id: string) => void} [opts.onPick]  se llama al tocar una comunidad
 * @param {(id: string) => string} [opts.label] etiqueta accesible por comunidad (vacía en los juegos)
 * @param {boolean} [opts.sea=true] mar con olas, países vecinos, rótulos y barquitos
 */
export function createMap({ onPick, label, sea = true } = {}) {
  const key = `m${++uid}`;
  const root = document.createElement('div');
  root.className = sea ? 'map-root sea-map' : 'map-root';
  if (sea) root.innerHTML = '<div class="waves" aria-hidden="true"></div><div class="waves waves-2" aria-hidden="true"></div>';

  const viewBox = (m) => [VIEWBOX[0] + m, VIEWBOX[1] + m, VIEWBOX[2] - 2 * m, VIEWBOX[3] - 2 * m].join(' ');
  const svg = el('svg', { viewBox: viewBox(0), class: 'map', role: 'group', 'aria-label': 'Mapa de España por comunidades autónomas' });
  const defs = el('defs');
  svg.append(defs);

  if (sea) {
    const land = el('g', { class: 'land', 'aria-hidden': 'true' });
    land.append(el('path', { d: NEIGHBORS }));
    const labels = el('g', { class: 'labels', 'aria-hidden': 'true' });
    for (const l of LABELS) {
      const t = el('text', { x: l.at[0], y: l.at[1], class: `label-${l.kind}`, 'text-anchor': 'middle' });
      if (l.rotate) t.setAttribute('transform', `rotate(${l.rotate} ${l.at[0]} ${l.at[1]})`);
      t.textContent = l.text;
      labels.append(t);
    }
    const boats = el('g', { class: 'boats', 'aria-hidden': 'true' });
    BOATS.forEach(([x, y], i) => {
      const g = el('g', { transform: `translate(${x} ${y})` });
      const b = el('g', { class: `boat boat-${i}` });
      b.innerHTML = BOAT;
      g.append(b);
      boats.append(g);
    });
    svg.append(land, labels, boats);
  }

  const hits = el('g', { class: 'hits' });
  const [ix, iy, iw, ih] = CANARIAS_INSET;
  hits.append(el('rect', { x: ix, y: iy, width: iw, height: ih, rx: 10, 'data-id': '05', class: 'hit inset' }));
  if (sea) {
    const w = el('path', {
      class: 'inset-waves',
      d: [0.22, 0.5, 0.78]
        .map((f, i) => {
          const y = iy + ih * f, x0 = ix + 14 + (i % 2) * 30;
          return `M${x0},${y} q6,-4 12,0 t12,0 M${x0 + 150},${y + 6} q6,-4 12,0 t12,0`;
        })
        .join(' '),
    });
    hits.append(w);
  }
  const [bx, by, bw, bh] = REGION_PATHS['04'].box;
  hits.append(el('rect', { x: bx - HIT_PAD, y: by - HIT_PAD, width: bw + 2 * HIT_PAD, height: bh + 2 * HIT_PAD, 'data-id': '04', class: 'hit' }));

  const regions = el('g', { class: 'regions' });
  const decor = el('g', { class: 'decor', 'aria-hidden': 'true' });
  const outlines = el('g', { class: 'outlines', 'aria-hidden': 'true' });
  const stickers = el('g', { class: 'stickers', 'aria-hidden': 'true' });
  const paths = {};
  for (const [id, { d }] of Object.entries(REGION_PATHS)) {
    const p = el('path', { d, 'data-id': id, class: 'region' });
    if (onPick) {
      p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button');
    }
    const name = label?.(id);
    if (name) p.setAttribute('aria-label', name);
    paths[id] = p;
    regions.append(p);
  }
  svg.append(hits, regions, decor, outlines, stickers);
  root.append(svg);

  if (onPick) {
    svg.classList.add('interactive');
    // El toque cuenta donde se apoyó el dedo. Algunos móviles «ajustan» el clic
    // hacia el elemento pulsable más cercano y, junto a una frontera, podían
    // dar por tocada la comunidad vecina.
    let down = null;
    svg.addEventListener('pointerdown', (e) => {
      down = e.isPrimary ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
    });
    const regionAt = (x, y) => {
      const node = document.elementFromPoint(x, y)?.closest?.('[data-id]');
      return node && svg.contains(node) ? node : null;
    };
    const pick = (e) => {
      let node = e.target.closest?.('[data-id]');
      if (e.type === 'click' && down && e.timeStamp - down.t < 2000) node = regionAt(down.x, down.y) ?? node;
      down = null;
      const id = node?.getAttribute('data-id');
      if (id) onPick(id);
    };
    svg.addEventListener('click', pick);
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick(e);
      }
    });
  }

  // ---------- decoraciones ----------

  const clipId = (id) => {
    const cid = `${key}-clip-${id}`;
    if (!defs.querySelector(`#${cid}`)) {
      const cp = el('clipPath', { id: cid });
      cp.append(el('path', { d: REGION_PATHS[id].d }));
      defs.append(cp);
    }
    return cid;
  };
  const parts = {}; // id -> nodos añadidos

  const nested = (x, y, w, h, viewBox, inner, aspect = 'xMidYMid meet') =>
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${viewBox}" preserveAspectRatio="${aspect}" overflow="hidden">${inner}</svg>`;

  const add = (id, layer, html, cls) => {
    const g = el('g', { class: cls });
    g.innerHTML = html;
    layer.append(g);
    (parts[id] ??= []).push(g);
    return g;
  };

  /**
   * @param {string} id
   * @param {object} o
   * @param {boolean} [o.flag]        bandera como fondo de la comunidad
   * @param {string}  [o.drawing]     temática cuyo dibujo será el fondo de la comunidad
   * @param {string}  [o.sticker]     temática cuyo dibujo se pone en pequeño, como pegatina
   * @param {'ok'|'ko'} [o.outline]   contorno grueso verde (acierto) o rojo (fallo)
   */
  function decorate(id, { flag, drawing, sticker, outline } = {}) {
    clear(id);
    const [x, y, w, h] = REGION_PATHS[id].box;
    const [px, py, pr] = REGION_PATHS[id].pole;
    const small = pr < SMALL || ARCHIPELAGOS.has(id);
    let inside = '';
    if (flag) inside += nested(x, y, w, h, '0 0 300 200', flagInner(id), 'xMidYMid slice');
    if (drawing) {
      inside += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${THEME_BG[drawing]}"/>`;
      if (!small) {
        const s = Math.min(150, Math.max(40, pr * 2.4));
        inside += nested(px - s / 2, py - s / 2, s, s, '0 0 100 100', drawingInner(id, drawing));
      }
    }
    if (inside) add(id, decor, inside, 'fill-in').setAttribute('clip-path', `url(#${clipId(id)})`);
    // Contorno grueso; más fino en islas y comunidades pequeñas para que se vea lo de dentro.
    const size = ARCHIPELAGOS.has(id) ? 'thin' : pr < SMALL ? 'mid' : '';
    if (outline) add(id, outlines, `<path d="${REGION_PATHS[id].d}" class="outline ${outline} ${size}" vector-effect="non-scaling-stroke"/>`, 'outline-in');

    const stickerHTML = (s, inner) =>
      `<g transform="translate(${px} ${py})"><g class="sticker">` +
      `<circle r="${s / 2 + 3}" class="sticker-bg"/>${nested(-s / 2, -s / 2, s, s, '0 0 100 100', inner)}</g></g>`;
    if (sticker) {
      const s = Math.min(46, Math.max(30, pr * 1.3));
      add(id, stickers, stickerHTML(s, drawingInner(id, sticker)), '');
    } else if (drawing && small) {
      add(id, stickers, stickerHTML(44, drawingInner(id, drawing)), '');
    } else if (flag && ARCHIPELAGOS.has(id)) {
      add(id, stickers, `<g transform="translate(${px} ${py})"><g class="sticker">${nested(-18, -12, 36, 24, '0 0 300 200', flagInner(id), 'none')}<rect x="-18" y="-12" width="36" height="24" rx="2" class="mini-flag-border"/></g></g>`, '');
    }
  }

  function clear(id) {
    for (const g of parts[id] || []) g.remove();
    delete parts[id];
  }

  return {
    root,
    svg,
    paths,
    decorate,
    clear,
    /** Quita (o devuelve) el margen de mar alrededor para que el mapa se vea más grande. */
    setTight(on) {
      svg.setAttribute('viewBox', viewBox(on ? TIGHT : 0));
    },
    /** Marca una comunidad con una clase de estado (ok, ko, wrong, reveal, hint…) */
    mark(id, cls, on = true) {
      paths[id]?.classList.toggle(cls, on);
    },
    /** Destello temporal */
    flash(id, cls, ms = 700) {
      const p = paths[id];
      if (!p) return;
      p.classList.remove(cls);
      void p.getBoundingClientRect();
      p.classList.add(cls);
      setTimeout(() => p.classList.remove(cls), ms);
    },
    fill(id, color) {
      if (paths[id]) paths[id].style.fill = color || '';
    },
    /** Estallido de estrellitas sobre una comunidad (al acertar). */
    burst(id) {
      const [px, py] = REGION_PATHS[id].pole;
      const g = el('g', { transform: `translate(${px} ${py})`, class: 'burst' });
      g.innerHTML = Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})"><path class="spark" d="M0,-7 L2,-2 L7,0 L2,2 L0,7 L-2,2 L-7,0 L-2,-2 Z"/></g>`).join('');
      stickers.append(g);
      setTimeout(() => g.remove(), 900);
    },
  };
}
