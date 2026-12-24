import assert from 'node:assert/strict'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { tinyRedis } from './tiny-redis.js'
import { LRUCache } from '../cache/lru.js'
import { browser, load, root, start } from './helpers.js'

test('server.js: miss, hit, expiry, then fresh after a change', async () => {
  const redis = await tinyRedis()
  // REDIS_URL lets you run this against a real Redis instead
  const { url } = await start('cache/server.js', 4101, { REDIS_URL: process.env.REDIS_URL ?? redis.url })
  const get = async () => { const r = await fetch(url + '/api/products/1'); return [r.headers.get('x-cache'), (await r.json()).price] }
  assert.deepEqual(await get(), ['MISS', 12])
  assert.deepEqual(await get(), ['HIT', 12])
  if (!process.env.REDIS_URL) {
    const left = redis.data.get('product:1').until - Date.now()
    assert.ok(left > 55_000 && left <= 60_000)
  }
  const put = await fetch(url + '/api/products/1/price', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{"price":17}' })
  assert.equal(put.status, 200)
  assert.deepEqual(await get(), ['MISS', 17])
  assert.equal((await fetch(url + '/api/products/99')).status, 404)
  redis.server.close()
})

test('headers.js sends the headers the lesson promises', async () => {
  const tmp = root + '.tmp/'
  mkdirSync(tmp + 'dist/assets', { recursive: true })
  writeFileSync(tmp + 'dist/assets/app.3f9a1c.js', '1')
  const { url } = await start('cache/headers.js', 4102, {}, tmp)
  const cc = async (p) => (await fetch(url + p)).headers.get('cache-control')
  assert.equal(await cc('/assets/app.3f9a1c.js'), 'public, max-age=31536000, immutable')
  assert.equal(await cc('/api/menu'), 'public, max-age=60, s-maxage=600')
  assert.equal(await cc('/api/me'), 'no-store')
  rmSync(tmp, { recursive: true })
})

test('lru.js drops whatever was used longest ago', () => {
  const c = new LRUCache(2)
  c.set('a', 1); c.set('b', 2); c.get('a'); c.set('c', 3)
  assert.equal(c.get('b'), undefined)
  assert.equal(c.get('a'), 1)
  assert.equal(c.get('c'), 3)
  c.set('a', 9)
  assert.equal(c.map.size, 2)
  assert.equal(c.get('a'), 9)
})

test('Product.jsx: a second visit uses the copy, a price change fetches again', async () => {
  await browser()
  const { Product } = await load('cache/Product.jsx')
  const { createElement: h } = await import('react')
  const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
  const { render, screen, fireEvent, cleanup } = await import('@testing-library/react')
  let price = 12, reads = 0
  globalThis.fetch = async (_, o) => {
    if (o?.method === 'PUT') { price = JSON.parse(o.body).price; return { ok: true } }
    reads++
    return { ok: true, json: async () => ({ id: 1, name: 'Mug', price }) }
  }
  const client = new QueryClient()
  const page = () => render(h(QueryClientProvider, { client }, h(Product, { id: 1 })), { container: document.getElementById('root') })
  page()
  await screen.findByText('Price: 12', {}, { container: document.body })
  cleanup(); page()
  screen.getByText('Price: 12')
  assert.equal(reads, 1)
  fireEvent.click(screen.getByText('Raise the price'))
  await screen.findByText('Price: 17')
  assert.equal(reads, 2)
  cleanup(); client.clear()
})
