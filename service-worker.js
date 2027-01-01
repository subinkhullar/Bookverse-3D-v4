importScripts('./vendor/cache.js')
const key = 'bookverse-' + self.BUILD
async function fill() {
  const cache = await caches.open(key)
  await cache.addAll(self.ASSETS.map((url) => new Request(url, { cache: 'reload' })))
}
self.addEventListener('install', (e) => e.waitUntil(fill()))
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith('bookverse-') && k !== key)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('message', (e) => {
  if (e.data === 'activate') e.waitUntil(self.skipWaiting())
  if (e.data === 'refresh')
    e.waitUntil(
      fill().then(
        () => e.ports[0].postMessage('Offline cache refreshed'),
        () => e.ports[0].postMessage('Reconnect to refresh the cache'),
      ),
    )
})
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return
  e.respondWith(
    (async () => {
      const cache = await caches.open(key)
      const hit = await cache.match(e.request, { ignoreSearch: true })
      return (
        hit ||
        fetch(e.request).catch(() =>
          e.request.mode === 'navigate' ? cache.match('index.html') : Response.error(),
        )
      )
    })(),
  )
})
