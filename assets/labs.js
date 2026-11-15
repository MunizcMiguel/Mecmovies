/* MecMovies Lab — interactive labs, one per chapter */
'use strict';
const B = (es, en) => ({ es, en });
const tc = v => T(v >= 0 ? B('tracción', 'tension') : B('compresión', 'compression'));
const sgnC = v => (v >= 0 ? 'ten' : 'com');
const LABS = {};

/* 1 — Stress */
LABS.c1 = host => mountLab(host, 'c1', [
  { id: 'P', label: B('Fuerza axil P', 'Axial force P'), min: 10, max: 500, step: 5, val: 120, unit: 'kN' },
  { id: 'd', label: B('Diámetro de la barra', 'Bar diameter'), min: 10, max: 100, val: 30, unit: 'mm' },
  { id: 'th', label: B('Ángulo del plano θ', 'Plane angle θ'), min: 0, max: 80, val: 30, unit: '°' },
  { id: 'db', label: B('Diámetro del bulón', 'Pin diameter'), min: 6, max: 40, step: 2, val: 20, unit: 'mm' },
  { id: 'n', label: B('Planos de corte del bulón', 'Pin shear planes'), val: '2', opts: [{ v: '1', t: B('Cortadura simple (1)', 'Single shear (1)') }, { v: '2', t: B('Cortadura doble (2)', 'Double shear (2)') }] },
  { id: 't', label: B('Espesor de la chapa', 'Plate thickness'), min: 4, max: 40, val: 12, unit: 'mm' }
], st => {
  const A = PI * st.d ** 2 / 4, s = st.P * 1e3 / A, th = rad(st.th), sn = s * Math.cos(th) ** 2, tn = s * Math.sin(th) * Math.cos(th);
  const tb = st.P * 1e3 / (+st.n * PI * st.db ** 2 / 4), sb = st.P * 1e3 / (st.db * st.t);
  const dx = 30 * Math.tan(th), nx = Math.cos(th), ny = -Math.sin(th);
  const svg = S.svg(600, 220,
    S.rect(110, 80, 380, 60, 'ten', 'ink', 'soft') + S.line(300 - dx, 80, 300 + dx, 140, 'acc', 2.5) +
    S.arrow(110, 110, 50, 110, 'ten', 3) + S.arrow(490, 110, 550, 110, 'ten', 3) + S.txt(50, 100, 'P', 'start', 'ten', 14) + S.txt(550, 100, 'P', 'end', 'ten', 14) +
    S.arrow(300, 110, 300 + nx * 55, 110 + ny * 55, 'ink') + S.txt(300 + nx * 66, 110 + ny * 66 + 4, 'n') +
    S.arrow(300, 110, 300 + ny * 30, 110 - nx * 30, 'ink') + S.txt(300 + ny * 42, 110 - nx * 42 + 4, 't') +
    S.txt(300, 175, `θ = ${st.th}°   σn = ${fmt(sn, 3)} MPa   τnt = ${fmt(tn, 3)} MPa`, 'middle') +
    S.txt(300, 30, T(B('Barra traccionada y plano de corte inclinado', 'Bar in tension with an inclined cutting plane')), 'middle', 'mute'),
    T(B('Barra con plano inclinado', 'Bar with inclined plane')));
  return {
    svg, out: [
      [T(B('Área A', 'Area A')), U(A, 'mm²')], [T(B('Tensión normal σ = P/A', 'Normal stress σ = P/A')), U(s, 'MPa'), 1],
      ['σn (θ)', U(sn, 'MPa')], ['τnt (θ)', U(tn, 'MPa')], [T(B('τ máx (θ = 45°)', 'τ max (θ = 45°)')), U(s / 2, 'MPa')],
      [T(B('Cortadura en el bulón', 'Pin shear stress')), U(tb, 'MPa'), 1], [T(B('Aplastamiento en la chapa', 'Bearing stress on plate')), U(sb, 'MPa')]
    ],
    note: T(B('Con θ = 0° el plano es la sección recta: solo hay tensión normal. La tensión tangencial es máxima a 45° y vale σ/2.',
      'At θ = 0° the plane is the cross-section and only normal stress acts. Shear stress peaks at 45°, where it equals σ/2.'))
  };
});

/* 2 — Strain */
LABS.c2 = host => mountLab(host, 'c2', [
  { id: 'L', label: B('Longitud inicial L', 'Initial length L'), min: 100, max: 2000, step: 10, val: 500, unit: 'mm' },
  { id: 'dl', label: B('Alargamiento mecánico δ', 'Mechanical elongation δ'), min: -2, max: 2, step: .01, val: .6, unit: 'mm' },
  matDef('al'),
  { id: 'dT', label: B('Cambio de temperatura ΔT', 'Temperature change ΔT'), min: -100, max: 200, val: 40, unit: '°C' },
  { id: 'h', label: B('Altura del bloque h', 'Block height h'), min: 20, max: 200, val: 100, unit: 'mm' },
  { id: 'u', label: B('Desplazamiento superior u', 'Top displacement u'), min: 0, max: 5, step: .05, val: 1, unit: 'mm' }
], st => {
  const m = MATS[st.mat], e = st.dl / st.L, eT = m.al * 1e-6 * st.dT, g = Math.atan(st.u / st.h);
  const dx = clamp((e + eT) * 2e4, -70, 70), sh = clamp(st.u / st.h * 300, 0, 70);
  const svg = S.svg(600, 220,
    `<rect x="40" y="80" width="280" height="50" class="f-none s-mute" stroke-width="1.2" stroke-dasharray="5 4"/>` +
    S.rect(40, 80, 280 + dx, 50, e + eT >= 0 ? 'ten' : 'com', 'ink', 'soft') + S.line(40, 60, 40, 150, 'ink', 4) +
    S.txt(180, 165, `L = ${fmt(st.L)} mm`, 'middle', 'mute') + S.txt(320 + dx, 70, `δ = ${fmt(st.dl + eT * st.L, 3)} mm`, 'middle') +
    S.poly([[430, 160], [530, 160], [530 + sh, 60], [430 + sh, 60]], 'acc', 'ink', 'soft', 1.5, true) +
    `<rect x="430" y="60" width="100" height="100" class="f-none s-mute" stroke-width="1.2" stroke-dasharray="5 4"/>` +
    S.line(410, 160, 580, 160, 'ink', 3) + S.txt(480, 185, `γ = ${fmt(deg(g), 3)}°`, 'middle') + S.arrow(430, 48, 430 + Math.max(sh, 12), 48, 'acc') + S.txt(425, 52, 'u', 'end', 'acc') +
    S.txt(180, 30, T(B('Deformación normal (exagerada)', 'Normal strain (exaggerated)')), 'middle', 'mute') + S.txt(490, 30, T(B('Deformación angular', 'Shear strain')), 'middle', 'mute'),
    T(B('Barra alargada y bloque distorsionado', 'Elongated bar and sheared block')));
  return {
    svg, out: [
      [T(B('Deformación ε = δ/L', 'Strain ε = δ/L')), U(e * 1e6, 'µε'), 1], [T(B('Deformación térmica α·ΔT', 'Thermal strain α·ΔT')), U(eT * 1e6, 'µε')],
      [T(B('Alargamiento térmico', 'Thermal elongation')), U(eT * st.L, 'mm')], [T(B('Deformación total', 'Total strain')), U((e + eT) * 1e6, 'µε')],
      ['α', U(m.al, '·10⁻⁶/°C')], [T(B('Deformación angular γ', 'Shear strain γ')), U(g * 1e6, 'µrad'), 1]
    ],
    note: T(B('1 µε = 10⁻⁶ mm/mm. La deformación térmica no genera tensión si la barra puede dilatar libremente.',
      '1 µε = 10⁻⁶ mm/mm. Thermal strain produces no stress when the bar is free to expand.'))
  };
});

