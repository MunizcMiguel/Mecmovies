// Mapa mudo de España en SVG: una silueta por comunidad, Canarias en recuadro.
import { VIEWBOX, REGION_PATHS, CANARIAS_INSET } from './map-data.js';

const NS = 'http://www.w3.org/2000/svg';

// Proporción del mapa para los contenedores (CSS --map-ratio).
document.documentElement.style.setProperty('--map-ratio', `${VIEWBOX[2]} / ${VIEWBOX[3]}`);
const el = (name, attrs = {}) => {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

// Zonas táctiles ampliadas para las islas, que son pequeñas.
const HIT_PAD = 8;
const hitRect = (id, [x, y, w, h], pad) =>
  el('rect', { x: x - pad, y: y - pad, width: w + 2 * pad, height: h + 2 * pad, 'data-id': id, class: 'hit' });

/**
 * @param {object} opts
 * @param {(id: string) => void} [opts.onPick]  se llama al tocar una comunidad
 * @param {(id: string) => string} [opts.label] etiqueta accesible por comunidad (vacía en los juegos)
 */
export function createMap({ onPick, label } = {}) {
  const svg = el('svg', { viewBox: VIEWBOX.join(' '), class: 'map', role: 'group', 'aria-label': 'Mapa de España por comunidades autónomas' });
  const hits = el('g', { class: 'hits' });
  const [ix, iy, iw, ih] = CANARIAS_INSET;
  hits.append(
    el('rect', { x: ix, y: iy, width: iw, height: ih, rx: 8, 'data-id': '05', class: 'hit inset' }),
    hitRect('04', REGION_PATHS['04'].box, HIT_PAD),
  );
  const regions = el('g', { class: 'regions' });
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
  svg.append(hits, regions);

  if (onPick) {
    svg.classList.add('interactive');
    const pick = (e) => {
      const id = e.target.closest?.('[data-id]')?.getAttribute('data-id');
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

  return {
    svg,
    paths,
    /** Marca una comunidad con una clase de estado (ok, ko, wrong, reveal…) */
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
    reset() {
      for (const p of Object.values(paths)) {
        p.removeAttribute('class');
        p.classList.add('region');
        p.style.fill = '';
      }
    },
  };
}
