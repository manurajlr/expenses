/* Lets the iPhone page open without internet. It keeps only the page's own files; your data never passes
   through here. The page itself: newest first, the kept copy when offline. The rest: the kept copy.
   Other pages of this address (the password vault) have their own. */
const CACHE = 'expenses-page-883e5abe3fbb', FILES = ['./', 'icon.png', 'icon-192.png', 'manifest.json', 'pdf-6.5.438.min.mjs', 'pdf-worker-6.5.438.min.mjs'], PAGE = new URL('./', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache:'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('expenses-page-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(PAGE)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), page = e.request.mode === 'navigate', saved = await cache.match(page ? PAGE : e.request, { ignoreSearch:true });
    if (saved && !page) return saved;
    try {
      const fresh = await fetch(page ? PAGE : e.request, { cache:'no-cache', signal:AbortSignal.timeout(saved ? 4000 : 30000) });
      if (!fresh.ok) throw Error(fresh.status);
      return fresh;
    } catch (err) { if (saved) return saved; throw err; }
  })());
});