/* 3 — Mechanical properties */
LABS.c3 = host => mountLab(host, 'c3', [
  matDef(),
  { id: 's', label: B('Deformación aplicada ε', 'Applied strain ε'), min: 0, max: 100, step: .5, val: 30, show: (v, st) => fmt(MATS[st.mat].eu * 1.15 * (v / 100) ** 2 * 100, 3) + ' %' }
], st => {
  const m = MATS[st.mat], E = m.E * 1e3, ey = m.sy / E, ef = m.eu * 1.15;
  const sig = e => e <= ey ? E * e : e <= m.eu ? m.sy + (m.su - m.sy) * (1 - Math.exp(-(e - ey) / (m.eu / 5))) / (1 - Math.exp(-(m.eu - ey) / (m.eu / 5)))
    : m.su - .1 * m.su * ((e - m.eu) / (.15 * m.eu)) ** 2;
  const e = ef * (st.s / 100) ** 2, s = sig(e), ep = Math.max(0, e - s / E);
  const x0 = 70, y0 = 265, w = 500, h = 220, X = v => x0 + v / ef * w, Y = v => y0 - v / (m.su * 1.12) * h;
  const pts = []; for (let i = 0; i <= 240; i++) { const v = ef * (i / 240) ** 2; pts.push([X(v), Y(sig(v))]); }
  const svg = S.svg(600, 300,
    S.line(x0, y0, x0 + w, y0, 'mute', 1) + S.line(x0, y0, x0, y0 - h - 10, 'mute', 1) +
    S.line(x0, Y(m.sy), x0 + w, Y(m.sy), 'line', 1, '4 4') + S.txt(x0 - 6, Y(m.sy) + 4, fmt(m.sy), 'end', 'mute', 11) +
    S.line(x0, Y(m.su), x0 + w, Y(m.su), 'line', 1, '4 4') + S.txt(x0 - 6, Y(m.su) + 4, fmt(m.su), 'end', 'mute', 11) +
    S.txt(x0 + w, Y(m.sy) - 5, T(B('límite elástico σy', 'yield strength σy')), 'end', 'mute', 11) + S.txt(x0 + w, Y(m.su) - 5, T(B('resistencia última σu', 'ultimate strength σu')), 'end', 'mute', 11) +
    S.poly(pts, 'none', 'acc', '', 2.5) + (ep > 0 ? S.line(X(e), Y(s), X(ep), y0, 'ten', 1.5, '5 3') + S.txt(X(ep), y0 + 14, 'εp', 'middle', 'ten', 11) : '') +
    S.circ(X(e), Y(s), 5, 'ten', 'none') + S.txt(x0 + w, y0 + 28, 'ε (%) → ' + fmt(ef * 100, 3), 'end', 'mute', 11) + S.txt(x0, y0 - h - 16, 'σ (MPa)', 'start', 'mute', 11) + S.txt(x0, y0 + 14, '0', 'middle', 'mute', 11),
    T(B('Curva tensión-deformación', 'Stress-strain curve')));
  const zone = e <= ey ? B('elástica lineal', 'linear elastic') : e <= m.eu ? B('plástica con endurecimiento', 'plastic, strain hardening') : B('estricción', 'necking');
  return {
    svg, out: [
      ['ε', U(e * 100, '%')], ['σ', U(s, 'MPa'), 1], [T(B('Zona', 'Region')), T(zone)],
      [T(B('Deformación permanente εp', 'Permanent set εp')), U(ep * 100, '%')], [T(B('Recuperación elástica σ/E', 'Elastic recovery σ/E')), U(s / E * 1e6, 'µε')],
      ['E', U(m.E, 'GPa')], ['ν', fmt(m.nu)], ['G = E / 2(1+ν)', U(m.E / 2 / (1 + m.nu), 'GPa')],
      [T(B('Deformación lateral −ν·σ/E', 'Lateral strain −ν·σ/E')), U(-m.nu * s / E * 1e6, 'µε')]
    ],
    note: T(B('Curva idealizada con valores nominales del material. Al descargar, el material recupera σ/E siguiendo una recta paralela al tramo elástico.',
      'Idealised curve built from nominal material values. On unloading, the material recovers σ/E along a line parallel to the elastic branch.'))
  };
});

/* 4 — Design concepts */
LABS.c4 = host => mountLab(host, 'c4', [
  { id: 'D', label: B('Carga permanente D', 'Dead load D'), min: 0, max: 500, step: 5, val: 150, unit: 'kN' },
  { id: 'Lv', label: B('Carga variable L', 'Live load L'), min: 0, max: 500, step: 5, val: 100, unit: 'kN' },
  matDef(),
  { id: 'FS', label: B('Coeficiente de seguridad CS', 'Factor of safety FS'), min: 1, max: 4, step: .01, val: 1.67 },
  { id: 'phi', label: B('Factor de resistencia φ', 'Resistance factor φ'), min: .6, max: 1, step: .05, val: .9 }
], st => {
  const sy = MATS[st.mat].sy, Pa = st.D + st.Lv, Pu = 1.2 * st.D + 1.6 * st.Lv;
  const A1 = Pa * 1e3 * st.FS / sy, A2 = Pu * 1e3 / (st.phi * sy), d1 = Math.sqrt(4 * A1 / PI), d2 = Math.sqrt(4 * A2 / PI), k = 85 / Math.max(d1, d2, 1e-9);
  const svg = S.svg(600, 250,
    S.circ(170, 125, d1 / 2 * k, 'acc', 'ink', 'soft') + S.circ(430, 125, d2 / 2 * k, 'ten', 'ink', 'soft') +
    S.txt(170, 129, 'Ø ' + fmt(d1, 3) + ' mm', 'middle') + S.txt(430, 129, 'Ø ' + fmt(d2, 3) + ' mm', 'middle') +
    S.txt(170, 232, T(B('Tensiones admisibles (ASD)', 'Allowable stress design (ASD)')), 'middle', 'mute') + S.txt(430, 232, T(B('Estados límite (LRFD)', 'Load and resistance factors (LRFD)')), 'middle', 'mute') +
    S.txt(300, 20, T(B('Tirante macizo necesario, a la misma escala', 'Required solid tie rod, drawn to the same scale')), 'middle', 'mute'),
    T(B('Comparación de diámetros', 'Diameter comparison')));
  return {
    svg, out: [
      [T(B('Tensión admisible σy / CS', 'Allowable stress σy / FS')), U(sy / st.FS, 'MPa')], [T(B('Carga de servicio D + L', 'Service load D + L')), U(Pa, 'kN')],
      [T(B('Área ASD', 'ASD area')), U(A1, 'mm²')], [T(B('Diámetro ASD', 'ASD diameter')), U(d1, 'mm'), 1],
      [T(B('Carga mayorada 1,2D + 1,6L', 'Factored load 1.2D + 1.6L')), U(Pu, 'kN')], [T(B('Área LRFD', 'LRFD area')), U(A2, 'mm²')],
      [T(B('Diámetro LRFD', 'LRFD diameter')), U(d2, 'mm'), 1], [T(B('CS global equivalente LRFD', 'Equivalent overall FS, LRFD')), Pa ? fmt(Pu / (st.phi * Pa), 3) : '—']
    ],
    note: T(B('LRFD mayora más la carga variable, que es más incierta; por eso su margen global depende de la proporción D/L.',
      'LRFD applies a larger factor to the live load, which is less certain, so its overall margin depends on the D/L ratio.'))
  };
});

