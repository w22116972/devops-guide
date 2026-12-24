// Offline service worker, shared verbatim by the learning sites. The build fills in the __PLACEHOLDERS__
// and writes the result to sw.js. All paths are relative to the worker's scope, so any base path works.
const PREFIX = '__PREFIX__'; // unique per site: every site lives on the same origin and shares CacheStorage
const VERSION = '__VERSION__';
const FILES = __FILES__; // { path: content hash }
const CACHE = PREFIX + VERSION;
const INDEX = '__index__'; // cache entry that stores FILES, so the next version can reuse unchanged files
const abs = (path) => new URL(path, self.registration.scope).href;

async function announce(message) {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const c of clients) if (c.url.startsWith(self.registration.scope)) c.postMessage({ offline: message });
}

async function previousCaches() {
  const found = [];
  for (const name of await caches.keys()) {
    if (!name.startsWith(PREFIX) || name === CACHE) continue;
    const cache = await caches.open(name);
    const index = await cache.match(abs(INDEX));
    if (index) found.push({ cache, files: await index.json() });
  }
  return found;
}

async function download() {
  const cache = await caches.open(CACHE);
  const old = await previousCaches();
  const queue = Object.entries(FILES);
  const total = queue.length;
  let done = 0;
  async function worker() {
    for (let item = queue.shift(); item; item = queue.shift()) {
      const [path, hash] = item;
      const url = abs(path);
      // Already there when an interrupted download is resumed.
      if (!(await cache.match(url))) {
        const same = old.find((o) => o.files[path] === hash);
        let res = same && (await same.cache.match(url));
        if (!res) {
          // The hash in the query bypasses stale copies in the CDN and the HTTP cache.
          const net = await fetch(url + '?v=' + hash, { cache: 'no-cache' });
          if (!net.ok) throw new Error(net.status + ' ' + path);
          // A fresh Response drops the ?v= URL and any redirect flag, which navigations reject.
          const type = net.headers.get('content-type') || 'application/octet-stream';
          res = new Response(await net.blob(), { headers: { 'content-type': type } });
        }
        await cache.put(url, res);
      }
      done += 1;
      if (done % 5 === 0) await announce({ state: 'progress', done, total });
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  await cache.put(abs(INDEX), new Response(JSON.stringify(FILES)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    download().catch(async (err) => {
      await announce({ state: 'error' });
      throw err; // keeps the files fetched so far; the next visit resumes
    }),
  );
  // No skipWaiting: an open page keeps its own version until the app is closed and reopened.
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request.url, { ignoreSearch: true });
      if (hit) return hit;
      if (request.mode === 'navigate') {
        const url = new URL(request.url);
        if (await cache.match(url.origin + url.pathname + '/')) {
          return Response.redirect(url.origin + url.pathname + '/' + url.search, 302);
        }
      }
      try {
        return await fetch(request);
      } catch (err) {
        const notFound = request.mode === 'navigate' && (await cache.match(abs('404.html')));
        return notFound || Response.error();
      }
    })(),
  );
});
