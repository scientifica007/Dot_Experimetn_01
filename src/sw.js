// The build generates an immutable cache revision and exact shell manifest.
importScripts("./revision.js");
const scope = self.registration.scope;
const family = 'ppms-shell:' + scope + ':';
const version = family + self.PPMS_REVISION;
const paths = self.PPMS_FILES;
const assets = new Set(paths.map(path => new URL(path, scope).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll([...assets].map(url => new Request(url,{cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(family) && key !== version).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !assets.has(request.url)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(request) ?? fetch(request);
  })());
});