/* 5 — Axial deformation */
LABS.c5 = host => mountLab(host, 'c5', [
  { id: 'PB', label: B('Carga en B (→ +)', 'Load at B (→ +)'), min: -200, max: 200, step: 5, val: 80, unit: 'kN' },
  { id: 'PC', label: B('Carga en C (→ +)', 'Load at C (→ +)'), min: -200, max: 200, step: 5, val: -120, unit: 'kN' },
  { id: 'PD', label: B('Carga en D (→ +)', 'Load at D (→ +)'), min: -200, max: 200, step: 5, val: 60, unit: 'kN' },
  { id: 'd1', label: B('Diámetro tramo AB', 'Diameter, segment AB'), min: 10, max: 80, val: 50, unit: 'mm' },
  { id: 'd2', label: B('Diámetro tramo BC', 'Diameter, segment BC'), min: 10, max: 80, val: 40, unit: 'mm' },
  { id: 'd3', label: B('Diámetro tramo CD', 'Diameter, segment CD'), min: 10, max: 80, val: 25, unit: 'mm' },
  { id: 'Ls', label: B('Longitud de cada tramo', 'Length of each segment'), min: 100, max: 1000, step: 10, val: 400, unit: 'mm' },
  matDef('al')
], st => {
  const E = MATS[st.mat].E * 1e3, F = [st.PB + st.PC + st.PD, st.PC + st.PD, st.PD], d = [st.d1, st.d2, st.d3];
  const A = d.map(v => PI * v * v / 4), sg = F.map((f, i) => f * 1e3 / A[i]), dl = sg.map(s => s * st.Ls / E), tot = dl[0] + dl[1] + dl[2];
  let g = S.line(58, 30, 58, 130, 'ink', 4) + S.txt(60, 150, 'A', 'middle', 'mute');
  const nm = ['B', 'C', 'D'], Pj = [st.PB, st.PC, st.PD];
  for (let i = 0; i < 3; i++) {
    const x = 60 + 160 * i, hh = d[i] / 80 * 36;
    g += S.rect(x, 80 - hh, 160, 2 * hh, sgnC(F[i]), 'ink', 'soft') + S.txt(x + 160, 150, nm[i], 'middle', 'mute');
    if (Pj[i]) g += S.arrow(x + 160 - (Pj[i] > 0 ? 0 : -44), 22, x + 160 + (Pj[i] > 0 ? 44 : 0), 22, 'ink', 2.5) + S.txt(x + 160 + (Pj[i] > 0 ? 22 : 22), 14, fmt(Math.abs(Pj[i])) + ' kN', 'middle', 'ink', 11) + S.line(x + 160, 26, x + 160, 44, 'mute', 1, '2 2');
  }
  g += diagram(60, 165, 480, 120, [[0, F[0]], [1, F[0]], [1, F[1]], [2, F[1]], [2, F[2]], [3, F[2]]], 3, 'N', 'kN');
  const row = i => [`${'ABC'[i]}${'BCD'[i]}: N · σ · δ`, `${fmt(F[i], 3)} kN · ${fmt(sg[i], 3)} MPa · ${fmt(dl[i], 3)} mm`];
  return {
    svg: S.svg(600, 300, g, T(B('Barra escalonada y diagrama de axiles', 'Stepped bar and axial force diagram'))),
    out: [row(0), row(1), row(2), [T(B('Desplazamiento del extremo D', 'Displacement of end D')), U(tot, 'mm'), 1],
    [T(B('Tensión máxima', 'Maximum stress')), U(Math.max(...sg.map(Math.abs)), 'MPa')], ['E', U(E / 1e3, 'GPa')]],
    note: T(B('Rojo: tramo traccionado. Azul: tramo comprimido. El axil de cada tramo es la suma de las cargas situadas a su derecha.',
      'Red: segment in tension. Blue: segment in compression. The internal force in each segment is the sum of the loads to its right.'))
  };
});

/* 6 — Torsion */
LABS.c6 = host => mountLab(host, 'c6', [
  { id: 'T', label: B('Momento torsor T', 'Torque T'), min: 10, max: 5000, step: 10, val: 800, unit: 'N·m' },
  { id: 'D', label: B('Diámetro exterior D', 'Outer diameter D'), min: 10, max: 120, val: 50, unit: 'mm' },
  { id: 'di', label: B('Diámetro interior d', 'Inner diameter d'), min: 0, max: 110, val: 0, show: (v, st) => fmt(Math.min(v, st.D - 2)) + ' mm' },
  { id: 'L', label: B('Longitud L', 'Length L'), min: .2, max: 5, step: .1, val: 1.5, unit: 'm' },
  { id: 'rpm', label: B('Velocidad de giro', 'Rotational speed'), min: 0, max: 3000, step: 10, val: 1500, unit: 'rpm' },
  matDef()
], st => {
  const m = MATS[st.mat], di = Math.min(st.di, st.D - 2), J = PI * (st.D ** 4 - di ** 4) / 32, tm = st.T * 1e3 * st.D / 2 / J;
  const phi = st.T * 1e3 * st.L * 1e3 / (m.G * 1e3 * J), pw = st.T * 2 * PI * st.rpm / 60 / 1e3, ty = m.sy / Math.sqrt(3);
  const R = 30 + 70 * st.D / 120, ri = R * di / st.D, cx = 140, cy = 130;
  let g = S.circ(cx, cy, R, 'acc', 'ink', 'soft') + (ri > 0 ? S.circ(cx, cy, ri, 'surf', 'ink') : '') + S.line(cx, cy, cx + R, cy, 'mute', 1);
  for (let i = 0; i <= 4; i++) { const r = ri + (R - ri) * i / 4; if (r > 1) g += S.arrow(cx + r, cy, cx + r, cy - 60 * r / R, 'ten', 1.8); }
  g += S.line(cx + ri, cy - 60 * ri / R, cx + R, cy - 60, 'ten', 1.2) + S.txt(cx + R + 6, cy - 58, 'τmáx'.replace('máx', lang === 'es' ? 'máx' : 'max'), 'start', 'ten');
  const sk = clamp(deg(phi) * 5, -38, 38);
  g += S.rect(310, 90, 250, 80, 'acc', 'ink', 'soft') + S.line(310, 130, 560, 130, 'mute', 1.2, '5 4') + S.line(310, 130, 560, 130 - sk, 'ten', 2.5) + S.line(308, 70, 308, 190, 'ink', 4) +
    S.txt(435, 195, `φ = ${fmt(deg(phi), 3)}°`, 'middle') + S.txt(435, 60, `L = ${fmt(st.L)} m`, 'middle', 'mute') +
    S.txt(cx, 22, T(B('Tensión tangencial en la sección', 'Shear stress on the section')), 'middle', 'mute') + S.txt(435, 22, T(B('Giro de una generatriz', 'Twist of a surface line')), 'middle', 'mute');
  return {
    svg: S.svg(600, 250, g, T(B('Sección y giro del eje', 'Shaft section and twist'))),
    out: [
      [T(B('Momento polar J', 'Polar moment J')), U(J, 'mm⁴')], ['τmax = T·c / J', U(tm, 'MPa'), 1],
      [T(B('τ en el radio interior', 'τ at inner radius')), U(tm * di / st.D, 'MPa')], [T(B('Ángulo de torsión φ', 'Angle of twist φ')), `${fmt(phi, 3)} rad = ${fmt(deg(phi), 3)}°`, 1],
      [T(B('Potencia transmitida', 'Power transmitted')), U(pw, 'kW')], [T(B('CS frente a τy = σy/√3', 'FS against τy = σy/√3')), fmt(ty / tm, 3)], ['G', U(m.G, 'GPa')]
    ],
    note: T(B('La tensión crece linealmente con el radio. Por eso un eje hueco aprovecha mejor el material que uno macizo del mismo peso.',
      'Stress grows linearly with radius, which is why a hollow shaft uses material better than a solid shaft of the same weight.'))
  };
});

