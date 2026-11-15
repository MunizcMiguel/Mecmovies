/* MecMovies Lab — core: language, formatting, SVG helpers, lab framework, beam solver */
'use strict';
const store = {
  get(k, d) { try { const v = localStorage.getItem('mml-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('mml-' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
};
let lang = store.get('lang', (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');
const T = o => (o == null ? '' : typeof o === 'string' ? o : o[lang]);
const labState = {};   // slider values per lab, kept across language switches
const PI = Math.PI, rad = d => d * PI / 180, deg = r => r * 180 / PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function fmt(x, sig = 4) {
  if (!isFinite(x)) return '—';
  if (Math.abs(x) < 1e-9) x = 0;
  const a = Math.abs(x);
  if (a !== 0 && (a >= 1e7 || a < 1e-3)) {
    const e = Math.floor(Math.log10(a));
    return (x / 10 ** e).toLocaleString(lang, { maximumFractionDigits: 2 }) + '·10' + String(e).replace(/[-\d]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
  }
  return Number(x.toPrecision(sig)).toLocaleString(lang, { maximumFractionDigits: 6 });
}
const U = (x, u, sig) => fmt(x, sig) + ' ' + u;

/* ---------- SVG helpers ---------- */
const S = {
  line: (x1, y1, x2, y2, c = 'ink', w = 1.5, dash = '') =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="s-${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`,
  arrow(x1, y1, x2, y2, c = 'ink', w = 2) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
    if (l < 2) return '';
    const ux = dx / l, uy = dy / l, h = Math.min(8, l * 0.6);
    const bx = x2 - ux * h, by = y2 - uy * h;
    return S.line(x1, y1, bx, by, c, w) +
      `<polygon class="f-${c} s-none" points="${x2.toFixed(1)},${y2.toFixed(1)} ${(bx - uy * h * .45).toFixed(1)},${(by + ux * h * .45).toFixed(1)} ${(bx + uy * h * .45).toFixed(1)},${(by - ux * h * .45).toFixed(1)}"/>`;
  },
  txt: (x, y, s, a = 'middle', c = 'ink', size = 12) =>
    `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="f-${c}" font-size="${size}">${s}</text>`,
  rect: (x, y, w, h, f = 'none', s = 'ink', extra = '') =>
    `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" class="f-${f} s-${s} ${extra}" stroke-width="1.5"/>`,
  circ: (x, y, r, f = 'none', s = 'ink', extra = '', w = 1.5) =>
    `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(0, r).toFixed(1)}" class="f-${f} s-${s} ${extra}" stroke-width="${w}"/>`,
  poly: (pts, f = 'none', s = 'ink', extra = '', w = 1.5, closed = false) =>
    `<${closed ? 'polygon' : 'polyline'} points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" class="f-${f} s-${s} ${extra}" stroke-width="${w}" stroke-linejoin="round"/>`,
  svg: (w, h, body, label = '') => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`
};

/* Diagram of y(x) around a zero line; labels its extreme values. pts in data units. */
function diagram(x0, y0, w, h, pts, xmax, title, unit, c = 'acc') {
  let ymax = 0, imax = 0, imin = 0;
  pts.forEach((p, i) => { ymax = Math.max(ymax, Math.abs(p[1])); if (p[1] > pts[imax][1]) imax = i; if (p[1] < pts[imin][1]) imin = i; });
  const sc = ymax > 1e-12 ? (h / 2 - 12) / ymax : 0, mid = y0 + h / 2;
  const px = p => [x0 + p[0] / xmax * w, mid - p[1] * sc];
  const P = pts.map(px);
  let o = S.poly([[x0, mid], ...P, [x0 + w, mid]], c, 'none', 'soft', 0, true) + S.poly(P, 'none', c, '', 2) +
    S.line(x0, mid, x0 + w, mid, 'mute', 1) + S.txt(x0 - 6, y0 + 10, title, 'end', 'mute');
  const lab = i => {
    const p = P[i], v = pts[i][1];
    if (Math.abs(v) < ymax * 1e-6) return '';
    const a = p[0] < x0 + 60 ? 'start' : p[0] > x0 + w - 60 ? 'end' : 'middle';
    return S.circ(p[0], p[1], 2.5, c, 'none') + S.txt(p[0], p[1] + (v > 0 ? -5 : 13), U(v, unit, 3), a, 'ink', 11);
  };
  o += lab(imax); if (imin !== imax) o += lab(imin);
  return o;
}

/* ---------- Lab framework ---------- */
function mountLab(host, key, defs, render) {
  const st = labState[key] || (labState[key] = Object.fromEntries(defs.map(d => [d.id, d.val])));
  const show = d => d.show ? d.show(st[d.id], st) : fmt(st[d.id]) + (d.unit ? ' ' + d.unit : '');
  host.innerHTML = `<div class="lab"><div class="ctl">${defs.map(d => {
    const id = `${key}-${d.id}`;
    return d.opts
      ? `<div class="fld"><label for="${id}">${T(d.label)}</label><select id="${id}">${d.opts.map(o => `<option value="${o.v}"${o.v === st[d.id] ? ' selected' : ''}>${T(o.t)}</option>`).join('')}</select></div>`
      : `<div class="fld"><label for="${id}"><span>${T(d.label)}</span><output id="${id}-o">${show(d)}</output></label><input type="range" id="${id}" min="${d.min}" max="${d.max}" step="${d.step || 1}" value="${st[d.id]}"></div>`;
  }).join('')}</div><div class="viz"><div class="fig"></div><dl class="res"></dl><p class="note"></p></div></div>`;
  const fig = host.querySelector('.fig'), res = host.querySelector('.res'), note = host.querySelector('.note');
  const update = () => {
    const r = render(st);
    fig.innerHTML = r.svg || '';
    res.innerHTML = r.out.map(o => `<div${o[2] ? ' class="k"' : ''}><dt>${o[0]}</dt><dd>${o[1]}</dd></div>`).join('');
    note.textContent = r.note || ''; note.hidden = !r.note;
    defs.forEach(d => { if (!d.opts) host.querySelector(`#${key}-${d.id}-o`).textContent = show(d); });
  };
  defs.forEach(d => host.querySelector(`#${key}-${d.id}`).addEventListener('input', e => {
    st[d.id] = d.opts ? e.target.value : +e.target.value; update();
  }));
  update();
}

/* ---------- Materials ---------- */
const MATS = {
  s275: { n: { es: 'Acero S275', en: 'Steel S275' }, E: 210, G: 81, nu: .30, sy: 275, su: 430, eu: .20, al: 12 },
  s355: { n: { es: 'Acero S355', en: 'Steel S355' }, E: 210, G: 81, nu: .30, sy: 355, su: 510, eu: .18, al: 12 },
  inox: { n: { es: 'Inoxidable AISI 304', en: 'Stainless AISI 304' }, E: 193, G: 75, nu: .29, sy: 215, su: 505, eu: .40, al: 17.3 },
  al: { n: { es: 'Aluminio 6061-T6', en: 'Aluminium 6061-T6' }, E: 69, G: 26, nu: .33, sy: 275, su: 310, eu: .10, al: 23.6 },
  ti: { n: { es: 'Titanio Ti-6Al-4V', en: 'Titanium Ti-6Al-4V' }, E: 114, G: 43, nu: .34, sy: 830, su: 900, eu: .10, al: 8.6 }
};
const matDef = (val = 's275') => ({ id: 'mat', label: { es: 'Material', en: 'Material' }, val, opts: Object.entries(MATS).map(([v, m]) => ({ v, t: m.n })) });

/* ---------- Euler–Bernoulli beam solver (direct stiffness) ----------
   Units: kN, m, EI in kN·m². Loads: P and w positive downward, M0 positive counter-clockwise.
   Returns nodal deflections (exact at nodes), reactions, and V(x), M(x) by statics. */
function solveBeam(L, sup, ld, EI) {
  const eps = 1e-9, a = Math.min(ld.a, ld.b), b = Math.max(ld.a, ld.b);
  let bp = [0, L, ...sup.map(s => s.x), ld.xP, ld.xM, a, b].map(x => clamp(x, 0, L)).sort((p, q) => p - q);
  bp = bp.filter((x, i) => i === 0 || x - bp[i - 1] > 1e-7);
  const xs = [0];
  for (let i = 1; i < bp.length; i++) {
    const n = Math.max(1, Math.ceil((bp[i] - bp[i - 1]) / (L / 80)));
    for (let j = 1; j <= n; j++) xs.push(bp[i - 1] + (bp[i] - bp[i - 1]) * j / n);
  }
  const N = xs.length, nd = 2 * N, K = Array.from({ length: nd }, () => new Float64Array(nd)), F = new Float64Array(nd);
  const idx = x => { let k = 0; for (let i = 1; i < N; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[k] - x)) k = i; return k; };
  for (let e = 0; e < N - 1; e++) {
    const l = xs[e + 1] - xs[e], k = EI / l ** 3, d = [2 * e, 2 * e + 1, 2 * e + 2, 2 * e + 3];
    const ke = [[12, 6 * l, -12, 6 * l], [6 * l, 4 * l * l, -6 * l, 2 * l * l], [-12, -6 * l, 12, -6 * l], [6 * l, 2 * l * l, -6 * l, 4 * l * l]];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) K[d[i]][d[j]] += k * ke[i][j];
    const xm = (xs[e] + xs[e + 1]) / 2;
    if (ld.w && xm > a && xm < b) { F[d[0]] -= ld.w * l / 2; F[d[1]] -= ld.w * l * l / 12; F[d[2]] -= ld.w * l / 2; F[d[3]] += ld.w * l * l / 12; }
  }
  F[2 * idx(ld.xP)] -= ld.P; F[2 * idx(ld.xM) + 1] += ld.M0;
  const fixed = new Set();
  sup.forEach(s => { const i = idx(s.x); fixed.add(2 * i); if (s.fix) fixed.add(2 * i + 1); });
  const free = []; for (let i = 0; i < nd; i++) if (!fixed.has(i)) free.push(i);
  const n = free.length, A = free.map(i => { const r = new Float64Array(n + 1); free.forEach((j, c) => r[c] = K[i][j]); r[n] = F[i]; return r; });
  for (let c = 0; c < n; c++) {               // Gaussian elimination with partial pivoting
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    const pv = A[c][c]; if (Math.abs(pv) < 1e-14) continue;
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / pv; if (f) for (let j = c; j <= n; j++) A[r][j] -= f * A[c][j]; }
  }
  const u = new Float64Array(nd);
  for (let r = n - 1; r >= 0; r--) { let s = A[r][n]; for (let j = r + 1; j < n; j++) s -= A[r][j] * u[free[j]]; u[free[r]] = s / A[r][r]; }
  const reac = sup.map(s => {
    const i = idx(s.x), R = d => { let q = -F[d]; for (let j = 0; j < nd; j++) q += K[d][j] * u[j]; return q; };
    return { x: xs[i], R: R(2 * i), Mr: s.fix ? R(2 * i + 1) : 0, fix: !!s.fix };
  });
  const V = x => { let v = 0; reac.forEach(r => { if (r.x < x) v += r.R; }); if (ld.xP < x) v -= ld.P; return v - ld.w * Math.max(0, Math.min(x, b) - a); };
  const M = x => {
    let m = 0; reac.forEach(r => { if (r.x < x) m += r.R * (x - r.x) - r.Mr; });
    if (ld.xP < x) m -= ld.P * (x - ld.xP);
    if (ld.xM < x) m -= ld.M0;
    const len = Math.max(0, Math.min(x, b) - a); return m - ld.w * len * (x - a - len / 2);
  };
  const cut = []; xs.forEach((x, i) => { if (i > 0) cut.push(x - eps); if (i < N - 1) cut.push(x + eps); });
  return { xs, v: xs.map((_, i) => u[2 * i]), reac, Vp: cut.map(x => [x, V(x)]), Mp: cut.map(x => [x, M(x)]) };
}

/* ---------- Mohr's circle drawing (τ axis positive downward so rotation sense matches the element) ---------- */
function mohrCircle(cx, cy, size, sx, sy, txy, th, unit, yLabel) {
  const avg = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, txy), ext = Math.max(Math.abs(avg) + R, R, 1e-9) * 1.15;
  const k = size / 2 / ext, X = s => cx + s * k, Y = t => cy + t * k;
  const sn = avg + (sx - sy) / 2 * Math.cos(2 * th) + txy * Math.sin(2 * th), tn = -(sx - sy) / 2 * Math.sin(2 * th) + txy * Math.cos(2 * th);
  let o = S.line(cx - size / 2 - 8, cy, cx + size / 2 + 8, cy, 'mute', 1) + S.line(X(0), cy - size / 2 - 8, X(0), cy + size / 2 + 8, 'mute', 1) +
    S.txt(cx + size / 2 + 8, cy - 6, unit === 'µε' ? 'ε' : 'σ', 'end', 'mute') + S.txt(X(0) + 6, cy + size / 2 + 6, yLabel + ' ↓', 'start', 'mute') +
    S.circ(X(avg), cy, R * k, 'acc', 'acc', 'soft', 2) +
    S.line(X(sx), Y(txy), X(sy), Y(-txy), 'mute', 1.2, '4 3') + S.line(X(sn), Y(tn), X(2 * avg - sn), Y(-tn), 'ten', 2) +
    S.circ(X(sx), Y(txy), 3.5, 'ink', 'none') + S.txt(X(sx) + 7, Y(txy) + (txy >= 0 ? 14 : -7), 'x', 'start') +
    S.circ(X(sy), Y(-txy), 3.5, 'ink', 'none') + S.txt(X(sy) - 7, Y(-txy) + (txy >= 0 ? -7 : 14), 'y', 'end') +
    S.circ(X(sn), Y(tn), 4.5, 'ten', 'none') + S.txt(X(sn) + 7, Y(tn) + (tn >= 0 ? 14 : -7), 'n', 'start', 'ten') +
    S.circ(X(avg), cy, 2.5, 'acc', 'none');
  o += S.txt(X(avg + R), cy - 8, fmt(avg + R, 3), 'middle', 'ink', 11) + S.txt(X(avg - R), cy - 8, fmt(avg - R, 3), 'middle', 'ink', 11);
  return o;
}
