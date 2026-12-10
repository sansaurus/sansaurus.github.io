const CACHE = 'wrapper-test-v1';
const SHELL = ['/', '/index.html', '/offline.html', '/manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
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