/* 7, 10, 11 — Beams */
const SUPS = {
  ss: { t: B('Biapoyada', 'Simply supported'), s: L => [{ x: 0 }, { x: L }] },
  oh: { t: B('Con voladizo (apoyo en 0,7L)', 'Overhanging (support at 0.7L)'), s: L => [{ x: 0 }, { x: .7 * L }] },
  cant: { t: B('Ménsula (empotrada en A)', 'Cantilever (fixed at A)'), s: L => [{ x: 0, fix: 1 }] },
  prop: { t: B('Empotrada-apoyada', 'Propped cantilever'), s: L => [{ x: 0, fix: 1 }, { x: L }] },
  ff: { t: B('Biempotrada', 'Fixed-fixed'), s: L => [{ x: 0, fix: 1 }, { x: L, fix: 1 }] },
  cont: { t: B('Continua de dos vanos', 'Two-span continuous'), s: L => [{ x: 0 }, { x: L / 2 }, { x: L }] }
};
function beamLab(host, key, kinds, defl, dflt) {
  const pos = id => (v, st) => fmt(v / 100 * st.L, 3) + ' m';
  mountLab(host, key, [
    { id: 'sup', label: B('Tipo de viga', 'Beam type'), val: kinds[0], opts: kinds.map(k => ({ v: k, t: SUPS[k].t })) },
    { id: 'L', label: B('Luz L', 'Length L'), min: 2, max: 12, step: .5, val: 6, unit: 'm' },
    { id: 'P', label: B('Carga puntual P (↓ +)', 'Point load P (↓ +)'), min: -100, max: 100, step: 5, val: dflt.P, unit: 'kN' },
    { id: 'xP', label: B('Posición de P', 'Position of P'), min: 0, max: 100, step: 2.5, val: dflt.xP, show: pos() },
    { id: 'w', label: B('Carga repartida w', 'Distributed load w'), min: 0, max: 50, val: dflt.w, unit: 'kN/m' },
    { id: 'a', label: B('Inicio de w', 'Start of w'), min: 0, max: 100, step: 2.5, val: 0, show: pos() },
    { id: 'b', label: B('Fin de w', 'End of w'), min: 0, max: 100, step: 2.5, val: 100, show: pos() },
    { id: 'M0', label: B('Momento M₀ (antihorario +)', 'Couple M₀ (counter-clockwise +)'), min: -100, max: 100, step: 5, val: 0, unit: 'kN·m' },
    { id: 'xM', label: B('Posición de M₀', 'Position of M₀'), min: 0, max: 100, step: 2.5, val: 50, show: pos() },
    ...(defl ? [{ id: 'EI', label: B('Rigidez EI', 'Stiffness EI'), min: 2000, max: 100000, step: 500, val: 17500, unit: 'kN·m²' }] : [])
  ], st => {
    const L = st.L, f = v => v / 100 * L, ld = { P: st.P, xP: f(st.xP), w: st.w, a: f(st.a), b: f(st.b), M0: st.M0, xM: f(st.xM) };
    const r = solveBeam(L, SUPS[st.sup].s(L), ld, st.EI || 17500);
    const x0 = 70, w = 520, X = x => x0 + x / L * w, a = Math.min(ld.a, ld.b), b = Math.max(ld.a, ld.b);
    let g = '';
    if (ld.w && b > a) {
      g += S.rect(X(a), 46, X(b) - X(a), 20, 'com', 'none', 'soft');
      const n = Math.max(1, Math.round((X(b) - X(a)) / 28)); for (let i = 0; i <= n; i++) g += S.arrow(X(a) + (X(b) - X(a)) * i / n, 46, X(a) + (X(b) - X(a)) * i / n, 66, 'com', 1.2);
      g += S.txt((X(a) + X(b)) / 2, 40, fmt(ld.w) + ' kN/m', 'middle', 'com', 11);
    }
    g += S.line(x0, 70, x0 + w, 70, 'ink', 6);
    r.reac.forEach(s => {
      const x = X(s.x);
      g += s.fix ? S.line(x, 48, x, 96, 'ink', 5) : S.poly([[x, 74], [x - 9, 92], [x + 9, 92]], 'surf', 'ink', '', 1.5, true) + S.line(x - 13, 95, x + 13, 95, 'ink', 1.5);
    });
    if (ld.P) g += (ld.P > 0 ? S.arrow(X(ld.xP), 12, X(ld.xP), 66, 'ten', 2.5) : S.arrow(X(ld.xP), 66, X(ld.xP), 12, 'ten', 2.5)) + S.txt(X(ld.xP) + (X(ld.xP) > x0 + w - 60 ? -6 : 6), 22, fmt(Math.abs(ld.P)) + ' kN', X(ld.xP) > x0 + w - 60 ? 'end' : 'start', 'ten', 11);
    if (ld.M0) g += S.txt(X(ld.xM), 80, ld.M0 > 0 ? '↺' : '↻', 'middle', 'acc', 30) + S.txt(X(ld.xM), 108, fmt(Math.abs(ld.M0)) + ' kN·m', 'middle', 'acc', 11);
    g += diagram(x0, 118, w, 120, r.Vp, L, 'V', 'kN', 'com') + diagram(x0, 248, w, 120, r.Mp, L, 'M', 'kN·m', 'ten');
    const vp = r.xs.map((x, i) => [x, r.v[i] * 1e3]);
    if (defl) g += diagram(x0, 378, w, 120, vp, L, 'v', 'mm', 'acc');
    const ext = (pts, s) => pts.reduce((m, p) => (s * p[1] > s * m[1] ? p : m), pts[0]);
    const Vm = r.Vp.reduce((m, p) => (Math.abs(p[1]) > Math.abs(m[1]) ? p : m)), Mx = ext(r.Mp, 1), Mn = ext(r.Mp, -1), dm = vp.reduce((m, p) => (Math.abs(p[1]) > Math.abs(m[1]) ? p : m));
    const out = [];
    r.reac.forEach((s, i) => {
      out.push([`R${'ABC'[i]} (x = ${fmt(s.x, 3)} m, ↑ +)`, U(s.R, 'kN', 3), 1]);
      if (s.fix) out.push([`M${'ABC'[i]} ${T(B('(antihorario +)', '(counter-clockwise +)'))}`, U(s.Mr, 'kN·m', 3), 1]);
    });
    out.push([T(B('|V| máximo', 'Maximum |V|')), U(Math.abs(Vm[1]), 'kN', 3)], [T(B('M máximo positivo', 'Largest positive M')), `${fmt(Math.max(0, Mx[1]), 3)} kN·m (x = ${fmt(Mx[0], 3)} m)`],
      [T(B('M máximo negativo', 'Largest negative M')), `${fmt(Math.min(0, Mn[1]), 3)} kN·m (x = ${fmt(Mn[0], 3)} m)`]);
    if (defl) out.push([T(B('Flecha máxima', 'Maximum deflection')), `${fmt(Math.abs(dm[1]), 3)} mm (x = ${fmt(dm[0], 3)} m)`, 1], ['L / δ', Math.abs(dm[1]) > 1e-9 ? fmt(L * 1e3 / Math.abs(dm[1]), 3) : '∞']);
    return {
      svg: S.svg(640, defl ? 510 : 380, g, T(B('Viga con diagramas', 'Beam with diagrams'))), out,
      note: T(defl ? B('M positivo tracciona la fibra inferior. EI = 17 500 kN·m² corresponde aproximadamente a un perfil IPE 300 de acero. La flecha se dibuja hacia abajo cuando es negativa.',
        'Positive M puts the bottom fibre in tension. EI = 17 500 kN·m² is roughly a steel IPE 300 section. Deflection plots downward when negative.')
        : B('M positivo tracciona la fibra inferior. El cortante salta en cada carga puntual y el momento salta en cada par aplicado; dM/dx = V.',
          'Positive M puts the bottom fibre in tension. Shear jumps at each point load and moment jumps at each applied couple; dM/dx = V.'))
    };
  });
}
LABS.c7 = h => beamLab(h, 'c7', ['ss', 'oh', 'cant'], false, { P: 40, xP: 35, w: 10 });
LABS.c10 = h => beamLab(h, 'c10', ['ss', 'cant', 'oh'], true, { P: 0, xP: 50, w: 12 });
LABS.c11 = h => beamLab(h, 'c11', ['prop', 'ff', 'cont'], true, { P: 0, xP: 50, w: 12 });

