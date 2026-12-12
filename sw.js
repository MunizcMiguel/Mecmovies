// Service worker: guarda la app para que funcione sin conexión.
// Con conexión siempre se pide la versión publicada (así los cambios se ven al recargar);
// sin conexión se usa la última copia guardada.
// Si se añaden o quitan archivos, actualiza FILES y sube VERSION.
const VERSION = 'mapa-espana-v5';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'fonts/fredoka.woff2',
  'js/app.js',
  'js/flags.js',
  'js/drawings.js',
  'js/map.js',
  'js/map-data.js',
  'js/regions.js',
  'js/stats.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mapa-espana-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Todas las páginas se guardan con la clave de la portada.
  const key = request.mode === 'navigate' ? './' : request;
  event.respondWith(
    fetch(request.url, { cache: 'no-cache' })
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(VERSION).then((cache) => cache.put(key, copy)));
        }
        return response;
      })
      .catch(() => caches.match(key, { cacheName: VERSION, ignoreSearch: true }).then((hit) => hit || Response.error())),
  );
});
