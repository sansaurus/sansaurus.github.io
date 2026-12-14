const CACHE = 'wrapper-test-v2';
const SHELL = ['/', '/index.html', '/offline.html', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  // Remove old caches so the new offline page is used.
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// For page loads: if the network fails, or the server returns 404 or 5xx,
// show the offline page (status 200) instead of an error.
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.status === 404 || res.status >= 500) throw new Error('bad status');
        return res;
      })
      .catch(() => caches.match('/offline.html'))
  );
});
