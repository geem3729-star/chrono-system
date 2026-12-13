const CACHE_NAME = 'chronos-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css'
  // Note: We will add your JS files here later once we know they load correctly.
];

// Install Event: Cache the files
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Service Worker: Caching files');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Fetch Event: Serve from cache if offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});