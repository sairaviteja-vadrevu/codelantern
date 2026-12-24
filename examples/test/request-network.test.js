import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import http from 'node:http'
import net from 'node:net'
import { test } from 'node:test'
import vm from 'node:vm'
import { openChat } from '../network/chat.js'
import { getProduct } from '../request/api.js'
import { runAll } from '../request/pool.js'
import { root, sleep, start } from './helpers.js'

test('request: server and browser code agree on every status', async () => {
  const { url, log } = await start('request/server.js', 4110)
  const status = async (p) => (await fetch(url + p)).status
  assert.equal(await status('/api/products/1'), 200)
  assert.equal(await status('/api/products/9'), 404)
  assert.equal(await status('/api/products/mug'), 400)
  const broken = await fetch(url + '/api/broken')
  assert.equal(broken.status, 500)
  assert.deepEqual(await broken.json(), { error: 'Something went wrong' })
  assert.match(log(), /database password is wrong/)

  const real = globalThis.fetch
  globalThis.fetch = (p, o) => real(url + p, o)
  assert.equal((await getProduct(1)).name, 'Mug')
  assert.equal(await getProduct(9), null)
  await assert.rejects(getProduct('mug'), /problem \(400\)/)
  globalThis.fetch = (p, o) => real('http://127.0.0.1:1' + p, o)
  await assert.rejects(getProduct(1), /Could not reach/)

  const slow = http.createServer(() => {}).listen(4111)
  const timeout = AbortSignal.timeout
  AbortSignal.timeout = () => timeout.call(AbortSignal, 80)
  globalThis.fetch = (p, o) => real('http://127.0.0.1:4111' + p, o)
  await assert.rejects(getProduct(1), /took too long/)
  AbortSignal.timeout = timeout; globalThis.fetch = real
  slow.closeAllConnections(); slow.close()
})

test('request: timing.js prints the four parts', () => {
  let table
  const t = { domainLookupStart: 0, domainLookupEnd: 20, connectStart: 20, connectEnd: 60, requestStart: 60, responseStart: 160, responseEnd: 170 }
  vm.runInNewContext(readFileSync(root + 'request/timing.js', 'utf8'), { performance: { getEntriesByType: () => [t] }, console: { table: (x) => { table = x } } })
  assert.deepEqual(Object.values(table), [20, 40, 100, 10])
})

test('request: runAll keeps the order and the limit', async () => {
  let now = 0, most = 0
  const jobs = [30, 5, 20, 1, 10].map((ms, i) => async () => { most = Math.max(most, ++now); await sleep(ms); now--; return i })
  assert.deepEqual(await runAll(jobs, 2), [0, 1, 2, 3, 4])
  assert.equal(most, 2)
  assert.deepEqual(await runAll([], 3), [])
})

test('network: chat passes messages on and comes back after a drop', async () => {
  let server = await start('network/chat-server.js', 4112)
  const a = [], b = []
  const one = openChat('ws://127.0.0.1:4112', (t) => a.push(t))
  const two = openChat('ws://127.0.0.1:4112', (t) => b.push(t))
  assert.equal(one.send('too early'), false)
  await sleep(200)
  assert.equal(one.send('hello'), true)
  await sleep(100)
  assert.deepEqual([a, b], [['hello'], ['hello']])
  server.kid.kill()
  await sleep(100)
  await start('network/chat-server.js', 4112)
  for (let i = 0; i < 100 && !two.send('back'); i++) await sleep(100)
  await sleep(1500)
  assert.ok(b.includes('back'))
  one.close(); two.close()
})

test('network: tcp-server waits for whole lines', async () => {
  const { spawn } = await import('node:child_process')
  const kid = spawn('node', [root + 'network/tcp-server.js'], { env: { ...process.env, PORT: 4113 } })
  await sleep(500)
  const s = net.connect(4113, '127.0.0.1').setEncoding('utf8')
  let got = ''
  s.on('data', (d) => { got += d })
  s.write('hel'); await sleep(50)
  assert.equal(got, '')
  s.write('lo\nand '); await sleep(50); s.write('bye\n'); await sleep(50)
  assert.equal(got, 'You said: hello\nYou said: and bye\n')
  s.end(); kid.kill()
})
