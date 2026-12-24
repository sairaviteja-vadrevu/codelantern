import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { real } from '../../src/data/real.ts'
import { breaker } from '../microservices/breaker.js'
import { once } from '../message-queues/once.js'
import { sharedLimit } from '../rate-limiting/shared.js'
import { slidingLimit } from '../rate-limiting/window.js'
import { card, Checkout, voucher } from '../solid/checkout.js'
import { Emitter } from '../solid/emitter.js'
import { mailAdapter, makeStorage, show, withTimer } from '../solid/patterns.js'
import { browser, load, root, sleep, start } from './helpers.js'

const code = (slug, scene) => real[slug].rows.find((r) => r.scene === scene).code
const json = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

test('sql or nosql: both files and the lines in the lesson run', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  let db = await PGlite.create()
  const last = async (file) => (await db.exec(readFileSync(root + file, 'utf8'))).filter((r) => r.fields.length).map((r) => r.rows)
  assert.deepEqual((await last('sql-nosql/tables.sql'))[0], [{ name: 'Tobin', books: 2 }])
  await assert.rejects(db.query("INSERT INTO loans (pupil_id, book) VALUES (99, 'x')"), /foreign key/)
  assert.deepEqual(await last('sql-nosql/documents.sql'), [[{ name: 'Cloak' }, { name: 'Scarf' }], [{ name: 'Lantern', volts: '12' }]])
  await db.close()
  db = await PGlite.create()
  await db.exec(code('sql-nosql', 1) + "INSERT INTO pupils VALUES (1, 'Mira', 0), (2, 'Tobin', 1)")
  assert.deepEqual((await db.query(code('sql-nosql', 2))).rows, [{ name: 'Tobin' }])
  const [table, index, ask] = code('sql-nosql', 5).split('\n')
  await db.exec(table + index + `INSERT INTO trunks VALUES ('Tobin', '["kite", {"socks": 9}]'), ('Juno', '["clock"]')`)
  assert.deepEqual((await db.query(ask)).rows, [{ owner: 'Tobin' }])
  await db.close()
})
test('message queues: order, crash, retry, give up, both or neither', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create()
  const server = new PGLiteSocketServer({ db, port: 4181, host: '127.0.0.1' })
  await server.start()
  await db.exec(readFileSync(root + 'message-queues/jobs.sql', 'utf8'))
  process.env.DATABASE_URL = 'postgres://postgres:postgres@127.0.0.1:4181/postgres?sslmode=disable'
  const { add, pool, take } = await import('../message-queues/queue.js')
  const { work } = await import('../message-queues/worker.js')
  const later = () => db.exec("UPDATE jobs SET run_at = now() - interval '1 second' WHERE done_at IS NULL")

  await add('email', { n: 1 }); await add('email', { n: 2 })
  assert.deepEqual((await take()).data, { n: 1 })
  assert.deepEqual((await take()).data, { n: 2 })
  assert.equal(await take(), undefined) // both hidden, as if two workers had crashed
  await later()

  const seen = [], stop = new AbortController(), error = console.error
  console.error = () => {}
  const running = work({ email: async ({ n }) => { seen.push(n); if (n === 2) throw new Error('mail is down') } }, { signal: stop.signal })
  for (let i = 0; i < 8; i++) { await sleep(150); await later(); await sleep(400) }
  stop.abort(); await running
  console.error = error
  assert.equal(seen.filter((n) => n === 1).length, 1)
  assert.equal(seen.filter((n) => n === 2).length, 4) // the first take was try 1 of 5
  const { rows } = await db.query('SELECT tries, error, done_at IS NOT NULL AS done FROM jobs ORDER BY id')
  assert.deepEqual(rows, [{ tries: 2, error: null, done: true }, { tries: 5, error: 'mail is down', done: false }])

  const c = await pool.connect()
  await c.query('BEGIN'); await add('email', { n: 3 }, c); await c.query('ROLLBACK'); c.release()
  assert.equal((await db.query('SELECT count(*)::int AS n FROM jobs')).rows[0].n, 2)
  await pool.end(); await server.stop(); await db.close()
})
test('message queues: once is once, but a failure may try again', async () => {
  let n = 0
  const send = once(async (fail) => { const mine = ++n; await sleep(5); if (fail) throw new Error('no'); return mine })
  assert.deepEqual(await Promise.all([send('a'), send('a'), send('b')]), [1, 1, 2])
  await assert.rejects(send('c', true)); await sleep(1)
  assert.equal(await send('c'), 4)
})
test('rate limiting: the server, the window and the shared count', async () => {
  const { url } = await start('rate-limiting/server.js', 4182)
  const codes = await Promise.all(Array.from({ length: 103 }, () => fetch(`${url}/api/stars`).then((r) => r.status)))
  assert.deepEqual([codes.filter((c) => c === 200).length, codes.filter((c) => c === 429).length], [100, 3])
  const no = await fetch(`${url}/api/stars`)
  assert.ok(Number(no.headers.get('retry-after')) > 0)
  const login = async (name, password) => (await fetch(`${url}/login`, json({ name, password }))).status
  for (let i = 0; i < 7; i++) assert.equal(await login('juno', 'letters-with-wings'), 200)
  for (let i = 0; i < 5; i++) assert.equal(await login('mira', 'x'), 401)
  assert.equal(await login('MIRA', 'x'), 429)
  assert.equal(await login('tobin', 'x'), 401)

  const allow = slidingLimit(2, 1000)
  assert.deepEqual([0, 500, 900, 1001, 1400, 1500].map((t) => allow('a', t)), [true, true, false, true, false, true])
  assert.ok(allow('b', 900))

  const counts = new Map(), ends = new Map()
  const redis = { multi: () => { const out = []; const m = { incr: (k) => { counts.set(k, (counts.get(k) ?? 0) + 1); out.push(counts.get(k)); return m }, expire: (k, s) => { ends.set(k, s); out.push(1); return m }, exec: async () => out }; return m } }
  const limit = sharedLimit(redis, { limit: 2, seconds: 60 })
  assert.deepEqual(await limit('a', 45_000), { ok: true, left: 1, retryAfter: 15 })
  await limit('a', 46_000)
  assert.equal((await limit('a', 47_000)).ok, false)
  assert.ok((await limit('a', 60_000)).ok)
  assert.equal(ends.size, 2)

  const bucket = new Function('tokens', 'size', 'seconds', 'perSecond', `${code('rate-limiting', 4)}\nreturn tokens`)
  assert.deepEqual([bucket(3, 3, 9, 1), bucket(0, 3, 0.5, 1), bucket(0, 3, 2, 1)], [2, 429, 1])
})
test('microservices: the page works without stock, and the breaker rests', async () => {
  const stock = await start('microservices/stock.js', 4183)
  const { url } = await start('microservices/orders.js', 4184, { STOCK_URL: 'http://127.0.0.1:4183' })
  const get = async (id) => { const r = await fetch(`${url}/product/${id}`); return [r.status, (await r.json()).left] }
  assert.deepEqual(await get('lantern'), [200, 3])
  assert.deepEqual(await get('cloak'), [200, 0])
  assert.equal((await get('ghost'))[0], 404)
  stock.kid.kill(); await sleep(100)
  assert.deepEqual(await get('lantern'), [200, 'unknown'])

  let t = 0, asked = 0, sick = true
  const ask = breaker(async () => { asked++; if (sick) throw new Error('sick'); return 'ok' }, { failures: 3, restMs: 100, now: () => t })
  for (let i = 0; i < 5; i++) await assert.rejects(ask())
  assert.equal(asked, 3)
  t = 100; await assert.rejects(ask(), /sick/); await assert.rejects(ask(), /Resting/)
  t = 200; sick = false
  assert.equal(await ask(), 'ok'); assert.equal(await ask(), 'ok')
})
test('solid: checkout, patterns, emitter and the lines in the lesson', async () => {
  const mails = [], sendMail = async (...m) => { mails.push(m) }
  const order = { email: 'mira@town.example', items: [{ price: 30 }, { price: 12 }] }
  assert.equal(await new Checkout({ payment: card({ charge: async (sum) => ({ id: `c${sum}` }) }), sendMail }).buy(order), 'c42')
  assert.match(mails[0][1], /c42/)
  const shop = new Checkout({ payment: voucher(50), sendMail })
  assert.equal(await shop.buy(order), 'voucher-42')
  await assert.rejects(shop.buy(order), /not enough/)
  assert.equal(mails.length, 2)

  const items = [{ name: 'b', price: 1 }, { name: 'a', price: 2 }]
  assert.deepEqual([show(items, 'cheapest')[0].name, show(items, 'name')[0].name], ['b', 'a'])
  let sent; mailAdapter({ dispatchMessage: (m) => { sent = m } }).send('x', 'hi')
  assert.deepEqual(sent, { to: 'x', body: 'hi' })
  const box = makeStorage('memory'); box.set('k', 1); assert.equal(box.get('k'), 1); assert.throws(() => makeStorage('?'))
  let line; assert.equal(await withTimer(async function nap() { return 7 }, (l) => { line = l })(), 7); assert.match(line, /^nap took \d+ ms$/)

  const bell = new Emitter(), heard = []
  const stop = bell.on('knock', (n) => { heard.push(n); stop() })
  bell.on('knock', (n) => heard.push(-n)); bell.emit('knock', 1); bell.emit('knock', 2); bell.emit('nothing')
  assert.deepEqual(heard, [1, -1, -2])

  assert.equal(new Function(`${code('solid', 2)}\nreturn pay.voucher(3)`)(), 'voucher: 3')
  assert.equal(new Function(`${code('solid', 4)}\nreturn greetName('Juno')`)(), 'Hello Juno')
  assert.equal(new Function(`${code('solid', 5)}\nreturn welcome('Rafe', (t) => t)`)(), 'Welcome, Rafe!')
})
test('the React parts of the new topics work', async () => {
  await browser()
  const { createElement: h } = await import('react')
  const { act, cleanup, fireEvent, render, screen } = await import('@testing-library/react')
  const at = () => ({ container: document.getElementById('root') })
  const fetched = [], realFetch = globalThis.fetch
  const reply = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers })
  let answer
  globalThis.fetch = async (u, o) => { fetched.push(u); if (o?.signal?.aborted) throw o.signal.reason; return answer(u) }

  const { Search } = await load('rate-limiting/Search.jsx')
  answer = () => reply(200, ['Vega'])
  render(h(Search), at())
  const box = screen.getByLabelText('Search')
  for (const v of ['v', 've', 'veg']) fireEvent.change(box, { target: { value: v } })
  await screen.findByText('Vega')
  assert.deepEqual(fetched, ['/api/search?q=veg'])
  answer = () => reply(429, {}, { 'Retry-After': '7' })
  fireEvent.change(box, { target: { value: 'x' } })
  await screen.findByText(/again in 7 seconds/)
  cleanup()

  const { Export } = await load('message-queues/Export.jsx')
  let state = 'waiting'
  answer = () => reply(200, { id: 5, state, url: '/files/5' })
  render(h(Export), at())
  fireEvent.click(screen.getByText('Export my data'))
  await screen.findByText(/Working on it/); assert.ok(screen.getByText('Export my data').disabled)
  state = 'ready'
  await act(() => sleep(2100))
  assert.equal(screen.getByText('Download your file').getAttribute('href'), '/files/5')
  const n = fetched.length; await act(() => sleep(2100)); assert.equal(fetched.length, n)
  cleanup()

  const { CloakCard } = await load('solid/Card.jsx')
  let bought = 0
  render(h(CloakCard, { onBuy: () => bought++ }), at())
  assert.match(document.body.textContent, /€40\.00€30\.00/)
  fireEvent.click(screen.getByText('Put it in my basket')); assert.equal(bought, 1)
  cleanup(); globalThis.fetch = realFetch
})
