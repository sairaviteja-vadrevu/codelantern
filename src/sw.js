/* The service worker: it keeps the site on the device, so it opens without a connection.
   `offline` in vite.config.ts fills in the three values below and writes the result to dist/sw.js. */
const VERSION = '__VERSION__'
/** Lessons, pages, fonts, pictures: saved on the first visit */
const FILES = new Set(__FILES__)
/** Python, PostgreSQL and the tokenizer, about 30 MB: saved when they are first used, or when the reader asks */
const HEAVY = new Set(__HEAVY__)
const site = 'codelantern-' + VERSION, heavy = 'codelantern-heavy'

self.addEventListener('install', (e) => {
  // Files in /assets/ have a new name when they change. The others keep theirs, so ask the server again
  e.waitUntil(caches.open(site).then((c) => c.addAll([...FILES].map((f) => new Request(f, { cache: f.startsWith('/assets/') ? 'default' : 'reload' })))))
})

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('codelantern-') && name !== site && name !== heavy) await caches.delete(name)
    const c = await caches.open(heavy)
    for (const r of await c.keys()) if (!HEAVY.has(new URL(r.url).pathname)) await c.delete(r)
    await self.clients.claim()
  })())
})

/** A missing file is answered with the start page, which must never be saved as Python */
const good = (r) => r.ok && !r.headers.get('content-type')?.includes('text/html')

async function big(path, request) {
  const c = await caches.open(heavy), had = await c.match(path)
  if (had) return had
  const r = await fetch(request)
  // No room left on the device is no reason to fail
  if (good(r)) await c.put(path, r.clone()).catch(() => {})
  return r
}

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  const file = FILES.has(url.pathname)
  // Every address is the same page. It picks the lesson itself
  if (request.mode === 'navigate' && (!file || url.pathname === '/')) e.respondWith(caches.match('/', { cacheName: site }).then((r) => r ?? fetch(request)))
  else if (file) e.respondWith(caches.match(url.pathname, { cacheName: site }).then((r) => r ?? fetch(request)))
  else if (HEAVY.has(url.pathname)) e.respondWith(big(url.pathname, request))
})

self.addEventListener('message', (e) => {
  if (e.data === 'update') return void self.skipWaiting()
  const count = async () => { const c = await caches.open(heavy); return (await Promise.all([...HEAVY].map((f) => c.match(f)))).filter(Boolean).length === HEAVY.size }
  if (e.data === 'heavy?') e.waitUntil(count().then((all) => e.ports[0].postMessage(all)))
  if (e.data === 'heavy') e.waitUntil(Promise.all([...HEAVY].map((f) => big(f, f))).then(count, () => false).then((all) => e.ports[0].postMessage(all)))
})
