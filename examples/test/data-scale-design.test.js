import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import { test } from 'node:test'
import { decode, encode } from '../design/base62.js'
import { RateLimiter } from '../scale/bucket.js'
import { getWithRetry } from '../scale/retry.js'
import { browser, load, root, sleep, start } from './helpers.js'
import { tinyRedis } from './tiny-redis.js'

test('data: schema, transfer, paging and the interview query, on Postgres', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create()
  const server = new PGLiteSocketServer({ db, port: 4130, host: '127.0.0.1' })
  await server.start()
  await db.exec(readFileSync(root + 'data/schema.sql', 'utf8'))
  await db.exec(`INSERT INTO accounts VALUES (1,'Asha',100),(2,'Ben',0),(3,'Chen',5);
    INSERT INTO orders (account_id, item) SELECT 1, 'item ' || n FROM generate_series(1,45) n; INSERT INTO orders (account_id,item) VALUES (3,'mug')`)
  process.env.DATABASE_URL = 'postgres://postgres:postgres@127.0.0.1:4130/postgres?sslmode=disable'
  const { ordersPage, pool, transfer } = await import('../data/bank.js')
  const balances = async () => (await db.query('SELECT balance FROM accounts ORDER BY id')).rows.map((r) => r.balance)

  await transfer(1, 2, 50)
  assert.deepEqual(await balances(), [50, 50, 5])
  await assert.rejects(transfer(1, 2, 500), /Not enough/)
  await assert.rejects(transfer(1, 99, 10), /No such account/)
  await assert.rejects(transfer(1, 2, -5), /valid amount/)
  assert.deepEqual(await balances(), [50, 50, 5])

  const sizes = []
  let next = null
  do { const p = await ordersPage(1, next); sizes.push(p.orders.length); next = p.next } while (next)
  assert.deepEqual(sizes, [20, 20, 5])

  const none = await db.query(readFileSync(root + 'data/no-orders.sql', 'utf8'))
  assert.deepEqual(none.rows.map((r) => r.owner), ['Ben'])
  await db.exec('SET enable_seqscan = off')
  const plan = await db.query('EXPLAIN SELECT id FROM orders WHERE account_id = 1 ORDER BY id DESC LIMIT 20')
  assert.match(JSON.stringify(plan.rows), /Index (Only )?Scan/)
  await pool.end(); await server.stop(); await db.close()
})

test('scale: two servers share one basket through Redis', async () => {
  const redis = await tinyRedis()
  const env = { REDIS_URL: process.env.REDIS_URL ?? redis.url, SESSION_SECRET: 'test' }
  const a = await start('scale/basket.js', 4131, env), b = await start('scale/basket.js', 4132, env)
  const post = (url, item, cookie = '') => fetch(url + '/basket', { method: 'POST', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify({ item }) })
  const first = await post(a.url, 'mug')
  const cookie = first.headers.get('set-cookie').split(';')[0]
  assert.deepEqual(await (await post(b.url, 'lamp', cookie)).json(), ['mug', 'lamp'])
  a.kid.kill()
  assert.deepEqual(await (await fetch(b.url + '/basket', { headers: { cookie } })).json(), ['mug', 'lamp'])
  redis.server.close()
})

test('scale: getWithRetry comes back from a busy server, and gives up in the end', async () => {
  let hits = 0
  const server = http.createServer((q, r) => { hits++; r.statusCode = q.url === '/down' || hits < 3 ? 503 : q.url === '/bad' ? 400 : 200; r.end('ok') }).listen(4133)
  const o = { firstWait: 5 }
  assert.equal((await getWithRetry('http://127.0.0.1:4133/', o)).status, 200)
  assert.equal(hits, 3)
  assert.equal((await getWithRetry('http://127.0.0.1:4133/bad', o)).status, 400)
  assert.equal(hits, 4)
  await assert.rejects(getWithRetry('http://127.0.0.1:4133/down', o), /Still busy \(503\)/)
  assert.equal(hits, 8)
  server.closeAllConnections(); server.close()
})

