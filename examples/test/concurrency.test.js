import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { root } from './helpers.js'
import { env, py, serve, skip } from './py.js'

const run = promisify(execFile)
const pytest = (file, more = {}) => run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', `test/python/${file}`], { cwd: root, timeout: 60_000, env: { ...env, ...more } }).then((r) => r.stdout, (e) => { throw new Error(e.stdout || e.message) })

test('threads, locks, processes and async: every example runs', { skip }, async () => assert.match(await pytest('concurrency_check.py'), /11 passed/))
test('the examples with PostgreSQL: the last seat, and money in one order', { skip }, async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const on = async (port, sql, folders, file) => {
    const db = await PGlite.create()
    const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1' })
    await server.start()
    await db.exec(sql)
    try {
      assert.match(await pytest(file, { PYTHONPATH: folders.map((f) => root + f).join(':'), DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable` }), /1 passed/)
    } finally { await server.stop(); await db.close() }
  }
  await Promise.all([
    on(4231, readFileSync(root + 'race-conditions/tickets.sql', 'utf8'), ['race-conditions'], 'tickets_check.py'),
    on(4232, "CREATE TABLE accounts (id bigint PRIMARY KEY, balance bigint CHECK (balance >= 0)); INSERT INTO accounts VALUES (1, 100), (2, 0)", ['data', 'deadlocks'], 'move_check.py'),
  ])
})
test('FastAPI: a sleep inside async def holds up everybody', { skip }, async () => {
  const url = await serve('concurrency', 4233)
  const five = async (path) => { const began = performance.now(); await Promise.all([1, 2, 3, 4, 5].map((n) => fetch(`${url}${path}?${n}`).then((r) => r.json()))); return performance.now() - began }
  assert.ok(await five('/stuck') > 1400)
  assert.ok(await five('/thread') < 1000)
  assert.ok(await five('/wait') < 1000)
})
test('FastAPI: slow work on a thread, and a partner who is too slow', { skip }, async () => {
  const url = await serve('async-python', 4234)
  const hash = fetch(url + '/hash/a').then((r) => r.json()).then((b) => { assert.match(b.hash, /^[0-9a-f]{64}$/); return 'hash' })
  assert.equal(await Promise.race([hash, fetch(url + '/price?seconds=0').then((r) => r.json()).then((b) => b.price)]), 20)
  await hash
  const late = await fetch(url + '/price?seconds=3')
  assert.deepEqual([late.status, await late.json()], [504, { detail: 'Our partner is too slow right now' }])
})
test('the short lines beside the pictures are real Python, and give the numbers we promise', { skip }, async () => {
  const { real } = await import('../../src/data/real.ts')
  const at = (slug, scene) => real[slug].rows.find((r) => r.scene === scene).code
  const topics = ['concurrency', 'threads', 'race-conditions', 'deadlocks', 'async-python']
  const lines = topics.flatMap((s) => real[s].rows.filter((r) => r.in === 'Python').map((r) => r.code))
  assert.equal(lines.length, 18)
  const pad = (s) => s.split('\n').map((l) => `    ${l}`).join('\n')
  const script = `
import ast, asyncio, json, sys, threading, time
from types import SimpleNamespace as Obj
for code in json.loads(sys.stdin.read()):
    ast.parse('async def f():\\n' + '\\n'.join('    ' + l for l in code.split('\\n')))
async def boil(name, seconds):
    await asyncio.sleep(seconds / 20)
    return name
async def slow():
${pad(at('concurrency', 1))}
    return [soup, tea, rice]
async def quick():
${pad(at('concurrency', 2))}
    return [soup, tea, rice]
took = []
for f in (slow, quick):
    began = time.perf_counter()
    assert asyncio.run(f()) == ['soup', 'tea', 'rice']
    took.append(time.perf_counter() - began)
assert took[0] > 0.14 and took[1] < 0.1
notes = [10]
book = Obj(read=lambda: notes[-1], write=notes.append)
${at('race-conditions', 5)}
assert notes == [10, 11] and not lock.locked()
a, b = Obj(number=2, coins=9, lock=threading.Lock()), Obj(number=1, coins=0, lock=threading.Lock())
${at('deadlocks', 3)}
assert (a.coins, b.coins) == (4, 5)
climbed = []
climb = lambda: climbed.append(1)
${at('deadlocks', 5)}
assert climbed and not lock.locked()
class client:
    async def post(path, json):
        await asyncio.sleep(9 if json == 'lost' else 0)
        return Obj(json=lambda: json + '!')
${at('async-python', 0)}
async def all_of_them():
    letters = ['a', 'b']
${pad(at('async-python', 1))}
    assert answers == ['a!', 'b!']
${pad(at('async-python', 3))}
    assert await send_politely('c') == 'c!'
    letter = 'lost'
${pad(at('async-python', 4)).replace('timeout(5)', 'timeout(0.05)')}
    assert answer is None
asyncio.run(all_of_them())
print('all fine')`
  const kid = run(py, ['-c', script], { env })
  kid.child.stdin.end(JSON.stringify(lines))
  assert.match((await kid).stdout, /all fine/)
  // The commands to try, and Amdahl's law
  const tries = [['concurrency', /^\d+\n/], ['threads', /^(True|False)\n/], ['race-conditions', /LOAD_NAME[\s\S]*BINARY_OP[\s\S]*STORE_NAME/], ['async-python', /^here\n/]]
  await Promise.all(tries.map(async ([slug, want]) => assert.match((await run('bash', ['-c', real[slug].tryIt.code.replace('python3', py)], { env })).stdout, want)))
  for (const [, cooks, minutes] of at('concurrency', 5).matchAll(/(\d+) cooks? +(\d+) minutes/g)) assert.equal(10 + 90 / cooks, +minutes)
  const { PGlite } = await import('@electric-sql/pglite')
  const db = await PGlite.create()
  await db.exec('CREATE TABLE clock (hours int); INSERT INTO clock VALUES (10)')
  await db.exec(at('race-conditions', 4))
  assert.equal((await db.query('SELECT hours FROM clock')).rows[0].hours, 11)
  assert.equal((await db.query(real.deadlocks.tryIt.code)).rows[0].deadlock_timeout, '1s')
  await db.close()
})
