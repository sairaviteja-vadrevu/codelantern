import assert from 'node:assert/strict'
import { createHash, createHmac, randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'
import { load, root, sleep, start } from './helpers.js'
import { env, py, serve, skip } from './py.js'

const JWT_SECRET = 'only-for-tests-only-for-tests-only-for-tests'
const dir = mkdtempSync(join(tmpdir(), 'notes-'))
const servers = []
after(() => { rmSync(dir, { recursive: true, force: true }); servers.forEach((s) => { s.closeAllConnections(); s.close() }) })
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url')
const both = (name, folder, port, more, check) => {
  test(`node, ${name}`, async () => check((await start(`${folder}/server.js`, port, more(port))).url))
  test(`python, ${name}`, { skip }, async () => check(String(await serve(folder, port + 1, { ...more(port + 1), PYTHONPATH: `${root}apis:${root}logins` }))))
}

both('tokens: short badge, ticket that works once, and no forged badges', 'jwt', 4301, () => ({ JWT_SECRET }), async (url) => {
  const login = (name, password) => fetch(`${url}/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, password }) })
  const ticket = (r) => r.headers.get('set-cookie').split(';')[0]
  const refresh = (cookie) => fetch(`${url}/session/refresh`, { method: 'POST', headers: { cookie } })
  const tower = async (access) => (await fetch(`${url}/tower`, { headers: access ? { Authorization: `Bearer ${access}` } : {} })).status
  assert.deepEqual([(await login('mira', 'wrong')).status, (await login('ghost', 'wrong')).status, (await login('mira')).status], [401, 401, 400])
  const a = await login('alder', 'stars-over-moonwell'), { access } = await a.json()
  assert.match(a.headers.get('set-cookie'), /^ticket=/); for (const part of [/HttpOnly/i, /SameSite=strict/i, /Path=\/session/i]) assert.match(a.headers.get('set-cookie'), part)
  assert.equal(await tower(access), 200)
  assert.equal(await tower((await (await login('mira', 'letters-with-wings')).json()).access), 403)
  assert.equal(await tower(), 401)
  assert.equal(await tower('nonsense'), 401)

  const [head, body, seal] = access.split('.'), facts = JSON.parse(Buffer.from(body, 'base64url'))
  assert.equal(facts.exp - facts.iat, 900)
  const sign = (h, f, secret = JWT_SECRET) => { const t = `${b64(h)}.${b64(f)}`; return `${t}.${createHmac('sha256', secret).update(t).digest('base64url')}` }
  const hs = { alg: 'HS256', typ: 'JWT' }, now = Math.floor(Date.now() / 1000)
  assert.equal(await tower(sign(hs, facts)), 200)
  assert.equal(await tower(`${head}.${b64({ ...facts, sub: 'rafe' })}.${seal}`), 401, 'changed text')
  assert.equal(await tower(`${b64({ alg: 'none' })}.${body}.`), 401, 'no seal')
  assert.equal(await tower(sign(hs, facts, 'another secret')), 401, 'other secret')
  assert.equal(await tower(sign(hs, { ...facts, exp: now - 1 })), 401, 'too old')
  assert.equal(await tower(sign(hs, { ...facts, exp: undefined })), 401, 'never ends')
  assert.equal(await tower(sign(hs, { ...facts, aud: 'another-api' })), 401, 'for somebody else')
  assert.equal(await tower(sign(hs, { ...facts, iss: 'elsewhere' })), 401, 'from somebody else')

  const first = ticket(a), r = await refresh(first), second = ticket(r)
  assert.equal(r.status, 200); assert.equal(await tower((await r.json()).access), 200); assert.notEqual(first, second)
  assert.equal((await refresh(first)).status, 401, 'an old ticket')
  assert.equal((await refresh(second)).status, 401, 'after a copy was used, the whole login ends')
  assert.equal((await refresh('')).status, 401)
  const c = ticket(await login('mira', 'letters-with-wings')), other = ticket(await login('mira', 'letters-with-wings'))
  assert.equal((await fetch(`${url}/session`, { method: 'DELETE', headers: { cookie: c } })).status, 204)
  assert.equal((await refresh(c)).status, 401)
  assert.equal((await refresh(other)).status, 200, 'the other device stays logged in')
  assert.equal(await tower(access), 200, 'the badge itself lives on until it runs out')
})

test('tokens: the browser asks for a new badge once, and tries again', async () => {
  const api = await import('../jwt/api.js'), real = globalThis.fetch
  let good = 'one', refreshes = 0, dead = false
  globalThis.fetch = async (path, o = {}) => {
    await sleep(2)
    if (path === '/session') return Response.json({ access: 'one' })
    if (path === '/session/refresh') { refreshes++; return dead ? new Response('{}', { status: 401 }) : Response.json({ access: good }) }
    return new Response('{}', { status: o.headers.Authorization === `Bearer ${good}` ? 200 : 401 })
  }
  try {
    await api.logIn('mira', 'x')
    assert.equal((await api.call('/tower')).status, 200); assert.equal(refreshes, 0)
    good = 'two'
    assert.deepEqual((await Promise.all([1, 2, 3, 4].map(() => api.call('/tower')))).map((r) => r.status), [200, 200, 200, 200])
    assert.equal(refreshes, 1)
    good = 'three'; dead = true
    assert.equal((await api.call('/tower')).status, 401)
  } finally { globalThis.fetch = real }
})

/** Behaves like Google for one person: it checks the code, the secret and the PKCE proof */
async function google() {
  const { publicKey, privateKey } = await generateKeyPair('RS256'), stranger = await generateKeyPair('RS256')
  const codes = new Map(), bend = {}
  const server = createServer(async (req, res) => {
    const me = `http://127.0.0.1:${server.address().port}`, json = (x, s = 200) => res.writeHead(s, { 'Content-Type': 'application/json' }).end(JSON.stringify(x))
    const u = new URL(req.url, me)
    if (u.pathname === '/.well-known/openid-configuration') return json({ issuer: me, authorization_endpoint: `${me}/allow`, token_endpoint: `${me}/token`, jwks_uri: `${me}/keys` })
    if (u.pathname === '/keys') return json({ keys: [{ ...await exportJWK(publicKey), kid: 'k1', alg: 'RS256', use: 'sig' }] })
    if (u.pathname === '/allow') {
      const q = Object.fromEntries(u.searchParams), code = randomBytes(8).toString('hex')
      assert.equal(q.code_challenge_method, 'S256'); assert.equal(q.scope, 'openid email profile')
      codes.set(code, q)
      return res.writeHead(302, { Location: `${q.redirect_uri}?${new URLSearchParams({ code, state: q.state })}` }).end()
    }
    let text = ''
    for await (const part of req) text += part
    const f = Object.fromEntries(new URLSearchParams(text)), q = codes.get(f.code)
    codes.delete(f.code)
    if (!q || f.client_secret !== 'hush' || f.redirect_uri !== q.redirect_uri || createHash('sha256').update(f.code_verifier ?? '').digest('base64url') !== q.code_challenge) return json({ error: 'invalid_grant' }, 400)
    const note = await new SignJWT({ name: 'Mira', email: bend.email ?? 'mira@moonwell.example', nonce: bend.nonce ?? q.nonce }).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setSubject('g-17').setIssuer(me).setAudience(bend.aud ?? q.client_id).setIssuedAt().setExpirationTime(bend.exp ?? '5m').sign(bend.forged ? stranger.privateKey : privateKey)
    json({ id_token: note })
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  server.unref()
  servers.push(server)
  return { url: `http://127.0.0.1:${server.address().port}`, bend }
}
const g = await google()
both('sign in with Google: the good way, and seven bad ones', 'oauth', 4305, (port) => ({ OIDC_ISSUER: g.url, CLIENT_ID: 'moonwell', CLIENT_SECRET: 'hush', SITE: `http://127.0.0.1:${port}` }), async (url) => {
  const go = (to, cookie = '') => fetch(to, { redirect: 'manual', headers: { cookie } })
  const cookie = (r, name) => r.headers.getSetCookie().find((c) => c.startsWith(`${name}=`))?.split(';')[0]
  const begin = async () => { const r = await go(`${url}/login`); return { waiting: cookie(r, 'waiting'), back: (await go(r.headers.get('location'))).headers.get('location'), all: r.headers.getSetCookie()[0] } }
  const one = await begin()
  assert.match(one.all, /HttpOnly/i); assert.match(one.all, /SameSite=lax/i)
  const r = await go(one.back, one.waiting)
  assert.equal(r.status, 303); assert.equal(r.headers.get('location'), '/me')
  const me = await (await go(`${url}/me`, cookie(r, 'badge'))).json()
  assert.deepEqual(me, { id: 1, name: 'Mira', email: 'mira@moonwell.example' })
  assert.equal((await go(`${url}/me`)).status, 401)
  assert.equal((await go(one.back, one.waiting)).status, 400, 'the same answer twice')
  // The address changed, the person did not
  g.bend.email = 'new@moonwell.example'
  const two = await begin(), again = await go(two.back, two.waiting)
  assert.deepEqual(await (await go(`${url}/me`, cookie(again, 'badge'))).json(), { id: 1, name: 'Mira', email: 'new@moonwell.example' })
  delete g.bend.email
  const three = await begin(), four = await begin()
  assert.equal((await go(three.back)).status, 400, 'a browser that never started')
  assert.equal((await go(three.back, four.waiting)).status, 400, 'the answer to another login')
  for (const bend of [{ forged: true }, { aud: 'another-app' }, { nonce: 'old' }, { exp: 1 }]) {
    Object.assign(g.bend, bend)
    const x = await begin(), bad = await go(x.back, x.waiting)
    assert.equal(bad.status, 400, JSON.stringify(bend)); assert.equal(cookie(bad, 'badge'), undefined)
    for (const k in bend) delete g.bend[k]
  }
})

both('web attacks: script, other site, SQL', 'web-attacks', 4309, (port) => ({ SITE: `http://127.0.0.1:${port}`, NOTES_DB: join(dir, `${port}.db`) }), async (url) => {
  const pin = (author, text, origin = url) => fetch(`${url}/notes`, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...(origin && { origin }) }, body: new URLSearchParams({ author, text }) })
  assert.equal((await pin('Mira', 'hello')).status, 303)
  assert.equal((await pin('Rafe', '<script>alert(1)</script>')).status, 303)
  assert.equal((await pin('<img src=x>', `"quotes" & 'more'`)).status, 303)
  assert.equal((await pin('Rafe', 'x', 'https://evil.example')).status, 403)
  assert.equal((await pin('Rafe', 'x', null)).status, 403)
  assert.ok((await pin('Rafe', 'x'.repeat(501))).status >= 400)
  const r = await fetch(url), page = await r.text()
  assert.match(r.headers.get('content-security-policy'), /default-src 'self'/)
  assert.ok(!page.includes('<script') && !page.includes('<img'))
  assert.ok(page.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.equal(page.match(/<li>/g).length, 3)
  const by = async (author) => ((await (await fetch(`${url}/?${new URLSearchParams({ author })}`)).text()).match(/<li>/g) ?? []).length
  assert.deepEqual([await by('Mira'), await by("x' OR '1'='1"), await by("'; DROP TABLE notes; --")], [1, 0, 0])
  assert.equal(await by('Mira'), 1)
})
test('web attacks: the React note keeps formatting, and drops scripts and odd links', async () => {
  const { JSDOM } = await import('jsdom')
  const { window } = new JSDOM('<div id="root"></div>', { url: 'https://moonwell.example' })
  Object.assign(globalThis, { window, document: window.document, location: window.location, HTMLElement: window.HTMLElement, IS_REACT_ACT_ENVIRONMENT: true })
  const { Note } = await load('web-attacks/Note.jsx', { bundle: true, external: ['react', 'react-dom', 'react/jsx-runtime', 'dompurify'] })
  const { createElement } = await import('react'), { render } = await import('@testing-library/react')
  const show = (note) => render(createElement(Note, { note: { author: 'Rafe', text: '<b>x</b>', ...note } })).container
  const el = show({ html: '<b>bold</b><img src=x onerror="alert(1)"><script>alert(1)</script>', link: 'javascript:alert(1)' })
  assert.equal(el.querySelector('p').textContent, '<b>x</b>')
  assert.ok(el.querySelector('div b')); assert.ok(!el.innerHTML.includes('onerror') && !el.querySelector('script') && !el.querySelector('a'))
  assert.equal(show({ link: '/more' }).querySelector('a').href, 'https://moonwell.example/more')
})
test('tokens and codes by hand agree with the real ones', { skip }, () => {
  const code = `
import sys, time, json, jwt
sys.path[:0] = ['jwt', 'oauth']
from by_hand import sign, check
import codes
s = 'a long secret that nobody knows, really'
t = sign({'sub': 'mira', 'exp': int(time.time()) + 60}, s)
assert jwt.decode(t, s, algorithms=['HS256'])['sub'] == 'mira'
assert check(jwt.encode({'sub': 'tobin', 'exp': int(time.time()) + 60}, s, 'HS256'), s)['sub'] == 'tobin'
assert check(t, 'wrong') is None and check(t, s, time.time() + 61) is None
h, b, z = t.split('.')
for bad in ['', 'a.b', 'a.b.c', f'{h}.{b}.', f'{h}.{b}x.{z}', f'{h}.{b}.é', sign({'sub': 'x'}, s), sign({'exp': 'soon'}, s)]:
    assert check(bad, s) is None, bad
# The examples of RFC 6238, with six digits
import base64
k = base64.b32encode(b'12345678901234567890').decode()
for at, want in [(59, '287082'), (1111111109, '081804'), (1111111111, '050471'), (1234567890, '005924'), (2000000000, '279037')]:
    assert codes.code_at(k, at // 30) == want
    step = codes.check(k, want, now=at)
    assert step == at // 30 and codes.check(k, want, last_step=step, now=at) is None
assert codes.check(k, '287082', now=59 + 90) is None and codes.check(k, '٢٨٧٠٨٢', now=59) is None
print('fine')
`
  const r = spawnSync(py, ['-c', code], { cwd: root, env, encoding: 'utf8' })
  assert.equal(r.stdout.trim(), 'fine', r.stderr)
  assert.match(spawnSync(py, ['web-attacks/broken.py'], { cwd: root, env, encoding: 'utf8' }).stdout, /alder[\s\S]*value: +\[\]/)
})
test('the token reader on the page: four practice tokens, and odd input', async () => {
  const { badges, read } = await import('../../src/ui/read-badge.ts')
  const all = await Promise.all(badges.map(([, t]) => read(t)))
  assert.deepEqual(all.map((r) => [r.seal, r.late]), [['fits', false], ['broken', false], ['fits', true], ['none', false]])
  assert.match(all[1].facts, /teacher/)
  for (const odd of ['', '.', '..', 'a.b.c', 'é.é.é', `${badges[0][1]}.x`, 'bnVsbA.MQ.x']) assert.notEqual((await read(odd)).seal, 'fits', odd)
})