test('scale: the bucket allows a burst, then a steady drip', () => {
  let t = 0
  const l = new RateLimiter({ size: 3, perSecond: 1, now: () => t })
  assert.deepEqual([1, 2, 3, 4].map(() => l.allow('a')), [true, true, true, false])
  assert.equal(l.allow('b'), true)
  t = 1000
  assert.deepEqual([l.allow('a'), l.allow('a')], [true, false])
  t = 60_000
  assert.deepEqual([1, 2, 3, 4].map(() => l.allow('a')), [true, true, true, false])
})

test('design: shorten, follow, and count in batches', async () => {
  const { url, log } = await start('design/server.js', 4134)
  const post = (body) => fetch(url + '/api/links', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  for (const bad of ['nope', 'javascript:alert(1)', undefined]) assert.equal((await post({ url: bad })).status, 400)
  const made = await post({ url: 'https://example.com/a' })
  assert.equal(made.status, 201)
  const { code } = await made.json()
  assert.equal(code.length, 8)
  for (let i = 0; i < 3; i++) {
    const r = await fetch(`${url}/${code}`, { redirect: 'manual' })
    assert.deepEqual([r.status, r.headers.get('location')], [302, 'https://example.com/a'])
  }
  assert.equal((await fetch(url + '/missing')).status, 404)
  await sleep(1200)
  const counts = [...log().matchAll(/: (\d+) \}/g)].reduce((n, m) => n + Number(m[1]), 0)
  assert.equal(counts, 3)
})

test('design: watch.js logs each request and counts by pattern', async () => {
  const { url, log } = await start('design/watch.js', 4135)
  await fetch(url + '/users/1'); await fetch(url + '/users/2')
  const text = await (await fetch(url + '/metrics')).text()
  assert.match(text, /http_request_seconds_count\{method="GET",route="\/users\/:id",status="200"\} 2/)
  assert.match(log(), /"route":"\/users\/:id","status":200,"seconds":/)
})

test('design: base62 goes there and back', () => {
  assert.equal(encode(125), '21')
  assert.equal(encode(0), '0')
  for (const n of [1, 61, 62, 3843, 916132831, 2 ** 45]) assert.equal(decode(encode(n)), n)
})

test('data and design: the React examples work', async () => {
  await browser()
  const { createElement: h } = await import('react')
  const { QueryClient, QueryClientProvider } = await import('@tanstack/react-query')
  const { render, screen, fireEvent, cleanup } = await import('@testing-library/react')
  const container = () => ({ container: document.getElementById('root') })

  const { Orders } = await load('data/Orders.jsx')
  const asked = []
  globalThis.fetch = async (u) => { asked.push(u); return { ok: true, json: async () => u.includes('before') ? { orders: [{ id: 1, item: 'Lamp' }], next: null } : { orders: [{ id: 2, item: 'Mug' }], next: 2 } } }
  const client = new QueryClient()
  render(h(QueryClientProvider, { client }, h(Orders)), container())
  fireEvent.click(await screen.findByText('Show more'))
  await screen.findByText('Lamp')
  screen.getByText('Mug')
  assert.equal(screen.queryByText('Show more'), null)
  assert.deepEqual(asked, ['/api/orders', '/api/orders?before=2'])
  cleanup(); client.clear()

  const { Shorten } = await load('design/Shorten.jsx')
  let reply = { ok: true, json: async () => ({ code: 'abc' }) }, sent
  globalThis.fetch = async (_, o) => { sent = JSON.parse(o.body); if (!reply) throw new TypeError('offline'); return reply }
  render(h(Shorten), container())
  const go = () => { fireEvent.change(screen.getByLabelText('Long link'), { target: { value: 'https://example.com/a' } }); fireEvent.submit(document.querySelector('form')) }
  go(); assert.equal((await screen.findByRole('link')).textContent, 'https://shop.example/abc')
  assert.deepEqual(sent, { url: 'https://example.com/a' })
  reply = { ok: false, json: async () => ({ error: 'That is not a web address' }) }
  go(); await screen.findByText('That is not a web address')
  reply = null
  go(); await screen.findByText(/Could not reach/)
  cleanup()
})
