import assert from 'node:assert/strict'
import { execFile, execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import net from 'node:net'
import { tmpdir } from 'node:os'
import { test } from 'node:test'
import { promisify } from 'node:util'
import ssh2 from 'ssh2'
import { parse } from 'yaml'
import { openChat } from '../network/chat.js'
import { getProduct } from '../request/api.js'
import { root, sleep } from './helpers.js'
import { env, py, serve, skip } from './py.js'
import { tinyRedis } from './tiny-redis.js'

const o = { skip, concurrency: true }
const run = promisify(execFile)
const json = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

test('python, one by one', o, async (t) => { await Promise.all([
  t.test('the files that are not servers', async () => {
    const { stdout } = await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', 'test/python/parts_check.py'], { cwd: root, env }).catch((e) => { throw new Error(e.stdout) })
    assert.match(stdout, /8 passed/)
  }),
  t.test('request: every status, and no secrets', async () => {
    const url = await serve('request', 4210)
    const real = globalThis.fetch
    const status = async (p) => (await real(url + p)).status
    assert.deepEqual([await status('/api/products/1'), await status('/api/products/9'), await status('/api/products/mug')], [200, 404, 400])
    const broken = await real(url + '/api/broken')
    assert.equal(broken.status, 500)
    assert.deepEqual(await broken.json(), { error: 'Something went wrong' })
    assert.match(url.log(), /database password is wrong/)
  }),
  t.test('network: chat and TCP', async () => {
    const kids = ['chat_server', 'tcp_server'].map((f, i) => spawn(py, [`network/${f}.py`], { cwd: root, env: { ...env, PORT: 4212 + i } }))
    await sleep(1200)
    const a = [], b = []
    const one = openChat('ws://127.0.0.1:4212', (x) => a.push(x)), two = openChat('ws://127.0.0.1:4212', (x) => b.push(x))
    await sleep(400)
    assert.equal(one.send('hello'), true)
    await sleep(200)
    assert.deepEqual([a, b], [['hello'], ['hello']])
    one.close(); two.close()
    const s = net.connect(4213, '127.0.0.1').setEncoding('utf8')
    let got = ''
    s.on('data', (d) => { got += d })
    s.write('hel'); await sleep(80)
    assert.equal(got, '')
    s.write('lo\nand '); await sleep(80); s.write('bye\n'); await sleep(80)
    assert.equal(got, 'You said: hello\nYou said: and bye\n')
    s.end(); kids.forEach((k) => k.kill())
  }),
  t.test('names and locks: cookie, CORS, HTTPS header', async () => {
    const url = await serve('names-and-locks', 4214)
    const r = await fetch(url + '/login', { method: 'POST', headers: { Origin: 'https://shop.example' } })
    assert.match(r.headers.get('set-cookie'), /^session=[\w-]{43}; HttpOnly; Max-Age=604800; Path=\/; SameSite=lax; Secure$/)
    assert.equal(r.headers.get('access-control-allow-origin'), 'https://shop.example')
    assert.equal(r.headers.get('access-control-allow-credentials'), 'true')
    assert.match(r.headers.get('strict-transport-security'), /max-age=\d+/)
    const other = await fetch(url + '/login', { method: 'POST', headers: { Origin: 'https://evil.example' } })
    assert.equal(other.headers.get('access-control-allow-origin'), null)
  }),
  t.test('vps: health', async () => {
    const url = await serve('vps', 4215, {}, 'health:app')
    const r = await fetch(url + '/health'), body = await r.json()
    assert.equal(r.status, body.diskUsed < 90 ? 200 : 503)
    assert.ok(body.cpu >= 0 && body.diskUsed > 0)
  }),
  t.test('ssh: runs a command, reports failure, refuses an impostor', async () => {
    const dir = mkdtempSync(tmpdir() + '/hops-')
    for (const k of ['host', 'me']) execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', `${dir}/${k}`])
    const server = new ssh2.Server({ hostKeys: [readFileSync(dir + '/host')] }, (c) => {
      c.on('error', () => {})
      c.on('authentication', (x) => x.method === 'publickey' && x.username === 'deploy' ? x.accept() : x.reject(['publickey']))
      c.on('session', (ok) => ok().on('exec', (yes, no, { command }) => {
        const s = yes()
        if (command === 'uptime') { s.write('up 3 days\n'); s.exit(0) } else { s.stderr.write('nope'); s.exit(1) }
        s.end()
      }))
    })
    await new Promise((r) => server.listen(0, '127.0.0.1', r))
    const fingerprint = execFileSync('ssh-keygen', ['-lf', dir + '/host.pub']).toString().split(' ')[1]
    const go = (command, print = fingerprint) => run(py, ['-c', `from run import run; print(run('${command}', host='127.0.0.1', port=${server.address().port}, username='deploy', key_file='${dir}/me', fingerprint='${print}'), end='')`], { cwd: root + 'ssh', env })
    assert.equal((await go('uptime')).stdout, 'up 3 days\n')
    await assert.rejects(go('oops'), /Exit code 1: nope/)
    await assert.rejects(go('uptime', 'SHA256:wrong'), /Wrong host key/)
    server.close(); rmSync(dir, { recursive: true })
  }),
  t.test('go live: finishes before it stops, and the workflow tests first', async () => {
    const url = await serve('go-live', 4216, {}, 'main:app', ['--timeout-graceful-shutdown', '10'])
    assert.equal((await fetch(url + '/health')).status, 200)
    const code = new Promise((r) => url.kid.on('exit', r))
    url.kid.kill('SIGTERM')
    await code
    assert.match(url.log(), /Close it here/)
    assert.match((await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider'], { cwd: root + 'go-live', env })).stdout, /1 passed/)
    const runs = parse(readFileSync(root + 'go-live/deploy-python.yml', 'utf8')).jobs.deploy.steps.map((s) => s.run ?? '')
    const at = (x) => runs.findIndex((r) => r.includes(x))
    assert.ok(at('pytest') > 0 && at('python -m pytest') < at('rsync'))
    for (const r of runs.filter(Boolean)) execFileSync('bash', ['-n', '-c', r.replace(/\$\{\{.*?\}\}/g, 'x')])
  }),
  t.test('scale: two servers share one basket', async () => {
    const redis = await tinyRedis()
    const more = { REDIS_URL: process.env.REDIS_URL ?? redis.url }
    const [a, b] = await Promise.all([serve('scale', 4217, more, 'basket:app'), serve('scale', 4218, more, 'basket:app')])
    const post = (url, item, cookie = '') => fetch(url + '/basket', { ...json({ item }), headers: { 'Content-Type': 'application/json', cookie } })
    const first = await post(a, 'mug'), cookie = first.headers.get('set-cookie').split(';')[0]
    assert.deepEqual(await (await post(b, 'lamp', cookie)).json(), ['mug', 'lamp'])
    a.kid.kill()
    assert.deepEqual(await (await fetch(b + '/basket', { headers: { cookie } })).json(), ['mug', 'lamp'])
    const planted = await post(b, 'x', 'session=planted')
    assert.doesNotMatch(planted.headers.get('set-cookie'), /planted/)
    redis.server.close()
  }),
  t.test('design: metrics by pattern, and one log line for each request', async () => {
    const url = await serve('design', 4219, {}, 'watch:app')
    await fetch(url + '/users/1'); await fetch(url + '/users/2')
    const text = await (await fetch(url + '/metrics/')).text()
    assert.match(text, /http_request_seconds_count\{method="GET",route="\/users\/\{user_id\}",status="200"\} 2/)
    assert.match(url.log(), /"route": "\/users\/\{user_id\}", "status": 200, "seconds":/)
  }),
  t.test('cache: headers', async () => {
    const tmp = mkdtempSync(tmpdir() + '/hops-')
    mkdirSync(tmp + '/dist/assets', { recursive: true }); writeFileSync(tmp + '/dist/assets/app.3f9a1c.js', '1')
    const kid = spawn(py, ['-m', 'uvicorn', 'headers:app', '--app-dir', root + 'cache', '--port', '4220'], { cwd: tmp, env })
    const get = async (p) => (await fetch('http://127.0.0.1:4220' + p)).headers.get('cache-control')
    for (let i = 0; i < 100; i++) { try { await get('/'); break } catch { await sleep(50) } }
    assert.deepEqual([await get('/assets/app.3f9a1c.js'), await get('/api/menu'), await get('/api/me')], ['public, max-age=31536000, immutable', 'public, max-age=60, s-maxage=600', 'no-store'])
    kid.kill(); rmSync(tmp, { recursive: true })
  }),
  t.test('stacks and queues: 202 now, the email later', async () => {
    const url = await serve('stacks-queues', 4221, { PYTHONUNBUFFERED: '1' })
    assert.equal((await fetch(url + '/welcome', json({ email: 'a@b.example' }))).status, 202)
    assert.equal((await fetch(url + '/welcome', json({ email: 'nope' }))).status, 422)
    await sleep(500)
    assert.match(url.log(), /Sent to a@b\.example/)
  }),
  t.test('rate limiting: the server and the shared count', async () => {
    // Start well inside a minute, so the count does not begin again halfway
    if (Date.now() % 60_000 > 52_000) await sleep(60_500 - (Date.now() % 60_000))
    const url = await serve('rate-limiting', 4222)
    const codes = await Promise.all(Array.from({ length: 103 }, () => fetch(`${url}/api/stars`).then((r) => r.status)))
    assert.deepEqual([codes.filter((c) => c === 200).length, codes.filter((c) => c === 429).length], [100, 3])
    assert.ok(Number((await fetch(`${url}/api/stars`)).headers.get('retry-after')) > 0)
    const login = async (name, password) => (await fetch(`${url}/login`, json({ name, password }))).status
    for (let i = 0; i < 7; i++) assert.equal(await login('juno', 'letters-with-wings'), 200)
    for (let i = 0; i < 5; i++) assert.equal(await login('mira', 'x'), 401)
    assert.deepEqual([await login('MIRA', 'x'), await login('tobin', 'x')], [429, 401])
    const redis = await tinyRedis()
    const { stdout } = await run(py, ['-c', `
from redis import Redis
from shared import shared_limit
check = shared_limit(Redis.from_url('${process.env.REDIS_URL ?? redis.url}'), limit=2, seconds=60)
print([check('test-a', t) for t in (45, 46, 47, 60)])`], { cwd: root + 'rate-limiting', env })
    assert.equal(stdout.trim(), "[{'ok': True, 'left': 1, 'retry_after': 15}, {'ok': True, 'left': 0, 'retry_after': 14}, {'ok': False, 'left': 0, 'retry_after': 13}, {'ok': True, 'left': 1, 'retry_after': 60}]")
    redis.server.close()
  }),
  t.test('microservices: the page works without stock', async () => {
    const stock = await serve('microservices', 4223, {}, 'stock:app')
    const url = await serve('microservices', 4224, { STOCK_URL: 'http://127.0.0.1:4223' }, 'orders:app')
    const get = async (id) => { const r = await fetch(`${url}/product/${id}`); return [r.status, (await r.json()).left] }
    assert.deepEqual([await get('lantern'), await get('cloak'), (await get('ghost'))[0]], [[200, 3], [200, 0], 404])
    stock.kid.kill(); await sleep(200)
    for (let i = 0; i < 4; i++) assert.deepEqual(await get('lantern'), [200, 'unknown'])
    assert.match(url.log(), /Resting, not asking/)
  }),
]) })
