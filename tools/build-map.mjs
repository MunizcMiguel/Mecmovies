// Genera ../js/map-data.js: siluetas simplificadas de las 17 comunidades autónomas,
// proyectadas con Canarias en recuadro (geoConicConformalSpain).
// Datos: Instituto Geográfico Nacional (CC BY 4.0) a través del paquete es-atlas.
//   cd tools && npm install && npm run build-map

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import * as d3Geo from 'd3-geo';
import * as d3Path from 'd3-path';
import { feature } from 'topojson-client';
import { topology } from 'topojson-server';
import { presimplify, simplify, quantile, filter, filterWeight, planarRingArea } from 'topojson-simplify';

// El paquete d3-composite-projections no se puede importar como módulo en Node:
// se ejecuta su versión UMD con d3-geo y d3-path.
const umd = readFileSync(fileURLToPath(new URL('./node_modules/d3-composite-projections/d3-composite-projections.js', import.meta.url)), 'utf8');
const cp = {};
runInNewContext(umd, { exports: cp, module: { exports: cp }, require: (name) => ({ 'd3-geo': d3Geo, 'd3-path': d3Path })[name] });
const { geoConicConformalSpain } = cp;
const { geoPath, geoTransform } = d3Geo;

const SIMPLIFY_QUANTILE = 0.2; // fracción de vértices que se conservan (los más importantes)
const MIN_ISLAND = 2.5;         // área mínima (px² en el viewBox) de una isla para conservarla
const W = 1000, H = 800, PAD = 16;

const src = fileURLToPath(new URL('./node_modules/es-atlas/es/municipalities.json', import.meta.url));
const topo = JSON.parse(readFileSync(src, 'utf8'));

// Solo las 17 comunidades autónomas (fuera Ceuta, Melilla y Gibraltar).
const KEEP = new Set(Array.from({ length: 17 }, (_, i) => String(i + 1).padStart(2, '0')));
topo.objects.autonomous_regions.geometries = topo.objects.autonomous_regions.geometries.filter((g) => KEEP.has(g.id));
// Se usa el fichero de municipios porque conserva más detalle en la costa; solo interesa el objeto de comunidades.
for (const k of ['border', 'municipalities', 'provinces']) delete topo.objects[k];

const all = feature(topo, topo.objects.autonomous_regions);
const projection = geoConicConformalSpain().fitExtent([[PAD, PAD], [W - PAD, H - PAD]], all);

// Proyecta cada comunidad a coordenadas planas y rehace la topología solo con ellas,
// para simplificar en píxeles conservando las fronteras compartidas.
const projectGeometry = (g) => {
  const ring = (r) => r.map((pt) => projection(pt));
  if (g.type === 'Polygon') return { ...g, coordinates: g.coordinates.map(ring) };
  return { ...g, coordinates: g.coordinates.map((poly) => poly.map(ring)) };
};
const projected = { type: 'FeatureCollection', features: all.features.map((f) => ({ ...f, geometry: projectGeometry(f.geometry) })) };

let planar = topology({ autonomous_regions: projected });
planar = filter(planar, filterWeight(planar, MIN_ISLAND, (ring) => Math.abs(planarRingArea(ring))));
planar = presimplify(planar);
planar = simplify(planar, quantile(planar, SIMPLIFY_QUANTILE));

const round = (n) => Math.round(n * 10) / 10;
const features = feature(planar, planar.objects.autonomous_regions).features;
const bounds = (f) => geoPath(null).bounds(f);

// Recuadro de Canarias: se acerca a la península, bajo Andalucía y alineado con Galicia,
// para que el conjunto sea más compacto y el mapa se vea más grande en el móvil.
const M = 10; // margen del recuadro
const GAP = 14; // separación con la península
const mainland = features.filter((f) => f.id !== '05').map(bounds);
const mainX0 = Math.min(...mainland.map(([[x]]) => x));
const mainY1 = Math.max(...mainland.map(([, [, y]]) => y));
const [[cx0, cy0]] = bounds(features.find((f) => f.id === '05'));
const shift = [mainX0 + M - cx0, mainY1 + GAP + M - cy0];
const moveCanarias = geoTransform({
  point(x, y) {
    this.stream.point(x + shift[0], y + shift[1]);
  },
});

const regions = {};
for (const f of features) {
  const path = geoPath(f.id === '05' ? moveCanarias : null).digits(1);
  const [[x0, y0], [x1, y1]] = path.bounds(f);
  regions[f.id] = { d: path(f), box: [round(x0), round(y0), round(x1 - x0), round(y1 - y0)] };
}
const [cx, cy, cw, ch] = regions['05'].box;
const inset = [round(cx - M), round(cy - M), round(cw + 2 * M), round(ch + 2 * M)];

// viewBox ajustado al contenido.
const boxes = [...Object.values(regions).map((r) => r.box), inset];
const vx0 = Math.floor(Math.min(...boxes.map((b) => b[0])) - PAD);
const vy0 = Math.floor(Math.min(...boxes.map((b) => b[1])) - PAD);
const vx1 = Math.ceil(Math.max(...boxes.map((b) => b[0] + b[2])) + PAD);
const vy1 = Math.ceil(Math.max(...boxes.map((b) => b[1] + b[3])) + PAD);

const header = `// Generado por tools/build-map.mjs. No editar a mano.
// Límites: © Instituto Geográfico Nacional (CC BY 4.0), vía es-atlas.
`;
const out = header + `export const VIEWBOX = [${vx0}, ${vy0}, ${vx1 - vx0}, ${vy1 - vy0}];
export const REGION_PATHS = ${JSON.stringify(regions)};
export const CANARIAS_INSET = ${JSON.stringify(inset)};
`;
const dest = fileURLToPath(new URL('../js/map-data.js', import.meta.url));
writeFileSync(dest, out);
console.log(`map-data.js: ${(out.length / 1024).toFixed(1)} KB, ${Object.keys(regions).length} regiones`);
