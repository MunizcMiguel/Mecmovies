// Estadísticas guardadas en localStorage (solo en este dispositivo y navegador).
import { THEMES, REGIONS } from './regions.js';

const KEY = 'mapaEspana:stats:v1';
const MAX_GAMES = 200;

const empty = () => ({ version: 1, games: [], agg: {} });

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return valid(data) ? data : empty();
  } catch {
    return empty();
  }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

const THEME_KEYS = new Set(THEMES.map((t) => t.key));
const REGION_IDS = new Set(REGIONS.map((r) => r.id));
const isCount = (n) => Number.isInteger(n) && n >= 0;

function valid(d) {
  if (!d || d.version !== 1 || !Array.isArray(d.games) || typeof d.agg !== 'object' || d.agg === null) return false;
  for (const [theme, regions] of Object.entries(d.agg)) {
    if (!THEME_KEYS.has(theme) || typeof regions !== 'object' || regions === null) return false;
    for (const [id, pair] of Object.entries(regions)) {
      if (!REGION_IDS.has(id) || !Array.isArray(pair) || !isCount(pair[0]) || !isCount(pair[1]) || pair[0] > pair[1]) return false;
    }
  }
  return d.games.every(
    (g) => g && typeof g.mode === 'string' && Number.isFinite(g.t) && Math.abs(g.t) <= 8.64e15 && isCount(g.ok) && isCount(g.n) && isCount(g.total) && Number.isFinite(g.ms),
  );
}

/**
 * Guarda una partida terminada.
 * @param {{mode:string, cat?:string, answers:{id:string, theme:string, ok:boolean}[], total:number, ms:number}} game
 */
export function saveGame({ mode, cat, answers, total, ms }) {
  const data = read();
  for (const { id, theme, ok } of answers) {
    const pair = ((data.agg[theme] ??= {})[id] ??= [0, 0]);
    pair[0] += ok ? 1 : 0;
    pair[1] += 1;
  }
  const ok = answers.filter((a) => a.ok).length;
  const game = { t: Date.now(), mode, cat: cat || null, ok, n: answers.length, total, ms: Math.round(ms) };
  data.games.unshift(game);
  data.games.length = Math.min(data.games.length, MAX_GAMES);
  const saved = write(data);
  return { game, saved };
}

export function getStats() {
  return read();
}

/** Aciertos y respuestas por temática. */
export function byTheme(data = read()) {
  return Object.fromEntries(
    THEMES.map(({ key }) => {
      let ok = 0, n = 0;
      for (const [o, t] of Object.values(data.agg[key] || {})) {
        ok += o;
        n += t;
      }
      return [key, { ok, n }];
    }),
  );
}

/** Aciertos y respuestas por comunidad, de una temática o de todas (theme = 'all'). */
export function byRegion(theme = 'all', data = read()) {
  const keys = theme === 'all' ? THEMES.map((t) => t.key) : [theme];
  return Object.fromEntries(
    REGIONS.map(({ id }) => {
      let ok = 0, n = 0;
      for (const k of keys) {
        const [o, t] = data.agg[k]?.[id] || [0, 0];
        ok += o;
        n += t;
      }
      return [id, { ok, n }];
    }),
  );
}

/** Mejor partida contrarreloj: más aciertos y, a igualdad, menos tiempo. */
export function bestNombres(data = read()) {
  return data.games
    .filter((g) => g.mode === 'nombres')
    .reduce((best, g) => (!best || g.ok > best.ok || (g.ok === best.ok && g.ms < best.ms) ? g : best), null);
}

export function exportStats() {
  return JSON.stringify(read(), null, 2);
}

export function importStats(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return false;
  }
  if (!valid(data)) return false;
  data.games = data.games.slice(0, MAX_GAMES);
  return write(data);
}

export function clearStats() {
  localStorage.removeItem(KEY);
}
