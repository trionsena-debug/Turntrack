self.addEventListener('install', event => {
  const CACHE_NAME = 'turntrack-v1';
  const toCache = [
    '/',
    '/index.html',
    '/manifest.json',
    '/icons/icon-192.svg',
    '/icons/icon-512.svg'
  ];
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(toCache)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  const CACHE_NAME = 'turntrack-v1';
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => { if(k !== CACHE_NAME) return caches.delete(k); })
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  // Try cache first, then network, and cache the new response
  event.respondWith(
    caches.match(event.request).then(cached => {
      if(cached) return cached;
      return fetch(event.request).then(resp => {
        // Only cache successful GET requests for same-origin
        if(!resp || resp.status !== 200 || resp.type !== 'basic') return resp;
        const respClone = resp.clone();
        caches.open('turntrack-v1').then(cache => cache.put(event.request, respClone));
        return resp;
      }).catch(()=>{
        // fallback for navigation requests
        if(event.request.mode === 'navigate') return caches.match('/index.html');
      });
    })
  );
});
