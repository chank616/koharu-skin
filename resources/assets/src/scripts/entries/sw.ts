import { registerRoute } from 'workbox-routing'
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'

const oneWeek = 7 * 24 * 3600

declare const self: ServiceWorkerGlobalScope

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.delete('javascript-v1'),
      caches.delete('stylesheet-v1'),
      self.clients.claim(),
    ]),
  )
})

//#region Pictures
registerRoute(
  /\/preview\/\d+/,
  new CacheFirst({
    cacheName: 'texture-preview-v2',
    fetchOptions: {
      credentials: 'omit',
    },
    plugins: [
      new ExpirationPlugin({ maxAgeSeconds: oneWeek, purgeOnQuotaError: true }),
    ],
  }),
)

registerRoute(
  /\/app\/.*\.webp/,
  new StaleWhileRevalidate({
    cacheName: 'webp-resource-v1',
    fetchOptions: {
      credentials: 'omit',
    },
  }),
)

registerRoute(
  /\/avatar\/\d+/,
  new CacheFirst({
    cacheName: 'avatar-v2',
    fetchOptions: {
      credentials: 'omit',
    },
    plugins: [new ExpirationPlugin({ maxAgeSeconds: oneWeek })],
  }),
)

//#endregion

// Cache only versioned assets. Workbox includes the full query in the cache key.
registerRoute(
  ({ url }) => {
    if (url.origin !== self.location.origin) return false
    if (/^\/app\/[^/]+\.[\w-]{7}\.(js|css)$/.test(url.pathname)) return true
    return (
      /^\/plugins\/.+\.(js|css)$/.test(url.pathname) &&
      ['v', 'version', 'rev'].some((key) => !!url.searchParams.get(key))
    )
  },
  new CacheFirst({
    cacheName: 'versioned-assets-v1',
    plugins: [
      new ExpirationPlugin({ maxAgeSeconds: 365 * 86400, maxEntries: 256 }),
    ],
  }),
)

//#region Fonts
registerRoute(
  ({ request }) => request.destination === 'font',
  new StaleWhileRevalidate({
    cacheName: 'font-v1',
    fetchOptions: {
      credentials: 'omit',
      mode: 'cors',
    },
    plugins: [new ExpirationPlugin({ maxEntries: 12 })],
  }),
)
//#endregion
