/* MecMovies Lab — navigation, views and practice */
'use strict';
const UI = {
  home: B('Inicio', 'Home'), gloss: B('Glosario ES ↔ EN', 'Glossary ES ↔ EN'), chapter: B('Capítulo', 'Chapter'),
  ideas: B('Ideas clave', 'Key ideas'), forms: B('Fórmulas', 'Formulas'), lab: B('Laboratorio interactivo', 'Interactive lab'), prac: B('Practica', 'Practice'),
  check: B('Comprobar', 'Check'), next: B('Otro ejercicio', 'New problem'), show: B('Ver solución', 'Show solution'), ans: B('Tu respuesta', 'Your answer'),
  ok: B('Correcto.', 'Correct.'), bad: B('No coincide. Revisa las unidades y vuelve a intentarlo.', 'Not quite. Check your units and try again.'), nan: B('Escribe un número.', 'Enter a number.'),
  solved: B('resueltos', 'solved'), tol: B('Se acepta un error del 1 %.', 'Answers within 1 % are accepted.')
};
const solved = store.get('solved', {});
const quizState = {};
const $ = (s, r = document) => r.querySelector(s);

function renderNav(cur) {
  $('#nav').innerHTML = `<a href="#home"${cur === 'home' ? ' aria-current="page"' : ''}><span class="n">⌂</span>${T(UI.home)}</a><hr>` +
    CHAPTERS.map((c, i) => `<a href="#c${i + 1}"${cur === 'c' + (i + 1) ? ' aria-current="page"' : ''}><span class="n">${i + 1}</span>${T(c.t)}${solved['c' + (i + 1)] ? `<span class="d" title="${solved['c' + (i + 1)]} ${T(UI.solved)}">✓</span>` : ''}</a>`).join('') +
    `<hr><a href="#glossary"${cur === 'glossary' ? ' aria-current="page"' : ''}><span class="n">Aa</span>${T(UI.gloss)}</a>`;
  const tot = Object.values(solved).reduce((a, b) => a + b, 0);
  $('#score').textContent = tot ? `${tot} ${T(UI.solved)}` : '';
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  document.documentElement.lang = lang;
  const a = $('#nav [aria-current]'); if (a && a.scrollIntoView && window.innerWidth <= 900) a.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function heroFig() {
  // A loaded beam with its moment diagram, computed with the same solver the labs use
  const L = 6, r = solveBeam(L, [{ x: 0 }, { x: L }], { P: 40, xP: 2, w: 8, a: 0, b: 6, M0: 0, xM: 3 }, 17500), x0 = 40, w = 520, X = x => x0 + x / L * w;
  let g = S.rect(x0, 34, w, 16, 'com', 'none', 'soft');
  for (let i = 0; i <= 18; i++) g += S.arrow(x0 + w * i / 18, 34, x0 + w * i / 18, 50, 'com', 1.2);
  g += S.line(x0, 54, x0 + w, 54, 'ink', 6) + S.arrow(X(2), 4, X(2), 50, 'ten', 2.5) + S.txt(X(2) + 6, 14, '40 kN', 'start', 'ten', 11) + S.txt(x0 + w, 28, '8 kN/m', 'end', 'com', 11) +
    S.poly([[x0, 58], [x0 - 9, 76], [x0 + 9, 76]], 'surf', 'ink', '', 1.5, true) + S.poly([[x0 + w, 58], [x0 + w - 9, 76], [x0 + w + 9, 76]], 'surf', 'ink', '', 1.5, true) + S.line(x0 + w - 13, 79, x0 + w + 13, 79, 'ink', 1.5) +
    diagram(x0, 92, w, 110, r.Vp, L, 'V', 'kN', 'com') + diagram(x0, 206, w, 110, r.Mp, L, 'M', 'kN·m', 'ten');
  return S.svg(600, 322, g, T(B('Viga biapoyada con sus diagramas de cortantes y flectores', 'Simply supported beam with its shear and moment diagrams')));
}

function viewHome() {
  return `<section class="hero"><div class="head"><span class="eyebrow">${T(B('Resistencia de materiales · herramienta interactiva', 'Mechanics of materials · interactive tool'))}</span>
    <h1>${T(B('Mueve las cargas y mira cómo responde la estructura', 'Move the loads and watch the structure respond'))}</h1>
    <p class="lead">${T(B('Dieciséis capítulos con teoría resumida, fórmulas, un laboratorio que calcula y dibuja en tiempo real, y ejercicios con datos nuevos cada vez. Todo en castellano y en inglés.',
    'Sixteen chapters with condensed theory, formulas, a lab that computes and draws in real time, and practice problems with fresh data every time. All in Spanish and English.'))}</p></div>
    <div class="hero-fig">${heroFig()}</div></section>
  <section class="sec"><h2>${T(B('Capítulos', 'Chapters'))}</h2><div class="grid">${CHAPTERS.map((c, i) => `<a href="#c${i + 1}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${T(c.t)}</span><span class="s">${T(c.s)}</span></a>`).join('')}</div></section>
  <section class="cols">
    <div class="sec"><h3>${T(B('Origen', 'Background'))}</h3><p>${T(B('La organización en capítulos sigue la de MecMovies, la colección de animaciones de resistencia de materiales creada por Timothy A. Philpot (Missouri S&T), publicada originalmente en Flash. Los textos, cálculos y gráficos de esta herramienta son nuevos y están escritos en HTML y JavaScript, sin complementos.',
    'The chapter layout follows MecMovies, the collection of mechanics of materials animations created by Timothy A. Philpot (Missouri S&T), originally published in Flash. The text, calculations and graphics in this tool are new and written in HTML and JavaScript, with no plug-ins.'))}</p></div>
    <div class="sec"><h3>${T(B('Unidades y signos', 'Units and signs'))}</h3><p>${T(B('Sistema Internacional: fuerzas en kN, longitudes en mm o m, tensiones en MPa (N/mm²). Tracción positiva. En vigas, el momento positivo tracciona la fibra inferior y las cargas son positivas hacia abajo.',
      'SI units: forces in kN, lengths in mm or m, stresses in MPa (N/mm²). Tension is positive. In beams, positive moment puts the bottom fibre in tension and loads are positive downward.'))}</p></div>
    <div class="sec"><h3>${T(B('Cómo usarla', 'How to use it'))}</h3><p>${T(B('Elige un capítulo, mueve los controles del laboratorio y observa qué cambia en el dibujo y en los resultados. Después resuelve el ejercicio: el progreso se guarda en este navegador.',
        'Pick a chapter, move the lab controls and see what changes in the drawing and the results. Then solve the practice problem: progress is saved in this browser.'))}</p></div>
  </section>`;
}

function viewChapter(i) {
  const c = CHAPTERS[i], id = 'c' + (i + 1), prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
  return `<header class="head"><span class="eyebrow">${T(UI.chapter)} ${i + 1} · ${T(c.s)}</span><h1>${T(c.t)}</h1><p class="lead">${T(c.lead)}</p></header>
  <section class="theory"><div class="sec"><h2>${T(UI.ideas)}</h2><ul class="ideas">${c.ideas.map(x => `<li>${T(x)}</li>`).join('')}</ul></div>
    <div class="sec"><h2>${T(UI.forms)}</h2><div class="forms">${c.f.map(f => `<div><span class="f">${lang === 'en' ? f[0].replace(/(\d),(\d)/g, '$1.$2').replace('CS', 'FS').replace('fallo', 'fail').replace('real', 'actual').replace('adm', 'allow').replace('med', 'avg').replace('circ', 'hoop') : f[0]}</span><span class="d">${T(f[1])}</span></div>`).join('')}</div></div></section>
  <section class="sec"><h2>${T(UI.lab)}</h2><div id="lab-host"></div></section>
  <section class="sec"><h2>${T(UI.prac)}</h2><div class="quiz" id="quiz" data-id="${id}"></div></section>
  <nav class="pager"><span>${prev ? `<a href="#c${i}">← ${i}. ${T(prev.t)}</a>` : ''}</span><span>${next ? `<a href="#c${i + 2}">${i + 2}. ${T(next.t)} →</a>` : `<a href="#glossary">${T(UI.gloss)} →</a>`}</span></nav>`;
}

function renderQuiz(i) {
  const c = CHAPTERS[i], id = 'c' + (i + 1), box = $('#quiz'), q = quizState[id] || (quizState[id] = { p: c.quiz.gen(), fb: '', cls: '', show: false, val: '' });
  box.innerHTML = `<p class="q">${T(c.quiz.q(q.p))}</p>
    <form class="row" id="quiz-form"><label for="quiz-in" class="note">${T(UI.ans)}</label><input id="quiz-in" inputmode="decimal" autocomplete="off" value="${q.val}"><span>${c.quiz.u}</span>
    <button class="btn" type="submit">${T(UI.check)}</button><button class="btn ghost" type="button" id="quiz-show">${T(UI.show)}</button><button class="btn ghost" type="button" id="quiz-next">${T(UI.next)}</button></form>
    <p class="fb ${q.cls}" role="status">${T(q.fb) || T(UI.tol)}</p>${q.show ? `<div class="sol">${c.quiz.sol(q.p)} = ${fmt(c.quiz.a(q.p), 4)} ${c.quiz.u}</div>` : ''}`;
  $('#quiz-form').addEventListener('submit', e => {
    e.preventDefault();
    q.val = $('#quiz-in').value; const v = parseFloat(q.val.replace(/\s/g, '').replace(',', '.')), a = c.quiz.a(q.p);
    if (isNaN(v)) { q.fb = UI.nan; q.cls = 'bad'; }
    else if (Math.abs(v - a) <= Math.max(Math.abs(a) * .01, 1e-6)) {
      if (!q.done && !q.show) { solved[id] = (solved[id] || 0) + 1; store.set('solved', solved); }
      q.done = true; q.fb = UI.ok; q.cls = 'ok'; renderNav(id);
    } else { q.fb = UI.bad; q.cls = 'bad'; }
    renderQuiz(i);
  });
  $('#quiz-show').addEventListener('click', () => { q.val = $('#quiz-in').value; q.show = true; renderQuiz(i); });
  $('#quiz-next').addEventListener('click', () => { delete quizState[id]; renderQuiz(i); $('#quiz-in').focus(); });
}

function viewGlossary() {
  return `<header class="head"><span class="eyebrow">${T(B('Vocabulario técnico', 'Technical vocabulary'))}</span><h1>${T(UI.gloss)}</h1>
    <p class="lead">${T(B('Los términos de la asignatura en los dos idiomas, con el capítulo donde se trabajan.', 'The terms of the course in both languages, with the chapter where each is used.'))}</p></header>
    <input class="search" id="gloss-q" type="search" placeholder="${T(B('Buscar término…', 'Search a term…'))}" aria-label="${T(B('Buscar término', 'Search a term'))}">
    <div class="tbl"><table><thead><tr><th>Castellano</th><th>English</th><th>${T(UI.chapter)}</th></tr></thead><tbody id="gloss-b"></tbody></table></div>`;
}
function fillGlossary(q = '') {
  const k = q.trim().toLowerCase(), rows = GLOSSARY.filter(g => !k || g[0].toLowerCase().includes(k) || g[1].toLowerCase().includes(k)).sort((a, b) => a[lang === 'es' ? 0 : 1].localeCompare(b[lang === 'es' ? 0 : 1], lang));
  $('#gloss-b').innerHTML = rows.map(g => `<tr><td>${g[0]}</td><td>${g[1]}</td><td><a href="#c${g[2]}">${g[2]} · ${T(CHAPTERS[g[2] - 1].t)}</a></td></tr>`).join('') || `<tr><td colspan="3">${T(B('Sin resultados.', 'No matches.'))}</td></tr>`;
}

function route(scroll) {
  const h = (location.hash || '#home').slice(1), m = /^c(\d+)$/.exec(h), i = m ? +m[1] - 1 : -1, main = $('#main');
  if (i >= 0 && i < CHAPTERS.length) {
    main.innerHTML = viewChapter(i); LABS['c' + (i + 1)]($('#lab-host')); renderQuiz(i); renderNav('c' + (i + 1));
    document.title = `${i + 1}. ${T(CHAPTERS[i].t)} · MecMovies Lab`;
  } else if (h === 'glossary') {
    main.innerHTML = viewGlossary(); fillGlossary(); $('#gloss-q').addEventListener('input', e => fillGlossary(e.target.value)); renderNav('glossary'); document.title = `${T(UI.gloss)} · MecMovies Lab`;
  } else { main.innerHTML = viewHome(); renderNav('home'); document.title = 'MecMovies Lab'; }
  if (scroll) window.scrollTo(0, 0);
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; store.set('lang', lang); route(false); }));
window.addEventListener('hashchange', () => route(true));
route(false);