/* 8, 9 — Cross-sections: flexure and shear */
function sectionProps(st) {
  const h = st.h, b = st.b, tf = Math.min(st.tf, h / 2.2), R = h / 2;
  const tw = st.shape === 'tube' ? Math.min(st.tw, R * .9) : Math.min(st.tw, b);
  const wid = y => {
    switch (st.shape) {
      case 'rect': return b;
      case 'I': return (y < tf || y > h - tf) ? b : tw;
      case 'T': return y > h - tf ? b : tw;
      case 'circ': return 2 * Math.sqrt(Math.max(0, R * R - (y - R) ** 2));
      default: { const ri = R - tw, o = 2 * Math.sqrt(Math.max(0, R * R - (y - R) ** 2)); return Math.abs(y - R) < ri ? o - 2 * Math.sqrt(ri * ri - (y - R) ** 2) : o; }
    }
  };
  const n = 1200, dy = h / n, ys = [], bs = []; let A = 0, Sy = 0;
  for (let i = 0; i < n; i++) { const y = (i + .5) * dy, w = wid(y); ys.push(y); bs.push(w); A += w * dy; Sy += w * y * dy; }
  const yb = Sy / A; let I = 0; for (let i = 0; i < n; i++) I += bs[i] * (ys[i] - yb) ** 2 * dy + bs[i] * dy ** 3 / 12;
  const Q = new Array(n); let q = 0; for (let i = n - 1; i >= 0; i--) { q += bs[i] * (ys[i] - yb) * dy; Q[i] = q - bs[i] * (ys[i] - yb) * dy / 2; }
  return { h, wid, ys, bs, A, yb, I, Q, n, tw, R };
}
function sectionLab(host, key, mode) {
  mountLab(host, key, [
    { id: 'shape', label: B('Sección', 'Section'), val: mode === 'tau' ? 'I' : 'T', opts: [{ v: 'rect', t: B('Rectangular', 'Rectangle') }, { v: 'I', t: B('Doble T', 'I-section') }, { v: 'T', t: B('En T', 'T-section') }, { v: 'circ', t: B('Circular maciza', 'Solid circle') }, { v: 'tube', t: B('Tubo circular', 'Circular tube') }] },
    { id: 'h', label: B('Canto h (o diámetro)', 'Depth h (or diameter)'), min: 40, max: 600, step: 5, val: 300, unit: 'mm' },
    { id: 'b', label: B('Ancho b (ala)', 'Width b (flange)'), min: 20, max: 400, step: 5, val: 150, unit: 'mm' },
    { id: 'tf', label: B('Espesor del ala tf', 'Flange thickness tf'), min: 4, max: 60, val: 16, unit: 'mm' },
    { id: 'tw', label: B('Espesor del alma / pared tw', 'Web / wall thickness tw'), min: 3, max: 60, val: 10, unit: 'mm' },
    mode === 'tau' ? { id: 'V', label: B('Esfuerzo cortante V', 'Shear force V'), min: 0, max: 800, step: 5, val: 150, unit: 'kN' }
      : { id: 'M', label: B('Momento flector M', 'Bending moment M'), min: -300, max: 300, step: 5, val: 60, unit: 'kN·m' }
  ], st => {
    const p = sectionProps(st), bmax = Math.max(...p.bs), k = Math.min(250 / p.h, 230 / bmax), cx = 150, yT = 35 + (250 - p.h * k) / 2, Y = y => yT + (p.h - y) * k;
    const Lp = [], Rp = []; for (let i = 0; i <= 300; i++) { const y = p.h * i / 300, w = p.wid(clamp(y, 1e-6, p.h - 1e-6)); Rp.push([cx + w / 2 * k, Y(y)]); Lp.unshift([cx - w / 2 * k, Y(y)]); }
    let g = S.poly([...Rp, ...Lp], 'acc', 'ink', 'soft', 1.5, true);
    if (st.shape === 'tube') g = S.circ(cx, Y(p.R), p.R * k, 'acc', 'ink', 'soft') + S.circ(cx, Y(p.R), (p.R - p.tw) * k, 'surf', 'ink');
    g += S.line(cx - bmax / 2 * k - 16, Y(p.yb), 600, Y(p.yb), 'mute', 1, '6 4') + S.txt(cx - bmax / 2 * k - 18, Y(p.yb) - 5, T(B('F.N.', 'N.A.')), 'end', 'mute', 11);
    const out = [[T(B('Área A', 'Area A')), U(p.A, 'mm²')], [T(B('Centro de gravedad ȳ (desde abajo)', 'Centroid ȳ (from bottom)')), U(p.yb, 'mm')], [T(B('Momento de inercia I', 'Moment of inertia I')), U(p.I / 1e6, '·10⁶ mm⁴'), 1]];
    if (mode === 'tau') {
      const tau = p.ys.map((y, i) => p.bs[i] > 1e-6 ? st.V * 1e3 * p.Q[i] / (p.I * p.bs[i]) : 0), tm = Math.max(...tau, 1e-12), iNA = Math.min(p.n - 1, Math.floor(p.yb / p.h * p.n));
      g += S.poly([[390, Y(0)], ...p.ys.map((y, i) => [390 + tau[i] / tm * 170, Y(y)]), [390, Y(p.h)]], 'ten', 'ten', 'soft', 1.8, true) + S.line(390, Y(0), 390, Y(p.h), 'ink', 1.5) +
        S.txt(475, 310, 'τ = V·Q / (I·t)', 'middle', 'mute') + S.txt(566, Y(p.ys[tau.indexOf(Math.max(...tau))]) - 6, fmt(tm, 3) + ' MPa', 'end', 'ink', 11);
      out.push([T(B('Q en la fibra neutra', 'Q at the neutral axis')), U(p.Q[iNA] / 1e3, '·10³ mm³')], [T(B('τ en la fibra neutra', 'τ at the neutral axis')), U(tau[iNA], 'MPa')],
        [T(B('τ máxima', 'Maximum τ')), U(tm, 'MPa'), 1], [T(B('τ media V/A', 'Average τ = V/A')), U(st.V * 1e3 / p.A, 'MPa')], [T(B('τmax / τmedia', 'τmax / τavg')), st.V ? fmt(tm / (st.V * 1e3 / p.A), 3) : '—']);
    } else {
      const sg = y => -st.M * 1e6 * (y - p.yb) / p.I, sT = sg(p.h), sB = sg(0), sm = Math.max(Math.abs(sT), Math.abs(sB), 1e-12), X = s => 470 + s / sm * 95;
      g += S.poly([[470, Y(p.h)], [X(sT), Y(p.h)], [470, Y(p.yb)]], sgnC(sT), sgnC(sT), 'soft', 1.8, true) + S.poly([[470, Y(0)], [X(sB), Y(0)], [470, Y(p.yb)]], sgnC(sB), sgnC(sB), 'soft', 1.8, true) +
        S.line(470, Y(0), 470, Y(p.h), 'ink', 1.5) + S.txt(470, 312, 'σ = −M·y / I', 'middle', 'mute') +
        (st.M ? S.txt(X(sT), Y(p.h) - 5, fmt(sT, 3) + ' MPa', 'middle', sgnC(sT), 11) + S.txt(X(sB), Y(0) + 14, fmt(sB, 3) + ' MPa', 'middle', sgnC(sB), 11) : '');
      out.push([T(B('Módulo resistente superior', 'Section modulus, top')), U(p.I / (p.h - p.yb) / 1e3, '·10³ mm³')], [T(B('Módulo resistente inferior', 'Section modulus, bottom')), U(p.I / p.yb / 1e3, '·10³ mm³')],
        [T(B('σ fibra superior', 'σ top fibre')), `${fmt(sT, 3)} MPa (${tc(sT)})`, 1], [T(B('σ fibra inferior', 'σ bottom fibre')), `${fmt(sB, 3)} MPa (${tc(sB)})`, 1]);
    }
    return {
      svg: S.svg(600, 320, g, T(B('Sección y distribución de tensiones', 'Section and stress distribution'))), out,
      note: T(mode === 'tau' ? B('La tensión tangencial es nula en los bordes superior e inferior y salta donde cambia el ancho. En perfiles en doble T el alma resiste casi todo el cortante.',
        'Shear stress is zero at the top and bottom edges and jumps where the width changes. In I-sections the web carries almost all of the shear.')
        : B('Rojo: tracción. Azul: compresión. La fibra neutra pasa por el centro de gravedad; si la sección no es simétrica, las tensiones extremas son distintas.',
          'Red: tension. Blue: compression. The neutral axis passes through the centroid; in an unsymmetric section the two extreme stresses differ.'))
    };
  });
}
LABS.c8 = h => sectionLab(h, 'c8', 'sigma');
LABS.c9 = h => sectionLab(h, 'c9', 'tau');

