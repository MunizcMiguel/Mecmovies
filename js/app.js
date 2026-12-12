import { REGIONS, BY_ID, THEMES, THEME, CUSTOM_KEYS } from './regions.js';
import { flagSVG } from './flags.js';
import { createMap } from './map.js';
import * as stats from './stats.js';

const app = document.getElementById('app');

// ---------- utilidades ----------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pct = (ok, n) => (n ? Math.round((100 * ok) / n) : null);
const fmtPct = (p) => (p == null ? '—' : `${p} %`);
const fmtTime = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const fmtDate = (t) => new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }).format(t).replace(', ', '<br>');
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const go = (hash, replace = false) => {
  if (replace) location.replace(hash);
  else location.hash = hash;
};

const TIME_LIMIT = 60_000;

const MODES = {
  nombres: { title: 'Nombres', icon: '🗺️', desc: 'Contrarreloj de 60 segundos. Toca la comunidad que se pide en el mapa vacío.' },
  banderas: { title: 'Banderas', icon: '🚩', desc: 'Aparece una bandera regional: encuentra su comunidad.' },
  costumbres: { title: 'Costumbres', icon: '🎭', desc: 'Platos típicos, fiestas populares, personajes históricos y construcciones u obras de arte.' },
};

const CATS = {
  mix: { label: 'Todo mezclado', icon: '🎲' },
  ...Object.fromEntries(CUSTOM_KEYS.map((k) => [k, { label: THEME[k].label, icon: THEME[k].icon }])),
};

const modeLabel = (mode, cat) => {
  const m = MODES[mode];
  if (!m) return esc(mode);
  return mode === 'costumbres' && CATS[cat] ? `${m.title} · ${CATS[cat].label}` : m.title;
};

// ---------- enrutado ----------

let cleanup = () => {};
let lastResult = null;

function route() {
  cleanup();
  cleanup = () => {};
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  const [name, ...args] = location.hash.replace(/^#\/?/, '').split('/');
  if (name === 'jugar') startGame(args[0], args[1]);
  else if (name === 'resultado' && lastResult) renderResult(lastResult);
  else if (name === 'estadisticas') renderStats();
  else renderHome();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ---------- inicio ----------

let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  document.querySelector('[data-action="install"]')?.removeAttribute('hidden');
});

const isStandalone = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const canFullscreen = () => document.fullscreenEnabled && !matchMedia('(display-mode: fullscreen)').matches;

