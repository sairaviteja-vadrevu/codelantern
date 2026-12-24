import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { promisify } from 'node:util'
import * as api from '../apis/api.js'
import { root } from './helpers.js'
import { env, py, serve, skip } from './py.js'
import { tinyRedis } from './tiny-redis.js'

async function onPostgres(port, schema, more, folder, check) {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create()
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' })
  await server.start()
  await db.exec(readFileSync(root + schema, 'utf8') + more)
  const run = promisify(execFile)(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', root + `test/python/${check}`], { cwd: root + folder, timeout: 60_000, env: { ...env, PYTHONPATH: root + folder, DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable` } })
  try { assert.match((await run).stdout, /1 passed/) } catch (e) { throw new Error(e.stdout || e.message) } finally { await server.stop(); await db.close() }
}

test('python, apis: the same frontend file works, and the lesson\'s own tests pass', { skip }, async () => {
  const url = await serve('apis', 4191), real = globalThis.fetch
  globalThis.fetch = (p, o) => real(url + p, o)
  try {
    const one = await api.listStories()
    assert.deepEqual([one.stories.length, one.next], [2, 2])
    assert.equal((await api.listStories(one.next)).next, null)
    const made = await api.addStory(' New ')
    assert.deepEqual(await api.getStory(made.id), { id: 4, title: 'New' })
    await assert.rejects(api.addStory(''), /^Error: title: /)
    assert.equal(await api.removeStory(4), null)
    assert.equal(await api.removeStory(4), null)
    await assert.rejects(api.getStory(4), /no such story/)
    const bad = await fetch('/v1/stories?after=x')
    assert.equal(bad.status, 400)
    assert.match((await bad.json()).error, /^after: /)
    assert.ok((await (await fetch('/nowhere')).json()).error)
    assert.equal((await fetch('/docs')).status, 200)
  } finally { globalThis.fetch = real }
  const { stdout } = await promisify(execFile)(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider'], { cwd: root + 'apis', env })
  assert.match(stdout, /3 passed/)
})
test('python, logins: password, badge, permission, logout', { skip }, async () => {
  const url = await serve('logins', 4192)
  const login = (name, password) => fetch(`${url}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, password }) })
  const get = async (path, cookie = '') => (await fetch(url + path, { headers: { cookie } })).status
  assert.deepEqual([(await login('mira', 'wrong')).status, (await login('ghost', 'wrong')).status, (await login('mira')).status], [401, 401, 400])
  assert.deepEqual(await (await login('mira', 'wrong')).json(), { error: 'Wrong name or password' })
  const badge = async (...who) => { const r = await login(...who); assert.equal(r.status, 200); assert.match(r.headers.get('set-cookie'), /HttpOnly;.*SameSite=lax/i); return r.headers.get('set-cookie').split(';')[0] }
  const mira = await badge('mira', 'letters-with-wings'), alder = await badge('alder', 'stars-over-moonwell')
  assert.deepEqual([await get('/me'), await get('/tower'), await get('/me', mira), await get('/tower', mira), await get('/tower', alder)], [401, 401, 200, 403, 200])
  assert.equal((await fetch(`${url}/logout`, { method: 'POST', headers: { cookie: alder } })).status, 204)
  assert.equal(await get('/tower', alder), 401)
})
test('python, cache: miss, hit, then fresh after a change', { skip }, async () => {
  const redis = await tinyRedis()
  const url = await serve('cache', 4193, { REDIS_URL: process.env.REDIS_URL ?? redis.url })
  const get = async () => { const r = await fetch(url + '/api/products/1'); return [r.headers.get('x-cache'), (await r.json()).price] }
  const put = (id, price) => fetch(`${url}/api/products/${id}/price`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ price }) })
  assert.deepEqual([await get(), await get()], [['MISS', 12], ['HIT', 12]])
  assert.equal((await put(1, 17)).status, 200)
  assert.deepEqual(await get(), ['MISS', 17])
  assert.deepEqual([(await put(1, -3)).status, (await put(99, 3)).status, (await fetch(url + '/api/products/99')).status], [422, 404, 404])
  redis.server.close()
})
test('python, data: transfer and paging on Postgres', { skip }, () =>
  onPostgres(4194, 'data/schema.sql', `INSERT INTO accounts VALUES (1,'Asha',100),(2,'Ben',0),(3,'Chen',5);
    INSERT INTO orders (account_id, item) SELECT 1, 'item ' || n FROM generate_series(1,45) n;`, 'data', 'bank_check.py'))
test('python, message queues: order, crash, retry, give up, both or neither', { skip }, () =>
  onPostgres(4195, 'message-queues/jobs.sql', '', 'message-queues', 'jobs_check.py'))
