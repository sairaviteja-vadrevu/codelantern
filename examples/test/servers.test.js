import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { test } from 'node:test'
import ssh2 from 'ssh2'
import { parse } from 'yaml'
import { run } from '../ssh/run.js'
import worker from '../vps/worker.js'
import { load, root, sleep, start } from './helpers.js'

test('names and locks: cookie, CORS and HTTPS headers', async () => {
  const { url } = await start('names-and-locks/server.js', 4120)
  const r = await fetch(url + '/login', { method: 'POST', headers: { Origin: 'https://shop.example' } })
  assert.match(r.headers.get('set-cookie'), /^session=[\w-]{36}; Max-Age=604800; .*HttpOnly; Secure; SameSite=Lax$/)
  assert.equal(r.headers.get('access-control-allow-origin'), 'https://shop.example')
  assert.equal(r.headers.get('access-control-allow-credentials'), 'true')
  assert.match(r.headers.get('strict-transport-security'), /max-age=\d+/)
})

test('names and locks: api.js sends cookies to the right address', async () => {
  const { api } = await load('names-and-locks/api.js', { define: { 'import.meta.env.VITE_API_URL': '"https://api.shop.example"' } })
  const real = globalThis.fetch
  let seen
  globalThis.fetch = async (...a) => { seen = a; return { ok: true, json: async () => 1 } }
  await api('/me', { method: 'POST' })
  globalThis.fetch = real
  assert.deepEqual(seen, ['https://api.shop.example/me', { method: 'POST', credentials: 'include' }])
})

test('vps: health report, worker, and a setup script bash accepts', async () => {
  const { url } = await start('vps/health.js', 4121)
  const r = await fetch(url + '/health')
  const body = await r.json()
  assert.equal(r.status, body.diskUsed < 90 ? 200 : 503)
  assert.ok(body.cpu >= 0 && body.appMemoryMB > 0 && body.diskUsed > 0)
  assert.deepEqual(await (await worker.fetch(new Request('https://x.dev/api/hello?name=Asha'))).json(), { message: 'Hello Asha' })
  assert.equal((await worker.fetch(new Request('https://x.dev/no'))).status, 404)
  execFileSync('bash', ['-n', root + 'vps/setup.sh'])
})

test('ssh: OpenSSH reads both config files the way the lesson says', () => {
  const G = (host) => execFileSync('ssh', ['-G', '-F', root + 'ssh/config', host]).toString()
  assert.match(G('shop'), /^user deploy$/m)
  assert.match(G('shop'), /^hostname 203\.0\.113\.7$/m)
  assert.match(G('shop'), /^serveraliveinterval 60$/m)
  assert.match(G('shop-db'), /^localforward 5433 \[?localhost\]?:5432$/m)
  const dir = mkdtempSync(tmpdir() + '/hops-')
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', dir + '/host'])
  const T = execFileSync('/usr/sbin/sshd', ['-T', '-f', root + 'ssh/10-keys-only.conf', '-h', dir + '/host']).toString().toLowerCase()
  for (const line of ['passwordauthentication no', 'kbdinteractiveauthentication no', 'permitrootlogin no', 'allowusers deploy']) assert.ok(T.includes(line), line)
  rmSync(dir, { recursive: true })
})

test('ssh: run.js runs a command, reports failure and refuses an impostor', async () => {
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
  const blob = Buffer.from(readFileSync(dir + '/host.pub', 'utf8').split(' ')[1], 'base64')
  const fingerprint = 'SHA256:' + createHash('sha256').update(blob).digest('base64').replace(/=+$/, '')
  assert.ok(execFileSync('ssh-keygen', ['-lf', dir + '/host.pub']).toString().includes(fingerprint))
  const at = { host: '127.0.0.1', port: server.address().port, username: 'deploy', keyFile: dir + '/me', fingerprint }
  assert.equal(await run('uptime', at), 'up 3 days\n')
  await assert.rejects(run('oops', at), /Exit code 1: nope/)
  await assert.rejects(run('uptime', { ...at, fingerprint: 'SHA256:wrong' }), /[Hh]ost/)
  server.close(); rmSync(dir, { recursive: true })
})

test('go live: the app finishes what it started before it stops', async () => {
  const { url, kid, log } = await start('go-live/server.js', 4122)
  assert.equal((await fetch(url + '/health')).status, 200)
  const code = new Promise((r) => kid.on('exit', r))
  kid.kill('SIGTERM')
  assert.equal(await code, 0)
  assert.match(log(), /Finishing the last requests/)
})

test('go live: the workflow is valid YAML and tests before it deploys', () => {
  const y = parse(readFileSync(root + 'go-live/deploy.yml', 'utf8'))
  const runs = y.jobs.deploy.steps.map((s) => s.run ?? '')
  const at = (t) => runs.findIndex((r) => r.includes(t))
  assert.ok(at('npm test') > 0 && at('npm test') < at('rsync'))
  for (const r of runs.filter(Boolean)) execFileSync('bash', ['-n', '-c', r.replace(/\$\{\{.*?\}\}/g, 'x')])
})