function renderHome() {
  const best = stats.bestNombres();
  const played = stats.getStats().games;
  const lastBy = (mode) => played.find((g) => g.mode === mode);
  const meta = {
    nombres: best ? `Récord: ${best.ok}/17 en ${fmtTime(best.ms)}` : 'Sin récord todavía',
    banderas: lastBy('banderas') ? `Última: ${lastBy('banderas').ok}/17` : 'Sin partidas todavía',
    costumbres: lastBy('costumbres') ? `Última: ${lastBy('costumbres').ok}/17` : 'Sin partidas todavía',
  };

  app.innerHTML = `
    <main class="screen home">
      <header class="home-top">
        <div class="brand">
          <img src="icons/icon.svg" alt="" width="40" height="40">
          <h1>Mapa España</h1>
        </div>
        <div class="top-actions">
          <button class="btn ghost small" data-action="install" ${installPrompt ? '' : 'hidden'}>Instalar</button>
          <button class="btn ghost small" data-action="fullscreen" ${canFullscreen() ? '' : 'hidden'}>⛶ ${document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>
        </div>
      </header>
      <div class="home-body">
        <section class="home-modes">
          <p class="lead">Aprende las 17 comunidades autónomas. Elige un modo y juega.</p>
          <div class="mode-list">
            ${Object.entries(MODES)
              .map(
                ([key, m], i) => `
              <button class="mode-card" data-mode="${key}">
                <span class="mode-num">${i + 1}</span>
                <span class="mode-icon" aria-hidden="true">${m.icon}</span>
                <span class="mode-text">
                  <strong>${m.title}</strong>
                  <span>${m.desc}</span>
                  <small>${esc(meta[key])}</small>
                </span>
              </button>`,
              )
              .join('')}
          </div>
          <button class="btn secondary wide" data-action="stats">📊 Estadísticas</button>
          ${isIOS() && !isStandalone() ? '<p class="hint">Para instalarla en iPhone o iPad: botón Compartir → «Añadir a pantalla de inicio».</p>' : ''}
        </section>
        <div class="home-map" aria-hidden="true"></div>
      </div>
      <footer class="credits">Límites autonómicos: © Instituto Geográfico Nacional (CC BY 4.0), vía es-atlas.</footer>
    </main>
    <dialog class="sheet" id="cat-dialog" aria-labelledby="cat-title">
      <form method="dialog">
        <h2 id="cat-title">Costumbres: ¿qué quieres practicar?</h2>
        <div class="cat-list">
          ${Object.entries(CATS)
            .map(([k, c]) => `<button class="cat-btn" value="${k}"><span aria-hidden="true">${c.icon}</span>${c.label}</button>`)
            .join('')}
        </div>
        <button class="btn ghost wide" value="">Cancelar</button>
      </form>
    </dialog>`;

  const map = createMap();
  map.svg.classList.add('decor');
  app.querySelector('.home-map').append(map.svg);

  const dialog = app.querySelector('#cat-dialog');
  dialog.addEventListener('close', () => {
    if (dialog.returnValue) go(`#/jugar/costumbres/${dialog.returnValue}`);
  });

  app.querySelector('.home').addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.mode === 'costumbres') {
      dialog.returnValue = '';
      dialog.showModal();
    } else if (btn.dataset.mode) {
      go(`#/jugar/${btn.dataset.mode}`);
    } else if (btn.dataset.action === 'stats') {
      go('#/estadisticas');
    } else if (btn.dataset.action === 'fullscreen') {
      toggleFullscreen();
    } else if (btn.dataset.action === 'install' && installPrompt) {
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      btn.hidden = true;
    }
  });
}

document.addEventListener('fullscreenchange', () => {
  const btn = document.querySelector('[data-action="fullscreen"]');
  if (btn) btn.textContent = document.fullscreenElement ? '⛶ Salir de pantalla completa' : '⛶ Pantalla completa';
});

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
}

// ---------- partida ----------

function buildQueue(mode, cat) {
  const regions = shuffle(REGIONS);
  if (mode === 'nombres') return regions.map((r) => ({ id: r.id, theme: 'nombre' }));
  if (mode === 'banderas') return regions.map((r) => ({ id: r.id, theme: 'bandera' }));
  if (cat !== 'mix') return regions.map((r) => ({ id: r.id, theme: cat }));
  // Mezcla equilibrada: las cuatro temáticas aparecen casi el mismo número de veces.
  const themes = shuffle(regions.map((_, i) => CUSTOM_KEYS[i % CUSTOM_KEYS.length]));
  return regions.map((r, i) => ({ id: r.id, theme: themes[i] }));
}

function promptHTML(q, mode) {
  const r = BY_ID[q.id];
  if (mode === 'nombres') {
    return `<div class="prompt-kicker">¿Dónde está…?</div><div class="prompt-main">${r.name}</div>`;
  }
  if (mode === 'banderas') {
    return `<div class="prompt-kicker">¿De qué comunidad es esta bandera?</div><div class="prompt-flag">${flagSVG(q.id, 'Bandera regional')}</div>`;
  }
  const t = THEME[q.theme];
  return `<div class="prompt-kicker"><span aria-hidden="true">${t.icon}</span> ${t.short}</div><div class="prompt-main">${r[q.theme][0]}</div>`;
}

