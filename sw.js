// SK-AI LAB / G検定 手もと辞典 Ver.1.20
const CACHE = 'sk-ai-lab-g-kentei-v1.20-20270102';
const ROOT = new URL('./', self.location.href).href;
const INDEX = new URL('index.html', ROOT).href;
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(path => new Request(new URL(path, ROOT), {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('sk-ai-lab-g-kentei-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' && (url.pathname === new URL(ROOT).pathname || url.pathname === new URL(INDEX).pathname)) {
    event.respondWith((async () => {
      // Prefer a fresh release online; use the known working release offline.
      try {
        const response = await fetch(req, {cache:'no-cache'});
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(INDEX, response.clone());
          return response;
        }
        return (await caches.match(INDEX)) || response;
      } catch {
        return (await caches.match(INDEX)) || Response.error();
      }
    })());
  } else if (ASSETS.slice(2).some(path => url.href === new URL(path, ROOT).href)) {
    event.respondWith((async () => (await caches.match(req)) || fetch(req))());
  }
});
