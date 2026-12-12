// Service worker: guarda la app para que funcione sin conexión.
// Al publicar cambios, sube VERSION para que los dispositivos descarguen la nueva versión.
const VERSION = 'mapa-espana-v1';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/flags.js',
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
  // Páginas: primero la red (para coger actualizaciones), si no hay conexión, la copia guardada.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('./', { cacheName: VERSION })));
    return;
  }
  // Resto de archivos: la copia guardada de esta versión, si no, la red.
  event.respondWith(caches.match(request, { cacheName: VERSION }).then((hit) => hit || fetch(request)));
});