/* 12 — Stress transformation */
LABS.c12 = host => mountLab(host, 'c12', [
  { id: 'sx', label: 'σx', min: -200, max: 200, step: 5, val: 80, unit: 'MPa' },
  { id: 'sy', label: 'σy', min: -200, max: 200, step: 5, val: -40, unit: 'MPa' },
  { id: 'txy', label: 'τxy', min: -200, max: 200, step: 5, val: 50, unit: 'MPa' },
  { id: 'th', label: B('Giro del elemento θ', 'Element rotation θ'), min: -90, max: 90, val: 25, unit: '°' }
], st => {
  const { sx, sy, txy } = st, th = rad(st.th), avg = (sx + sy) / 2, R = Math.hypot((sx - sy) / 2, txy);
  const c2 = Math.cos(2 * th), s2 = Math.sin(2 * th), sn = avg + (sx - sy) / 2 * c2 + txy * s2, stt = avg - (sx - sy) / 2 * c2 - txy * s2, tn = -(sx - sy) / 2 * s2 + txy * c2;
  const s1 = avg + R, s2p = avg - R, thp = deg(.5 * Math.atan2(2 * txy, sx - sy)), sm = Math.max(Math.abs(s1), Math.abs(s2p), 1);
  const cx = 150, cy = 165, a = 52, n = [Math.cos(th), -Math.sin(th)], t = [-Math.sin(th), -Math.cos(th)];
  const pt = (i, j) => [cx + n[0] * i + t[0] * j, cy + n[1] * i + t[1] * j];
  let g = S.line(cx - 130, cy, cx + 130, cy, 'line', 1, '4 4') + S.poly([pt(a, a), pt(-a, a), pt(-a, -a), pt(a, -a)], 'acc', 'ink', 'soft', 1.5, true);
  const face = (d, o, s, tau) => {            // d: outward normal, o: in-face direction
    const l = 14 + 34 * Math.abs(s) / sm, p0 = [cx + d[0] * (a + 4), cy + d[1] * (a + 4)], p1 = [cx + d[0] * (a + 4 + l), cy + d[1] * (a + 4 + l)];
    let q = Math.abs(s) > 1e-9 ? (s > 0 ? S.arrow(p0[0], p0[1], p1[0], p1[1], 'ten', 2.2) : S.arrow(p1[0], p1[1], p0[0], p0[1], 'com', 2.2)) : '';
    if (Math.abs(tau) > 1e-9) { const k = Math.sign(tau) * (12 + 22 * Math.abs(tau) / sm), m = [cx + d[0] * (a + 9), cy + d[1] * (a + 9)]; q += S.arrow(m[0] - o[0] * k, m[1] - o[1] * k, m[0] + o[0] * k, m[1] + o[1] * k, 'ink', 1.8); }
    return q;
  };
  g += face(n, t, sn, tn) + face([-n[0], -n[1]], [-t[0], -t[1]], sn, tn) + face(t, n, stt, tn) + face([-t[0], -t[1]], [-n[0], -n[1]], stt, tn);
  g += S.txt(cx + n[0] * 122, cy + n[1] * 122 + 4, 'n', 'middle', 'mute') + S.txt(cx, 22, T(B('Elemento girado θ', 'Element rotated by θ')), 'middle', 'mute') + S.txt(465, 22, T(B('Círculo de Mohr', "Mohr's circle")), 'middle', 'mute');
  g += mohrCircle(465, 170, 240, sx, sy, txy, th, 'MPa', 'τ');
  return {
    svg: S.svg(640, 330, g, T(B('Elemento de tensiones y círculo de Mohr', "Stress element and Mohr's circle"))),
    out: [['σn', U(sn, 'MPa')], ['σt', U(stt, 'MPa')], ['τnt', U(tn, 'MPa')], ['σ1', U(s1, 'MPa'), 1], ['σ2', U(s2p, 'MPa'), 1], ['θp', U(thp, '°', 3)],
    [T(B('τ máx en el plano', 'In-plane τ max')), U(R, 'MPa'), 1], [T(B('τ máx absoluta', 'Absolute τ max')), U(Math.max(Math.abs(s1), Math.abs(s2p), Math.abs(s1 - s2p)) / 2, 'MPa')], [T(B('σ media', 'Average σ')), U(avg, 'MPa')]],
    note: T(B('Un giro θ del elemento equivale a un giro 2θ en el círculo, en el mismo sentido porque τ se dibuja positivo hacia abajo. En los planos principales la tensión tangencial es nula.',
      'Rotating the element by θ moves the point 2θ around the circle, in the same sense because τ is plotted positive downward. On the principal planes the shear stress is zero.'))
  };
});

/* 13 — Strain transformation and rosettes */
LABS.c13 = host => mountLab(host, 'c13', [
  { id: 'ea', label: B('Galga a (0°)', 'Gauge a (0°)'), min: -1000, max: 1000, step: 10, val: 600, unit: 'µε' },
  { id: 'eb', label: B('Galga b (45°)', 'Gauge b (45°)'), min: -1000, max: 1000, step: 10, val: 250, unit: 'µε' },
  { id: 'ec', label: B('Galga c (90°)', 'Gauge c (90°)'), min: -1000, max: 1000, step: 10, val: -300, unit: 'µε' },
  matDef('al')
], st => {
  const m = MATS[st.mat], ex = st.ea, ey = st.ec, gxy = 2 * st.eb - st.ea - st.ec, avg = (ex + ey) / 2, R = Math.hypot((ex - ey) / 2, gxy / 2);
  const thp = .5 * Math.atan2(gxy, ex - ey), k = m.E * 1e3 / (1 - m.nu ** 2) * 1e-6;
  const sx = k * (ex + m.nu * ey), sy = k * (ey + m.nu * ex), txy = m.G * 1e3 * gxy * 1e-6, sa = (sx + sy) / 2, Rs = Math.hypot((sx - sy) / 2, txy);
  let g = S.txt(110, 22, T(B('Roseta rectangular', 'Rectangular rosette')), 'middle', 'mute') + S.txt(440, 22, T(B('Círculo de Mohr de deformaciones', "Mohr's circle for strain")), 'middle', 'mute');
  [[0, 'a', st.ea], [45, 'b', st.eb], [90, 'c', st.ec]].forEach(([an, nm, v]) => {
    const c = Math.cos(rad(an)), s = -Math.sin(rad(an));
    g += `<rect x="-8" y="-45" width="16" height="90" rx="3" transform="translate(${(70 + c * 70).toFixed(1)} ${(230 + s * 70).toFixed(1)}) rotate(${90 - an})" class="f-${sgnC(v)} s-ink soft" stroke-width="1.2"/>` +
      S.txt(70 + c * 135, 230 + s * 135 + 4, nm, 'middle');
  });
  g += S.line(70, 230, 70 + 150 * Math.cos(thp), 230 - 150 * Math.sin(thp), 'ten', 1.5, '6 3') + S.txt(72 + 158 * Math.cos(thp), 232 - 158 * Math.sin(thp), 'ε1', 'start', 'ten', 11);
  g += mohrCircle(440, 165, 230, ex, ey, gxy / 2, thp, 'µε', 'γ/2');
  return {
    svg: S.svg(640, 320, g, T(B('Roseta y círculo de deformaciones', 'Rosette and strain circle'))),
    out: [['εx', U(ex, 'µε')], ['εy', U(ey, 'µε')], ['γxy = 2εb − εa − εc', U(gxy, 'µrad'), 1], ['ε1', U(avg + R, 'µε'), 1], ['ε2', U(avg - R, 'µε'), 1], ['θp', U(deg(thp), '°', 3)],
    [T(B('γ máx en el plano', 'In-plane γ max')), U(2 * R, 'µrad')], [T(B('εz (tensión plana)', 'εz (plane stress)')), U(-m.nu / (1 - m.nu) * (ex + ey), 'µε')],
    ['σx · σy · τxy', `${fmt(sx, 3)} · ${fmt(sy, 3)} · ${fmt(txy, 3)} MPa`], ['σ1 · σ2', `${fmt(sa + Rs, 3)} · ${fmt(sa - Rs, 3)} MPa`, 1]],
    note: T(B('Las tensiones se obtienen con la ley de Hooke generalizada para tensión plana, que es el estado de una superficie libre donde se pega la roseta.',
      "Stresses follow from generalised Hooke's law for plane stress, the state on a free surface where a rosette is bonded."))
  };
});

