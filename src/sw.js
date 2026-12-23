const CACHE_NAME = 'chronos-v9';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        './',
        './index.html',
        './style.css'
      ]).catch(() => {});
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = req.url;

  // 1. Only handle GET requests
  if (req.method !== 'GET') return;

  // 2. NEVER intercept Firebase auth, Firebase APIs, Google, or manifest
  if (
    url.includes('/__/auth/') ||
    url.includes('/__/firebase/') ||
    url.includes('firebaseapp.com') ||
    url.includes('firebaseio.com') ||
    url.includes('googleapis.com') ||
    url.includes('google.com') ||
    url.includes('gstatic.com') ||
    url.includes('manifest.json')
  ) {
    return; // Let the browser fetch it directly
  }

  // 3. For page navigation: network first, fallback to cached index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // 4. Other same-origin assets: network first, then cache
  if (url.startsWith(self.location.origin)) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return res;
        })
       .catch(() => caches.match(req).then(cached => cached || new Response('', { status: 204 })))
       
    );
  }
});