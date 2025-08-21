/* Service Worker – cache App Shell + offline */
const CACHE = 'gm-eletricista-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './banner.jpg' // seu banner topo
];

self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e)=>{
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))
    ))
  );
  self.clients.claim();
});

// Stale-While-Revalidate simples
self.addEventListener('fetch', (e)=>{
  const req = e.request;
  e.respondWith(
    caches.match(req).then(cacheRes=>{
      const fetchPromise = fetch(req).then(networkRes=>{
        const clone = networkRes.clone();
        caches.open(CACHE).then(cache=>cache.put(req, clone));
        return networkRes;
      }).catch(()=>cacheRes || caches.match('./'));
      return cacheRes || fetchPromise;
    })
  );
});