function startGame(mode, cat) {
  if (!MODES[mode]) return go('#/', true);
  if (mode === 'costumbres' && !CATS[cat]) cat = 'mix';
  if (mode !== 'costumbres') cat = null;
  const timed = mode === 'nombres';

  const g = {
    mode,
    cat,
    timed,
    queue: buildQueue(mode, cat),
    idx: 0,
    answers: [],
    elapsed: 0,
    lastTick: performance.now(),
    locked: false,
    over: false,
  };

  app.innerHTML = `
    <main class="screen game mode-${mode}">
      <div class="game-side">
        <header class="game-bar">
          <button class="icon-btn" data-action="quit" aria-label="Salir de la partida">✕</button>
          <div class="game-title">${modeLabel(mode, cat)}</div>
          <div class="game-meta"><span class="progress"></span><span class="score"></span></div>
        </header>
        ${
          timed
            ? `<div class="timer" role="timer" aria-label="Tiempo restante"><div class="timer-fill"></div><span class="timer-text">60</span></div>`
            : `<div class="clock" aria-hidden="true"></div>`
        }
        <section class="prompt" aria-live="polite"></section>
        <div class="feedback" aria-live="assertive"></div>
        <button class="btn ghost small pass" data-action="pass">No lo sé</button>
      </div>
      <div class="map-wrap"></div>
    </main>`;

  const $ = (sel) => app.querySelector(sel);
  const map = createMap({ onPick: (id) => answer(id) });
  $('.map-wrap').append(map.svg);

  const updateHud = () => {
    const ok = g.answers.filter((a) => a.ok).length;
    $('.progress').textContent = `${Math.min(g.idx + 1, g.queue.length)}/${g.queue.length}`;
    $('.score').textContent = `✓ ${ok}`;
  };

  const updateElapsed = () => {
    const now = performance.now();
    if (!document.hidden && !g.over) g.elapsed += now - g.lastTick;
    g.lastTick = now;
  };
  const tick = () => {
    if (g.over) return;
    updateElapsed();
    if (timed) {
      const left = Math.max(0, TIME_LIMIT - g.elapsed);
      $('.timer-fill').style.transform = `scaleX(${left / TIME_LIMIT})`;
      $('.timer-text').textContent = Math.ceil(left / 1000);
      $('.timer').classList.toggle('low', left <= 10_000);
      if (left <= 0) finish('time');
    } else {
      $('.clock').textContent = fmtTime(g.elapsed);
    }
  };
  // El tiempo no corre mientras la app está en segundo plano.
  const onVisibility = () => {
    if (document.hidden) updateElapsed();
    else g.lastTick = performance.now();
  };
  const interval = setInterval(tick, 100);
  document.addEventListener('visibilitychange', onVisibility);
  let advance = null;

  cleanup = () => {
    g.over = true;
    clearInterval(interval);
    clearTimeout(advance);
    document.removeEventListener('visibilitychange', onVisibility);
  };

  const showPrompt = () => {
    $('.prompt').innerHTML = promptHTML(g.queue[g.idx], mode);
    $('.feedback').innerHTML = '';
    $('.feedback').className = 'feedback';
    updateHud();
  };

  function answer(picked) {
    if (g.locked || g.over) return;
    const q = g.queue[g.idx];
    const ok = picked === q.id;
    g.answers.push({ id: q.id, theme: q.theme, ok, picked });
    g.locked = true;
    if (ok) {
      map.mark(q.id, 'ok');
    } else {
      if (picked) map.flash(picked, 'wrong', 650);
      map.mark(q.id, 'reveal');
    }
    const r = BY_ID[q.id];
    const note = mode === 'costumbres' ? `<p class="note">${r[q.theme][1]}</p>` : '';
    const fb = $('.feedback');
    fb.className = `feedback show ${ok ? 'is-ok' : 'is-ko'}`;
    fb.innerHTML = ok
      ? `<strong><span aria-hidden="true">✓</span> ¡Correcto! ${r.name}</strong>${note}`
      : `<strong><span aria-hidden="true">✗</span> ${picked ? 'No.' : ''} Era ${r.name}</strong>${note}`;
    updateHud();
    const delay = { nombres: [450, 1100], banderas: [800, 1600], costumbres: [1700, 2600] }[mode][ok ? 0 : 1];
    advance = setTimeout(next, delay);
  }

  function next() {
    if (g.over) return;
    clearTimeout(advance);
    const q = g.queue[g.idx];
    if (map.paths[q.id].classList.contains('reveal')) {
      map.mark(q.id, 'reveal', false);
      map.mark(q.id, 'ko');
    }
    g.idx += 1;
    g.locked = false;
    if (g.idx >= g.queue.length) finish('done');
    else showPrompt();
  }

  function finish(reason) {
    if (g.over) return;
    updateElapsed();
    cleanup();
    const prevBest = mode === 'nombres' ? stats.bestNombres() : null;
    const ms = timed ? Math.min(g.elapsed, TIME_LIMIT) : g.elapsed;
    const { game, saved } = stats.saveGame({ mode, cat, answers: g.answers, total: g.queue.length, ms });
    const record = mode === 'nombres' && game.ok > 0 && (!prevBest || game.ok > prevBest.ok || (game.ok === prevBest.ok && game.ms < prevBest.ms));
    lastResult = { mode, cat, reason, answers: g.answers, queue: g.queue, game, saved, record };
    go('#/resultado', true);
  }

  // Tocar la respuesta enseñada pasa antes a la siguiente pregunta.
  $('.feedback').addEventListener('click', () => g.locked && next());
  $('.game').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'pass') answer(null);
    if (action === 'quit') {
      if (!g.answers.length || confirm('¿Salir? Esta partida no se guardará.')) go('#/', true);
    }
  });

  showPrompt();
  tick();
}

