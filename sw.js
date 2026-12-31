const CACHE_NAME = 'resizer-v11';
const CORE = [
  './', './index.html', './interface.css', './tool-utils.js', './png%20fichier.html',
  './png-manuel.html', './firebase-ai-client.js', './pixelart.html', './games.html',
  './64.html', './dossier.html', './trieur.html', './unzip.html',
  './icon-dark.png', './icon-light.png', './manifest-dark.json', './manifest-light.json',
  './assets/vendor/jszip.min.js',
  './assets/vendor/FileSaver.min.js',
  './assets/vendor/gif.js',
  './assets/vendor/gif.worker.js',
  './assets/vendor/localforage.min.js',
  './assets/vendor/exif.js'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CORE);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE_NAME && (key.startsWith('resizer-') || key.startsWith('omega-suite-'))) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Never cache Firebase calls, user data or unknown external resources.
  if (url.origin !== self.location.origin) return;
  if (url.origin === self.location.origin && !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (event.request.mode !== 'navigate' && cached) return cached;
    try {
      const result = await fetch(event.request);
      if (result.ok) await cache.put(event.request, result.clone()).catch(() => {});
      return result;
    } catch (error) {
      return cached || (event.request.mode === 'navigate' ? await cache.match('./index.html') : null) || Response.error();
    }
  })());
});