/* 14 — Pressure vessels */
LABS.c14 = host => mountLab(host, 'c14', [
  { id: 'type', label: B('Depósito', 'Vessel'), val: 'cyl', opts: [{ v: 'cyl', t: B('Cilíndrico', 'Cylindrical') }, { v: 'sph', t: B('Esférico', 'Spherical') }] },
  { id: 'p', label: B('Presión interior p', 'Internal pressure p'), min: .1, max: 20, step: .1, val: 2, unit: 'MPa' },
  { id: 'd', label: B('Diámetro interior', 'Inner diameter'), min: 200, max: 4000, step: 50, val: 1200, unit: 'mm' },
  { id: 't', label: B('Espesor de pared t', 'Wall thickness t'), min: 2, max: 60, val: 10, unit: 'mm' },
  matDef('s355')
], st => {
  const r = st.d / 2, cyl = st.type === 'cyl', sl = st.p * r / (2 * st.t), sh = cyl ? 2 * sl : sl, vm = Math.sqrt(sh * sh - sh * sl + sl * sl), sy = MATS[st.mat].sy;
  let g = cyl ? `<rect x="70" y="50" width="460" height="140" rx="70" class="f-acc s-ink soft" stroke-width="${clamp(st.t / 4, 1.5, 8)}"/>` : S.circ(300, 120, 85, 'acc', 'ink', 'soft', clamp(st.t / 4, 1.5, 8));
  g += S.rect(282, 102, 36, 36, 'surf', 'ink') + S.arrow(318, 120, 318 + 20 + 30 * sl / sh, 120, 'ten', 2.2) + S.arrow(282, 120, 282 - 20 - 30 * sl / sh, 120, 'ten', 2.2) +
    S.arrow(300, 102, 300, 52, 'ten', 2.2) + S.arrow(300, 138, 300, 188, 'ten', 2.2) +
    S.txt(386, 112, cyl ? 'σlong' : 'σ', 'start', 'ten') + S.txt(308, 62, cyl ? 'σcirc'.replace('circ', lang === 'es' ? 'circ' : 'hoop') : 'σ', 'start', 'ten') +
    S.txt(300, 225, `r / t = ${fmt(r / st.t, 3)}`, 'middle', r / st.t >= 10 ? 'mute' : 'ten');
  return {
    svg: S.svg(600, 240, g, T(B('Depósito a presión con elemento de pared', 'Pressure vessel with wall element'))),
    out: [[T(cyl ? B('σ circunferencial = p·r / t', 'Hoop stress = p·r / t') : B('σ = p·r / 2t', 'σ = p·r / 2t')), U(sh, 'MPa'), 1], [T(B('σ longitudinal = p·r / 2t', 'Longitudinal stress = p·r / 2t')), U(sl, 'MPa')],
    [T(B('τ máx en el plano de la pared', 'τ max in the wall plane')), U((sh - sl) / 2, 'MPa')], [T(B('τ máx absoluta, cara exterior', 'Absolute τ max, outer face')), U(sh / 2, 'MPa')],
    [T(B('τ máx absoluta, cara interior', 'Absolute τ max, inner face')), U((sh + st.p) / 2, 'MPa')], ['σ von Mises', U(vm, 'MPa')], [T(B('CS frente a fluencia', 'FS against yielding')), fmt(sy / vm, 3), 1]],
    note: T(r / st.t >= 10 ? B('Pared delgada (r/t ≥ 10): la tensión se puede suponer uniforme en el espesor.', 'Thin wall (r/t ≥ 10): stress can be taken as uniform through the thickness.')
      : B('Atención: r/t < 10. La hipótesis de pared delgada deja de ser válida y estas fórmulas subestiman la tensión en la cara interior.', 'Warning: r/t < 10. The thin-wall assumption no longer holds and these formulas underestimate the stress at the inner face.'))
  };
});

/* 15 — Combined loads and failure theories */
LABS.c15 = host => mountLab(host, 'c15', [
  { id: 'd', label: B('Diámetro del eje', 'Shaft diameter'), min: 10, max: 150, val: 50, unit: 'mm' },
  { id: 'P', label: B('Axil P (tracción +)', 'Axial force P (tension +)'), min: -300, max: 300, step: 5, val: 50, unit: 'kN' },
  { id: 'M', label: B('Momento flector M', 'Bending moment M'), min: 0, max: 20, step: .1, val: 1.5, unit: 'kN·m' },
  { id: 'Tq', label: B('Momento torsor T', 'Torque T'), min: 0, max: 20, step: .1, val: 2, unit: 'kN·m' },
  matDef()
], st => {
  const sy = MATS[st.mat].sy, c = st.d / 2, A = PI * c * c, I = PI * c ** 4 / 4, s = st.P * 1e3 / A + st.M * 1e6 * c / I, tau = st.Tq * 1e6 * c / (2 * I);
  const R = Math.hypot(s / 2, tau), s1 = s / 2 + R, s2 = s / 2 - R, vm = Math.sqrt(s * s + 3 * tau * tau), tr = Math.max(Math.abs(s1), Math.abs(s2), Math.abs(s1 - s2));
  const cx = 300, cy = 165, k = 105 / sy, X = v => cx + v * k, Y = v => cy - v * k, el = [];
  for (let i = 0; i <= 90; i++) { const a = 2 * PI * i / 90, u = Math.SQRT2 * sy * Math.cos(a), v = Math.sqrt(2 / 3) * sy * Math.sin(a); el.push([X((u - v) / Math.SQRT2), Y((u + v) / Math.SQRT2)]); }
  const hex = [[sy, 0], [sy, sy], [0, sy], [-sy, 0], [-sy, -sy], [0, -sy]].map(p => [X(p[0]), Y(p[1])]);
  const px = clamp(s1, -1.45 * sy, 1.45 * sy), py = clamp(s2, -1.45 * sy, 1.45 * sy), ok = vm <= sy;
  const g = S.line(cx - 160, cy, cx + 160, cy, 'mute', 1) + S.line(cx, cy - 160, cx, cy + 160, 'mute', 1) + S.txt(cx + 160, cy - 6, 'σ1', 'end', 'mute') + S.txt(cx + 6, cy - 150, 'σ2', 'start', 'mute') +
    S.poly(el, 'acc', 'acc', 'soft', 2, true) + S.poly(hex, 'none', 'com', '', 2, true) + S.line(cx, cy, X(px), Y(py), ok ? 'ink' : 'ten', 1.2, '4 3') + S.circ(X(px), Y(py), 5, 'ten', 'none') +
    S.txt(X(sy) + 4, cy + 14, 'σy', 'start', 'mute', 11) + S.line(40, 40, 64, 40, 'acc', 2) + S.txt(70, 44, 'von Mises', 'start') + S.line(40, 60, 64, 60, 'com', 2) + S.txt(70, 64, 'Tresca', 'start') +
    S.circ(52, 80, 4.5, 'ten', 'none') + S.txt(70, 84, T(B('estado (σ1, σ2)', 'state (σ1, σ2)')), 'start');
  return {
    svg: S.svg(600, 330, g, T(B('Envolventes de fluencia', 'Yield envelopes'))),
    out: [[T(B('σ = P/A + M·c/I', 'σ = P/A + M·c/I')), U(s, 'MPa')], ['τ = T·c / J', U(tau, 'MPa')], ['σ1', U(s1, 'MPa')], ['σ2', U(s2, 'MPa')],
    ['σ von Mises', U(vm, 'MPa'), 1], [T(B('CS von Mises', 'FS von Mises')), fmt(sy / vm, 3), 1], [T(B('σ equivalente Tresca', 'Tresca equivalent σ')), U(tr, 'MPa')], [T(B('CS Tresca', 'FS Tresca')), fmt(sy / tr, 3)]],
    note: T(B('Punto crítico: fibra más traccionada de la superficie del eje, donde coinciden la tensión de flexión y la tangencial de torsión máximas. Tresca es siempre igual o más conservadora que von Mises.',
      'Critical point: the most tensioned surface fibre of the shaft, where bending and torsional shear stresses are both greatest. Tresca is always equal to or more conservative than von Mises.'))
  };
});

