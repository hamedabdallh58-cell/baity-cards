const CACHE = 'baity-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const u = e.request.url;
      if (res.ok || res.type === 'opaque') {
        if (u.startsWith(self.location.origin) || u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com')) {
          const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
        }
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