// ---------- resultado ----------

function renderResult(res) {
  const { mode, cat, reason, answers, game, saved, record } = res;
  const p = pct(game.ok, game.n);
  const misses = answers.filter((a) => !a.ok);
  const title = reason === 'time' ? '¡Se acabó el tiempo!' : '¡Partida terminada!';

  const missItem = (a) => {
    const r = BY_ID[a.id];
    if (mode === 'banderas') return `<li><span class="mini-flag">${flagSVG(a.id)}</span><span>${r.name}</span></li>`;
    if (mode === 'costumbres') {
      const t = THEME[a.theme];
      return `<li><span class="miss-icon" aria-hidden="true">${t.icon}</span><span><strong>${r[a.theme][0]}</strong> → ${r.name}<br><small>${r[a.theme][1]}</small></span></li>`;
    }
    return `<li><span>${r.name}</span></li>`;
  };

  app.innerHTML = `
    <main class="screen result">
      <div class="result-head">
        <p class="kicker">${modeLabel(mode, cat)}</p>
        <h1>${title}</h1>
        <p class="hero">${game.ok}<span>/${game.total}</span></p>
        <p class="sub">aciertos · ${fmtPct(p)} de precisión · ${fmtTime(game.ms)}</p>
        ${record ? '<p class="badge">🏆 ¡Nuevo récord en contrarreloj!</p>' : ''}
        ${saved ? '' : '<p class="warn">No se han podido guardar las estadísticas (almacenamiento del navegador lleno o bloqueado).</p>'}
      </div>
      <div class="result-map"></div>
      <div class="legend-row" aria-hidden="true">
        <span><i class="sw ok"></i>Acertada</span><span><i class="sw ko"></i>Fallada</span><span><i class="sw none"></i>Sin responder</span>
      </div>
      ${
        misses.length
          ? `<section class="review"><h2>Para repasar</h2><ul>${misses.map(missItem).join('')}</ul></section>`
          : game.n
            ? '<p class="perfect">¡Sin fallos! 🎉</p>'
            : ''
      }
      <div class="actions">
        <button class="btn primary" data-action="again">Jugar otra vez</button>
        <button class="btn secondary" data-action="stats">📊 Estadísticas</button>
        <button class="btn ghost" data-action="home">Menú</button>
      </div>
    </main>`;

  const map = createMap({ label: (id) => BY_ID[id].name });
  for (const a of answers) map.mark(a.id, a.ok ? 'ok' : 'ko');
  app.querySelector('.result-map').append(map.svg);

  app.querySelector('.actions').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'again') go(`#/jugar/${mode}${cat ? `/${cat}` : ''}`, true);
    if (action === 'stats') go('#/estadisticas', true);
    if (action === 'home') go('#/', true);
  });
}

