// Offline: network first, saved copy when there is no connection. Own files and the data branch.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || ![location.origin, 'https://raw.githubusercontent.com'].includes(new URL(e.request.url).origin)) return;
  e.respondWith(
    caches.open('msimu-v1').then(async cache => {
      try {
        const res = await fetch(e.request);
        if (res.ok) await cache.put(e.request, res.clone());
        return res;
      } catch (err) {
        const hit = await cache.match(e.request);
        if (hit) return hit;
        throw err;
      }
    }),
  );
});
