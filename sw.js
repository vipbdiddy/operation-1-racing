// Keeps a copy of the game on the phone so it still opens with no signal.
// Online: always fetches the newest copy. Offline: uses the saved one.
// 48de19555d is replaced by build.ps1 so each new build clears out the old saved copy.
const C = 'o1r-48de19555d';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return; // online play talks to other servers: leave it alone
  e.respondWith(
    fetch(r).then(x => {
      if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); }
      return x;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./')))
  );
});