// ---------- estadísticas ----------

// Escala secuencial de un solo tono (azul): más oscuro = más dominada.
const BINS = [
  { min: 80, color: '#0f4a96', label: '80–100 %' },
  { min: 60, color: '#2370cd', label: '60–79 %' },
  { min: 40, color: '#519ced', label: '40–59 %' },
  { min: 20, color: '#84b9f3', label: '20–39 %' },
  { min: 0, color: '#b6d5f8', label: '0–19 %' },
];
const NO_DATA = '#eeeeee';
const binColor = (p) => (p == null ? NO_DATA : BINS.find((b) => p >= b.min).color);

function renderStats() {
  const data = stats.getStats();
  const themes = stats.byTheme(data);
  const games = data.games;
  const totalOk = Object.values(themes).reduce((s, t) => s + t.ok, 0);
  const totalN = Object.values(themes).reduce((s, t) => s + t.n, 0);
  const best = stats.bestNombres(data);
  let domainTheme = 'all';
  let historyAll = false;

  app.innerHTML = `
    <main class="screen stats">
      <header class="page-bar">
        <button class="icon-btn" data-action="home" aria-label="Volver al menú">←</button>
        <h1>Estadísticas</h1>
      </header>
      ${
        games.length
          ? ''
          : `<div class="empty"><p>Todavía no hay partidas guardadas en este dispositivo.</p><button class="btn primary" data-action="home">Jugar ahora</button></div>`
      }
      <section class="kpis">
        <div class="kpi"><span class="kpi-label">Partidas</span><span class="kpi-value">${games.length}</span></div>
        <div class="kpi"><span class="kpi-label">Precisión global</span><span class="kpi-value">${fmtPct(pct(totalOk, totalN))}</span><span class="kpi-sub">${totalOk} de ${totalN} respuestas</span></div>
        <div class="kpi"><span class="kpi-label">Récord contrarreloj</span><span class="kpi-value">${best ? `${best.ok}/17` : '—'}</span><span class="kpi-sub">${best ? `en ${fmtTime(best.ms)}` : 'Juega a Nombres'}</span></div>
      </section>

      <section class="card">
        <h2>Precisión por temática</h2>
        <ul class="meters">
          ${THEMES.map(({ key, label, icon }) => {
            const { ok, n } = themes[key];
            const p = pct(ok, n);
            return `<li class="meter-row">
              <span class="meter-name"><span aria-hidden="true">${icon}</span> ${label}</span>
              <span class="meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p ?? 0}" aria-label="${label}: ${fmtPct(p)}"><span class="meter-fill" style="width:${p ?? 0}%"></span></span>
              <span class="meter-val"><strong>${fmtPct(p)}</strong><small>${n ? `${ok}/${n}` : 'sin datos'}</small></span>
            </li>`;
          }).join('')}
        </ul>
      </section>

      <section class="card">
        <h2>Mapa de dominio</h2>
        <p class="card-sub">Precisión por comunidad. Pasa el ratón o toca una comunidad para ver el detalle.</p>
        <div class="chips" role="radiogroup" aria-label="Temática del mapa">
          ${[{ key: 'all', chip: 'Todas' }, ...THEMES]
            .map((t) => `<button class="chip" role="radio" data-theme="${t.key}" aria-checked="${t.key === 'all'}">${t.chip}</button>`)
            .join('')}
        </div>
        <div class="domain">
          <div class="domain-map"></div>
          <div class="tooltip" hidden></div>
        </div>
        <div class="legend" aria-label="Leyenda">
          ${BINS.map((b) => `<span><i class="sw" style="background:${b.color}"></i>${b.label}</span>`).join('')}
          <span><i class="sw" style="background:${NO_DATA}"></i>Sin datos</span>
        </div>
        <details class="table-view">
          <summary>Ver como tabla</summary>
          <table><thead><tr><th>Comunidad</th><th>Precisión</th><th>Respuestas</th></tr></thead><tbody></tbody></table>
        </details>
      </section>

      <section class="card">
        <h2>Historial de partidas</h2>
        ${
          games.length
            ? `<div class="table-scroll"><table class="history">
                <thead><tr><th>Fecha</th><th>Modo</th><th>Aciertos</th><th>Precisión</th><th>Tiempo</th></tr></thead>
                <tbody></tbody>
              </table></div>
              ${games.length > 15 ? '<button class="btn ghost small" data-action="history-all">Ver todas</button>' : ''}`
            : '<p class="card-sub">Aquí aparecerán tus partidas.</p>'
        }
      </section>

      <section class="card data-actions">
        <h2>Tus datos</h2>
        <p class="card-sub">Las estadísticas se guardan solo en este navegador. Puedes exportarlas para pasarlas a otro dispositivo.</p>
        <div class="row">
          <button class="btn secondary small" data-action="export" ${games.length ? '' : 'disabled'}>Exportar</button>
          <label class="btn secondary small file-btn">Importar<input type="file" accept="application/json,.json" hidden></label>
          <button class="btn danger small" data-action="clear" ${games.length ? '' : 'disabled'}>Borrar estadísticas</button>
        </div>
        <p class="status" role="status"></p>
      </section>
    </main>`;

  const $ = (sel) => app.querySelector(sel);

  // Mapa de dominio
  const map = createMap({ label: (id) => BY_ID[id].name });
  $('.domain-map').append(map.svg);
  map.svg.classList.add('choropleth');
  for (const p of Object.values(map.paths)) p.setAttribute('tabindex', '0');

  const tooltip = $('.tooltip');
  const domain = $('.domain');
  let regionData = {};

  const paintDomain = () => {
    regionData = stats.byRegion(domainTheme, data);
    for (const [id, { ok, n }] of Object.entries(regionData)) {
      const p = pct(ok, n);
      map.fill(id, binColor(p));
      map.paths[id].setAttribute('aria-label', `${BY_ID[id].name}: ${n ? `${fmtPct(p)}, ${ok} de ${n}` : 'sin datos'}`);
    }
    const rows = REGIONS.map((r) => ({ r, ...regionData[r.id], p: pct(regionData[r.id].ok, regionData[r.id].n) })).sort(
      (a, b) => (b.p ?? -1) - (a.p ?? -1) || b.n - a.n || a.r.name.localeCompare(b.r.name, 'es'),
    );
    $('.table-view tbody').innerHTML = rows
      .map(({ r, ok, n, p }) => `<tr><td>${r.name}</td><td>${fmtPct(p)}</td><td>${n ? `${ok}/${n}` : '—'}</td></tr>`)
      .join('');
    hideTip();
  };

  const tooltipHTML = (id) => {
    const r = BY_ID[id];
    const { ok, n } = regionData[id];
    const keys = domainTheme === 'all' ? THEMES : [THEME[domainTheme]];
    const lines =
      domainTheme === 'all'
        ? keys
            .map((t) => {
              const [o, c] = data.agg[t.key]?.[id] || [0, 0];
              return `<li><span>${t.label}</span><span>${c ? `${fmtPct(pct(o, c))} · ${o}/${c}` : '—'}</span></li>`;
            })
            .join('')
        : '';
    return `<strong>${r.name}</strong><span class="tt-main">${n ? `${fmtPct(pct(ok, n))} · ${ok} de ${n}` : 'Sin datos'}</span>${lines ? `<ul>${lines}</ul>` : ''}`;
  };

  const showTip = (id, x, y) => {
    const box = domain.getBoundingClientRect();
    tooltip.innerHTML = tooltipHTML(id);
    tooltip.hidden = false;
    const tw = tooltip.offsetWidth, th = tooltip.offsetHeight;
    let left = x - box.left + 14, top = y - box.top + 14;
    if (left + tw > box.width) left = Math.max(0, x - box.left - tw - 14);
    if (top + th > box.height) top = Math.max(0, y - box.top - th - 14);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    for (const p of Object.values(map.paths)) p.classList.toggle('active', p.dataset.id === id);
  };
  const hideTip = () => {
    tooltip.hidden = true;
    for (const p of Object.values(map.paths)) p.classList.remove('active');
  };

  map.svg.addEventListener('pointermove', (e) => {
    const id = e.target.closest?.('.region')?.dataset.id;
    if (e.pointerType === 'mouse') id ? showTip(id, e.clientX, e.clientY) : hideTip();
  });
  map.svg.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && hideTip());
  map.svg.addEventListener('click', (e) => {
    const id = e.target.closest?.('.region')?.dataset.id;
    id ? showTip(id, e.clientX, e.clientY) : hideTip();
  });
  map.svg.addEventListener('focusin', (e) => {
    const p = e.target.closest?.('.region');
    if (!p) return;
    const b = p.getBoundingClientRect();
    showTip(p.dataset.id, b.left + b.width / 2, b.top + b.height / 2);
  });
  map.svg.addEventListener('focusout', hideTip);

  $('.chips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    domainTheme = chip.dataset.theme;
    app.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-checked', String(c === chip)));
    paintDomain();
  });
  paintDomain();

  // Historial
  const paintHistory = () => {
    const body = $('.history tbody');
    if (!body) return;
    body.innerHTML = (historyAll ? games : games.slice(0, 15))
      .map(
        (g) => `<tr>
          <td>${fmtDate(g.t)}</td>
          <td>${modeLabel(g.mode, g.cat)}</td>
          <td>${g.ok}/${g.total}${g.n < g.total ? `<small>${g.n} resp.</small>` : ''}</td>
          <td>${fmtPct(pct(g.ok, g.n))}</td>
          <td>${fmtTime(g.ms)}</td>
        </tr>`,
      )
      .join('');
  };
  paintHistory();

  const status = (msg) => ($('.status').textContent = msg);

  $('.stats').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'home') go('#/', true);
    if (action === 'history-all') {
      historyAll = true;
      e.target.remove();
      paintHistory();
    }
    if (action === 'export') {
      const blob = new Blob([stats.exportStats()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `mapa-espana-estadisticas-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      status('Archivo de estadísticas descargado.');
    }
    if (action === 'clear' && confirm('¿Borrar todas las estadísticas de este dispositivo? No se puede deshacer.')) {
      stats.clearStats();
      renderStats();
      app.querySelector('.status').textContent = 'Estadísticas borradas.';
    }
  });

  $('.file-btn input').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    e.target.value = '';
    if (stats.getStats().games.length && !confirm('Importar sustituirá las estadísticas actuales. ¿Continuar?')) return;
    if (stats.importStats(text)) {
      renderStats();
      app.querySelector('.status').textContent = 'Estadísticas importadas.';
    } else {
      status('Ese archivo no es una exportación válida de Mapa España.');
    }
  });
}

// ---------- arranque ----------

route();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