/* 16 — Columns */
LABS.c16 = host => mountLab(host, 'c16', [
  { id: 'end', label: B('Condiciones de apoyo', 'End conditions'), val: 'pp', opts: [{ v: 'pp', t: B('Articulada-articulada (K = 1)', 'Pinned-pinned (K = 1)') }, { v: 'fp', t: B('Empotrada-articulada (K = 0,7)', 'Fixed-pinned (K = 0.7)') }, { v: 'ff', t: B('Biempotrada (K = 0,5)', 'Fixed-fixed (K = 0.5)') }, { v: 'fr', t: B('Empotrada-libre (K = 2)', 'Fixed-free (K = 2)') }] },
  { id: 'L', label: B('Longitud L', 'Length L'), min: .5, max: 10, step: .1, val: 3, unit: 'm' },
  { id: 'b', label: B('Lado b', 'Side b'), min: 10, max: 300, step: 5, val: 60, unit: 'mm' },
  { id: 'h', label: B('Lado h', 'Side h'), min: 10, max: 300, step: 5, val: 100, unit: 'mm' },
  matDef()
], st => {
  const m = MATS[st.mat], E = m.E * 1e3, K = { pp: 1, fp: .7, ff: .5, fr: 2 }[st.end], lo = Math.min(st.b, st.h), hi = Math.max(st.b, st.h);
  const A = lo * hi, I = hi * lo ** 3 / 12, r = Math.sqrt(I / A), lam = K * st.L * 1e3 / r, scr = PI * PI * E / lam ** 2, Pcr = scr * A / 1e3, Py = m.sy * A / 1e3, ll = PI * Math.sqrt(E / m.sy);
  const shape = { pp: z => Math.sin(PI * z), fr: z => 1 - Math.cos(PI * z / 2), ff: z => (1 - Math.cos(2 * PI * z)) / 2, fp: z => (Math.sin(4.4934 * z) - 4.4934 * Math.cos(4.4934 * z) + 4.4934 * (1 - z)) / 6.28 }[st.end];
  const col = []; for (let i = 0; i <= 60; i++) { const z = i / 60; col.push([90 + 34 * shape(z), 270 - 230 * z]); }
  const top = col[60];
  let g = S.line(90, 270, 90, 40, 'line', 1.2, '5 4') + S.poly(col, 'none', 'acc', '', 4) + S.line(60, 272, 120, 272, 'ink', st.end === 'pp' ? 1.5 : 5) +
    (st.end === 'pp' || st.end === 'fp' ? S.circ(top[0], top[1], 4, 'surf', 'ink') : st.end === 'ff' ? S.line(60, 38, 120, 38, 'ink', 5) : '') + (st.end === 'pp' ? S.circ(90, 270, 4, 'surf', 'ink') : '') +
    S.arrow(top[0], 6, top[0], 34, 'ten', 2.5) + S.txt(top[0] + 8, 16, 'P', 'start', 'ten');
  const x0 = 240, y0 = 262, w = 370, h = 215, X = v => x0 + v / 250 * w, Y = v => y0 - v / (m.sy * 1.2) * h, eu = [], cap = [];
  for (let l = 20; l <= 250; l += 2) { const s = PI * PI * E / l ** 2; if (s <= m.sy * 1.2) eu.push([X(l), Y(s)]); cap.push([X(l), Y(Math.min(s, m.sy))]); }
  g += S.line(x0, y0, x0 + w, y0, 'mute', 1) + S.line(x0, y0, x0, y0 - h - 8, 'mute', 1) + S.poly(eu, 'none', 'mute', '', 1.2) + S.poly([[x0, Y(m.sy)], ...cap], 'none', 'acc', '', 2.5) +
    S.line(X(ll), y0, X(ll), Y(m.sy), 'line', 1, '4 4') + S.txt(X(ll), y0 + 14, fmt(ll, 3), 'middle', 'mute', 11) + S.txt(x0 - 5, Y(m.sy) + 4, 'σy', 'end', 'mute', 11) +
    S.txt(x0 + w, y0 + 28, T(B('esbeltez K·L / r → 250', 'slenderness K·L / r → 250')), 'end', 'mute', 11) + S.txt(x0, y0 - h - 14, 'σcr (MPa)', 'start', 'mute', 11) +
    (lam <= 250 ? S.circ(X(lam), Y(Math.min(scr, m.sy)), 5, 'ten', 'none') + S.line(X(lam), y0, X(lam), Y(Math.min(scr, m.sy)), 'ten', 1, '3 3') : S.txt(x0 + w, y0 - 12, 'K·L/r > 250', 'end', 'ten', 11));
  return {
    svg: S.svg(640, 300, g, T(B('Deformada de pandeo y curva de tensión crítica', 'Buckled shape and critical stress curve'))),
    out: [[T(B('I mínima', 'Minimum I')), U(I, 'mm⁴')], [T(B('Radio de giro r', 'Radius of gyration r')), U(r, 'mm')], [T(B('Longitud de pandeo K·L', 'Effective length K·L')), U(K * st.L, 'm')],
    [T(B('Esbeltez K·L / r', 'Slenderness K·L / r')), fmt(lam, 3), 1], [T(B('Carga crítica de Euler', 'Euler critical load')), U(Pcr, 'kN'), 1], ['σcr', U(scr, 'MPa')],
    [T(B('Carga de plastificación σy·A', 'Squash load σy·A')), U(Py, 'kN')], [T(B('Gobierna', 'Governing')), T(scr < m.sy ? B('pandeo elástico', 'elastic buckling') : B('plastificación', 'yielding'))]],
    note: T(B('El pilar pandea respecto al eje de menor inercia. La fórmula de Euler solo es válida mientras σcr no supere el límite elástico; los pilares intermedios reales fallan por debajo de ambas curvas.',
      'The column buckles about its weaker axis. Euler’s formula holds only while σcr stays below the yield strength; real intermediate columns fail below both curves.'))
  };
});
