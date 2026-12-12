import { REGIONS, BY_ID, THEMES, THEME, CUSTOM_KEYS } from './regions.js';
import { flagSVG } from './flags.js';
import { drawingSVG, THEME_BG } from './drawings.js';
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
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
const go = (hash, replace = false) => {
  if (replace) location.replace(hash);
  else location.hash = hash;
};

const MODES = {
  nombres: { title: 'Nombres', icon: '🗺️', desc: '¿Dónde está cada comunidad? Tómate el tiempo que necesites.' },
  banderas: { title: 'Banderas', icon: '🚩', desc: 'Mira la bandera y toca su comunidad. Si fallas, ¡otra oportunidad!' },
  costumbres: { title: 'Costumbres', icon: '🎭', desc: 'Comidas, fiestas, personajes y monumentos de cada comunidad.' },
};
const CHEERS = ['¡Genial!', '¡Muy bien!', '¡Bravo!', '¡Eso es!', '¡Fenomenal!', '¡Perfecto!'];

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
    nombres: best ? `🏆 Tu récord: ${best.ok}/17 en ${fmtTime(best.ms)}` : '¡Consigue tu primer récord!',
    banderas: lastBy('banderas') ? `Última vez: ⭐ ${lastBy('banderas').ok}/17` : '¡Estrena este juego!',
    costumbres: lastBy('costumbres') ? `Última vez: ⭐ ${lastBy('costumbres').ok}/17` : '¡Estrena este juego!',
  };

  app.innerHTML = `
    <main class="screen home">
      <div class="sky" aria-hidden="true"><span class="sun"></span><span class="cloud c1"></span><span class="cloud c2"></span></div>
      <header class="home-top">
        <div class="brand">
          <img src="icons/icon.svg" alt="" width="48" height="48">
          <h1 class="title">Mapa <span>España</span></h1>
        </div>
        <div class="top-actions">
          <button class="btn ghost small" data-action="install" ${installPrompt ? '' : 'hidden'}>⬇️ Instalar</button>
          <button class="btn ghost small" data-action="fullscreen" ${canFullscreen() ? '' : 'hidden'}>⛶ ${document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa'}</button>
        </div>
      </header>
      <div class="home-body">
        <section class="home-modes">
          <p class="lead">¡Aprende las 17 comunidades autónomas jugando! 🎈</p>
          <div class="mode-list">
            ${Object.entries(MODES)
              .map(
                ([key, m], i) => `
              <button class="mode-card mode-${key}" data-mode="${key}">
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
          <button class="btn secondary wide" data-action="stats">📊 Mis estadísticas</button>
          ${isIOS() && !isStandalone() ? '<p class="ios-hint">Para instalarla en iPhone o iPad: botón Compartir → «Añadir a pantalla de inicio».</p>' : ''}
        </section>
        <div class="home-map" aria-hidden="true"></div>
      </div>
      <footer class="credits">Límites autonómicos: © Instituto Geográfico Nacional (CC BY 4.0), vía es-atlas. Países vecinos: Natural Earth.</footer>
    </main>
    <dialog class="sheet" id="cat-dialog" aria-labelledby="cat-title">
      <form method="dialog">
        <h2 id="cat-title">🎭 Costumbres: ¿qué quieres practicar?</h2>
        <div class="cat-list">
          ${Object.entries(CATS)
            .map(([k, c]) => `<button class="cat-btn" value="${k}"><span aria-hidden="true">${c.icon}</span>${c.label}</button>`)
            .join('')}
        </div>
        <button class="btn ghost wide" value="">Cancelar</button>
      </form>
    </dialog>`;

  const map = createMap();
  app.querySelector('.home-map').append(map.root);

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
    return `<div class="prompt-kicker">¿De quién es esta bandera?</div><div class="prompt-flag">${flagSVG(q.id, 'Bandera regional')}</div>`;
  }
  const t = THEME[q.theme];
  return `<div class="prompt-art" style="background:${THEME_BG[q.theme]}">${drawingSVG(q.id, q.theme)}</div>
    <div class="prompt-text">
      <div class="prompt-kicker"><span aria-hidden="true">${t.icon}</span> ${t.card}</div>
      <div class="prompt-main">${r[q.theme][0]}</div>
      <div class="prompt-ask">¿De qué comunidad es?</div>
    </div>`;
}

// Decoración de una comunidad acertada, según el modo.
function decorFor(mode, q) {
  if (mode !== 'costumbres') return { flag: true, outline: 'ok' };
  return { drawing: q.theme, outline: 'ok' };
}

// «Aprender» (modo Nombres): al acertar se abre una ventana con algo de esa comunidad.
const LEARN_KEY = 'mapaEspana:aprender';
const LEARN_KINDS = ['capital', ...CUSTOM_KEYS];
const learnLabel = (kind) => (kind === 'capital' ? { icon: '🏙️', text: 'Capital' } : { icon: THEME[kind].icon, text: THEME[kind].short });
const getLearn = () => {
  try {
    return localStorage.getItem(LEARN_KEY) === '1';
  } catch {
    return false;
  }
};
const setLearn = (on) => {
  try {
    localStorage.setItem(LEARN_KEY, on ? '1' : '0');
  } catch {
    // sin almacenamiento: vale solo para esta partida
  }
};

function startGame(mode, cat) {
  if (!MODES[mode]) return go('#/', true);
  if (mode === 'costumbres' && !CATS[cat]) cat = 'mix';
  if (mode !== 'costumbres') cat = null;

  const g = {
    mode,
    cat,
    queue: buildQueue(mode, cat),
    idx: 0,
    answers: [],
    elapsed: 0,
    lastTick: performance.now(),
    locked: false,
    paused: false,
    over: false,
    learn: mode === 'nombres' && getLearn(),
    lastKind: null,
  };

  // Vertical: barra arriba y el mapa ocupa el resto; la tarjeta y «No lo sé» flotan abajo a la derecha.
  // Horizontal: barra y tarjeta en una columna a la izquierda, mapa a la derecha.
  app.innerHTML = `
    <main class="screen game mode-${mode}">
      <header class="game-bar">
        <button class="icon-btn" data-action="quit" aria-label="Salir de la partida">✕</button>
        <div class="game-title">${MODES[mode].icon} ${modeLabel(mode, cat)}</div>
        <div class="game-meta">
          <span class="clock" role="timer" aria-label="Tiempo"></span>
          <span class="progress"></span>
          <span class="score"></span>
        </div>
      </header>
      <div class="board">
        <div class="map-wrap"></div>
        <div class="dock">
          <div class="feedback" aria-live="assertive"></div>
          <section class="prompt ${mode === 'costumbres' ? 'with-art' : ''}" aria-live="polite"></section>
          <div class="dock-actions">
            ${
              mode === 'nombres'
                ? `<button class="btn small learn-toggle" data-action="learn" aria-pressed="${g.learn}" title="Al acertar, enseña algo de la comunidad">
                    <span class="switch" aria-hidden="true"></span>📖 Aprender
                  </button>`
                : ''
            }
            <button class="btn ghost small pass" data-action="pass">🤷 No lo sé</button>
          </div>
        </div>
      </div>
      <dialog class="sheet learn-card" aria-labelledby="learn-title"></dialog>
    </main>`;

  const $ = (sel) => app.querySelector(sel);
  const map = createMap({ onPick: (id) => answer(id) });
  $('.map-wrap').append(map.root);

  // En vertical la tarjeta flota abajo a la derecha y el aviso abajo a la izquierda. El mapa se hace todo lo
  // grande que cabe sin que la tarjeta tape España: solo puede quedar sobre la esquina de Argelia y el mar
  // (por debajo del 70 % del alto, a la derecha de Canarias). Si sobra alto, se centra.
  const FREE_CORNER = 0.26;
  let dockNeed = 0;
  let boardWidth = 0;
  const fitMap = () => {
    const board = $('.board');
    if (!board) return;
    const style = map.svg.style;
    if (getComputedStyle($('.dock')).position !== 'absolute') {
      style.top = style.height = '';
      map.svg.removeAttribute('preserveAspectRatio');
      map.setTight(false);
      return;
    }
    const b = board.getBoundingClientRect();
    if (b.width !== boardWidth) {
      boardWidth = b.width;
      dockNeed = 0;
    }
    // Se usa el mayor alto visto para que el mapa no cambie de tamaño entre preguntas.
    dockNeed = Math.max(dockNeed, b.bottom - $('.prompt').getBoundingClientRect().top);
    map.setTight(true);
    const { width: vw, height: vh } = map.svg.viewBox.baseVal;
    const h = Math.max(140, Math.min((b.width * vh) / vw, b.height, (b.height - dockNeed) / (1 - FREE_CORNER)));
    // Hueco bajo Canarias para el aviso más largo (en Nombres, también para el botón «Aprender»).
    const feedbackSpace = mode === 'nombres' ? 124 : b.width < 400 ? 130 : 108;
    const top = Math.max(0, Math.min((b.height - h) / 2, b.height - dockNeed - (1 - FREE_CORNER) * h, b.height - h - feedbackSpace));
    map.svg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    style.top = `${Math.floor(top)}px`;
    style.height = `${Math.floor(h)}px`;
  };
  const resize = new ResizeObserver(fitMap);
  resize.observe($('.board'));
  resize.observe($('.prompt'));

  const updateHud = () => {
    const ok = g.answers.filter((a) => a.ok).length;
    $('.progress').textContent = `${Math.min(g.idx + 1, g.queue.length)}/${g.queue.length}`;
    $('.score').textContent = `⭐ ${ok}`;
  };

  const updateElapsed = () => {
    const now = performance.now();
    // El reloj se para con la app en segundo plano y mientras está abierta la ventana de «Aprender».
    if (!document.hidden && !g.over && !g.paused) g.elapsed += now - g.lastTick;
    g.lastTick = now;
  };
  const tick = () => {
    if (g.over) return;
    updateElapsed();
    $('.clock').textContent = `⏱️ ${fmtTime(g.elapsed)}`;
  };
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
    resize.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };

  const setFeedback = (kind, html) => {
    const fb = $('.feedback');
    fb.className = `feedback show is-${kind}`;
    fb.innerHTML = html;
  };

  const showPrompt = () => {
    $('.prompt').innerHTML = promptHTML(g.queue[g.idx], mode);
    $('.feedback').innerHTML = '';
    $('.feedback').className = 'feedback';
    updateHud();
  };

  // La pantalla tiembla (y el móvil vibra, si puede).
  const shake = () => {
    const screen = $('.game');
    screen.classList.remove('shake');
    void screen.offsetWidth;
    screen.classList.add('shake');
    navigator.vibrate?.([90, 50, 90]);
  };

  function answer(picked) {
    if (g.locked || g.over) return;
    const q = g.queue[g.idx];
    const ok = picked === q.id;
    const r = BY_ID[q.id];

    // Banderas: si se falla, otra oportunidad.
    if (mode === 'banderas' && picked && !ok) {
      q.tries = (q.tries || 0) + 1;
      shake();
      map.flash(picked, 'wrong', 650);
      if (q.tries >= 3) map.mark(q.id, 'hint');
      setFeedback(
        'retry',
        `<strong>😮 ¡Uy! Esa no es. ¡Prueba otra vez!</strong>${q.tries >= 3 ? '<p class="note">Pista: mira la comunidad que parpadea 👀</p>' : ''}`,
      );
      g.locked = true;
      advance = setTimeout(() => (g.locked = false), 350);
      return;
    }

    const decor = ok ? decorFor(mode, q) : mode === 'banderas' ? { flag: true, outline: 'ko' } : null;
    g.answers.push({ id: q.id, theme: q.theme, ok: ok && !q.tries, decor, picked: ok ? null : picked });
    g.locked = true;
    map.mark(q.id, 'hint', false);
    if (ok) {
      map.decorate(q.id, decor);
      map.burst(q.id);
    } else {
      if (picked) map.flash(picked, 'wrong', 650);
      if (decor) map.decorate(q.id, decor);
      else map.mark(q.id, 'reveal');
    }

    const cheer = pickOne(CHEERS);
    // Al fallar se dice qué se tocó: así se aprende y se ve si el toque cayó en la vecina.
    const touched = picked ? `<p class="note">👆 Tocaste ${BY_ID[picked].name}</p>` : '';
    let html;
    if (mode === 'nombres') {
      html = ok ? `<strong>✓ ${cheer} ${r.name}</strong>` : `<strong>✗ Era ${r.name}</strong>${touched}`;
    } else if (mode === 'banderas') {
      html = ok
        ? `<strong>✓ ${cheer} Es la bandera de ${r.name}</strong>${q.tries ? `<p class="note">¡Lo conseguiste al intento ${q.tries + 1}!</p>` : ''}`
        : `<strong>Era la bandera de ${r.name}</strong>`;
    } else {
      const note = `<p class="note">${r[q.theme][1]}</p>`;
      html = ok ? `<strong>✓ ${cheer} ${r.name}</strong>${note}` : `<strong>✗ Era ${r.name}</strong>${touched || note}`;
    }
    setFeedback(ok ? 'ok' : 'ko', html);
    updateHud();
    if (ok && g.learn) {
      // Primero se ve aparecer la bandera; luego se abre la ventana de «Aprender».
      g.pendingLearn = q.id;
      advance = setTimeout(openLearn, 800);
      return;
    }
    // Pausa para ver el premio (o la respuesta correcta); tocar el mensaje la salta.
    const delay = { nombres: [1200, 1300], banderas: [1100, 1700], costumbres: [1800, 2600] }[mode][ok ? 0 : 1];
    advance = setTimeout(next, delay);
  }

  // Ventana de «Aprender»: una cosa de la comunidad acertada (capital, plato, fiesta, personaje o monumento).
  // Solo se cierra con «Aceptar»; mientras, el reloj no corre.
  const learnDialog = $('.learn-card');
  function openLearn() {
    const id = g.pendingLearn;
    g.pendingLearn = null;
    if (g.over || !id) return;
    clearTimeout(advance);
    const r = BY_ID[id];
    const kind = pickOne(LEARN_KINDS.filter((k) => k !== g.lastKind));
    g.lastKind = kind;
    const { icon, text } = learnLabel(kind);
    const [name, note] = r[kind];
    learnDialog.innerHTML = `
      <form method="dialog">
        <div class="learn-head">
          <span class="mini-flag">${flagSVG(id)}</span>
          <div>
            <p class="learn-sub">📖 Aprende sobre…</p>
            <h2 id="learn-title">${r.name}</h2>
          </div>
        </div>
        <div class="learn-art" style="background:${THEME_BG[kind]}">${drawingSVG(id, kind)}</div>
        <p class="learn-kicker"><span aria-hidden="true">${icon}</span> ${text}</p>
        <p class="learn-name">${name}</p>
        <p class="learn-note">${note}</p>
        <button class="btn primary wide" value="ok" autofocus>👍 Aceptar</button>
      </form>`;
    updateElapsed();
    g.paused = true;
    learnDialog.showModal();
  }
  // Esc no la cierra (si el navegador la cierra igualmente, se sigue jugando).
  learnDialog.addEventListener('cancel', (e) => e.preventDefault());
  learnDialog.addEventListener('close', () => {
    g.paused = false;
    g.lastTick = performance.now();
    next();
  });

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
    if (g.idx >= g.queue.length) finish();
    else showPrompt();
  }

  function finish() {
    if (g.over) return;
    updateElapsed();
    cleanup();
    const prevBest = mode === 'nombres' ? stats.bestNombres() : null;
    const { game, saved } = stats.saveGame({ mode, cat, answers: g.answers, total: g.queue.length, ms: g.elapsed });
    const record = mode === 'nombres' && game.ok > 0 && (!prevBest || game.ok > prevBest.ok || (game.ok === prevBest.ok && game.ms < prevBest.ms));
    lastResult = { mode, cat, answers: g.answers, game, saved, record };
    go('#/resultado', true);
  }

  // Tocar el mensaje pasa antes a la siguiente pregunta (o abre ya la ventana de «Aprender»).
  $('.feedback').addEventListener('click', () => {
    if (!g.locked || $('.feedback').classList.contains('is-retry')) return;
    if (g.pendingLearn) openLearn();
    else next();
  });
  $('.game').addEventListener('click', (e) => {
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'pass') answer(null);
    if (action === 'learn') {
      g.learn = !g.learn;
      setLearn(g.learn);
      e.target.closest('[data-action]').setAttribute('aria-pressed', String(g.learn));
    }
    if (action === 'quit') {
      if (!g.answers.length || confirm('¿Salir? Esta partida no se guardará.')) go('#/', true);
    }
  });

  showPrompt();
  tick();
}

// ---------- resultado ----------

const RATING = [
  { title: '¡Sigue practicando! 💪', min: 0 },
  { title: '¡Buen trabajo! 👍', min: 30 },
  { title: '¡Muy bien! 🎉', min: 60 },
  { title: '¡Increíble! 🏆', min: 90 },
];

function confetti(host) {
  const colors = ['#ff6fb5', '#f6c445', '#3ccfcf', '#9b5de5', '#4caf50', '#ff7a1a', '#3d8bfd'];
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = Array.from(
    { length: 36 },
    (_, i) => `<i style="left:${(i * 97) % 100}%;background:${colors[i % colors.length]};animation-delay:${((i * 37) % 60) / 100}s;--drift:${((i * 53) % 80) - 40}px"></i>`,
  ).join('');
  host.append(layer);
  setTimeout(() => layer.remove(), 4000);
}

function renderResult(res) {
  const { mode, cat, answers, game, saved, record } = res;
  const p = pct(game.ok, game.n);
  const score = pct(game.ok, game.total) ?? 0;
  const stars = [30, 60, 90].filter((m) => score >= m).length;
  const misses = answers.filter((a) => !a.ok);

  const missItem = (a) => {
    const r = BY_ID[a.id];
    const touched = a.picked && BY_ID[a.picked] ? `<br><small class="touched">👆 Tocaste ${BY_ID[a.picked].name}</small>` : '';
    if (mode === 'costumbres') {
      return `<li><span class="mini-art" style="background:${THEME_BG[a.theme]}">${drawingSVG(a.id, a.theme)}</span><span><strong>${r[a.theme][0]}</strong> → ${r.name}<br><small>${r[a.theme][1]}</small>${touched}</span></li>`;
    }
    return `<li><span class="mini-flag">${flagSVG(a.id)}</span><span><strong>${r.name}</strong>${mode === 'banderas' && a.decor?.outline === 'ok' ? '<br><small>La encontraste, pero no a la primera.</small>' : touched}</span></li>`;
  };

  app.innerHTML = `
    <main class="screen result">
      <div class="result-head">
        <p class="kicker">${MODES[mode]?.icon ?? ''} ${modeLabel(mode, cat)}</p>
        <h1>${RATING[stars].title}</h1>
        <p class="stars" aria-label="${stars} de 3 estrellas">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</p>
        <p class="hero">${game.ok}<span>/${game.total}</span></p>
        <p class="sub">${mode === 'banderas' ? 'acertadas a la primera' : 'aciertos'} · ${fmtPct(p)} de precisión · ${fmtTime(game.ms)}</p>
        ${record ? '<p class="badge">🏆 ¡Nuevo récord en Nombres!</p>' : ''}
        ${saved ? '' : '<p class="warn">No se han podido guardar las estadísticas (almacenamiento del navegador lleno o bloqueado).</p>'}
      </div>
      <div class="result-map"></div>
      ${
        misses.length
          ? `<section class="review"><h2>📚 Para repasar</h2><ul>${misses.map(missItem).join('')}</ul></section>`
          : game.n
            ? '<p class="perfect">¡Sin fallos! 🎉</p>'
            : ''
      }
      <div class="actions">
        <button class="btn primary" data-action="again">🔁 Jugar otra vez</button>
        <button class="btn secondary" data-action="stats">📊 Estadísticas</button>
        <button class="btn ghost" data-action="home">🏠 Menú</button>
      </div>
    </main>`;

  const map = createMap({ label: (id) => BY_ID[id].name });
  for (const a of answers) {
    if (a.decor) map.decorate(a.id, a.decor);
    else map.mark(a.id, 'ko');
  }
  app.querySelector('.result-map').append(map.root);
  if (stars >= 2) confetti(app.querySelector('.result'));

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
        <h1>📊 Mis estadísticas</h1>
      </header>
      ${
        games.length
          ? ''
          : `<div class="empty"><p>Todavía no hay partidas guardadas en este dispositivo.</p><button class="btn primary" data-action="home">Jugar ahora</button></div>`
      }
      <section class="kpis">
        <div class="kpi"><span class="kpi-label">Partidas</span><span class="kpi-value">${games.length}</span></div>
        <div class="kpi"><span class="kpi-label">Precisión global</span><span class="kpi-value">${fmtPct(pct(totalOk, totalN))}</span><span class="kpi-sub">${totalOk} de ${totalN} respuestas</span></div>
        <div class="kpi"><span class="kpi-label">Récord en Nombres</span><span class="kpi-value">${best ? `${best.ok}/17` : '—'}</span><span class="kpi-sub">${best ? `en ${fmtTime(best.ms)}` : 'Juega a Nombres'}</span></div>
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
  const map = createMap({ label: (id) => BY_ID[id].name, sea: false });
  $('.domain-map').append(map.root);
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
