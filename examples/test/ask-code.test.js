import test from 'node:test'
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { promisify } from 'node:util'
import { load, root } from './helpers.js'
import { env, py, skip } from './py.js'

const read = (f) => readFileSync(root + f, 'utf8')
const tidy = (rows) => rows.map((r) => ({ ...r }))

test('SQL lessons: Node and Python give the same answers', { skip }, async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create()
  const server = new PGLiteSocketServer({ db, port: 4231, host: '127.0.0.1' })
  await db.exec(read('sql-joins/school.sql') + read('sql-indexes/users.sql'))
  process.env.DATABASE_URL = 'postgres://postgres:postgres@127.0.0.1:4231/postgres?sslmode=disable'
  try {
    const loans = await import('../sql-joins/loans.js'); loans.pool.query = (sql, values) => db.query(sql, values)
    assert.deepEqual((await loans.booksOut()).map((r) => [r.name, r.title]), [['Tobin', 'Cakes that fly'], ['Mira', 'The quiet night']])
    assert.deepEqual(tidy(await loans.tower('East')), [{ name: 'Juno', title: null }])
    const report = await import('../sql-grouping/report.js'); report.pool.query = (sql, values) => db.query(sql, values)
    assert.deepEqual(tidy(await report.loansByMonth('2026-08-01', '2026-10-01')), [{ month: '2026-08', loans: 0, still_out: 0 }, { month: '2026-09', loans: 2, still_out: 1 }, { month: '2026-10', loans: 2, still_out: 1 }])
    const users = await import('../sql-indexes/users.js'); users.pool.query = (sql, values) => db.query(sql, values)
    const made = await users.signUp('Mira@moonwell.example')
    await assert.rejects(users.signUp('mira@Moonwell.example'), /already/)
    assert.deepEqual(await users.find('MIRA@moonwell.example'), made)
    assert.equal(await users.find('ghost'), null)
    await server.start()
    const run = promisify(execFile)(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', root + 'test/python/ask_check.py'], { cwd: root, timeout: 60_000, env: { ...env, DATABASE_URL: process.env.DATABASE_URL } })
    try { assert.match((await run).stdout, /1 passed/) } catch (e) { throw new Error(e.stdout || e.message) }
  } finally { await server.stop(); await db.close() }
})
test('SQL lessons: the files that only hold SQL', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const db = await PGlite.create()
  await db.exec("CREATE TABLE orders (id int, customer_id int, status text); INSERT INTO orders SELECT n, n % 900, CASE WHEN n % 20 = 0 THEN 'open' ELSE 'closed' END FROM generate_series(1, 20000) n; ANALYZE orders")
  // CONCURRENTLY has to be sent by itself
  const parts = read('sql-indexes/slow.sql').replace(/--.*$/gm, '').split(';').filter((s) => s.trim())
  const out = []
  for (const p of parts) out.push(JSON.stringify((await db.query(p)).rows))
  assert.match(out[0], /Seq Scan/); assert.doesNotMatch(out[2], /Seq Scan/); assert.match(out[3], /orders_open/)
  await db.exec("CREATE TABLE users (id int, email text); INSERT INTO users VALUES (1, 'a@x'), (2, 'A@x'), (3, 'b@x'), (4, 'a@X')")
  await db.exec(read('sql-indexes/duplicates.sql'))
  assert.deepEqual((await db.query('SELECT id FROM users ORDER BY id')).rows.map((r) => r.id), [1, 3])
  await db.exec("CREATE TABLE staff (name text, team text, pay int); INSERT INTO staff VALUES ('a','x',9),('b','x',9),('c','x',7),('d','x',5),('e','y',3)")
  assert.deepEqual((await db.query(read('sql-grouping/second.sql'))).rows, [{ name: 'c', team: 'x', pay: 7 }])
  await db.close()
})
test('MongoDB lessons: the Node code sends the right things', async () => {
  // A stand-in for the driver, on the small MongoDB that the lessons use
  const { build } = await import('esbuild')
  const { Collection } = await load('../src/ui/ask-mongo.ts', { bundle: true })
  const data = {}, indexes = []
  const docs = (n) => (data[n] ??= [])
  globalThis.fakeMongo = {
    ObjectId: class { constructor(v) { this.v = v } toString() { return this.v } },
    MongoClient: class { db() { return { collection: (n) => {
      const c = new Collection(docs(n), docs)
      return {
        createIndex: async (k, o) => { indexes.push([n, k, o?.unique ?? false]) },
        insertOne: async (d) => { if (docs(n).some((x) => x.email === d.email)) throw Object.assign(new Error('dup'), { code: 11000 }); const _id = `id${docs(n).length}`; c.insertOne({ _id, ...d }); return { insertedId: _id } },
        updateOne: async (f, how) => c.updateOne({ ...f, _id: String(f._id) }, how),
        find: (f, o) => c.find(f, o?.projection),
        aggregate: (p) => ({ toArray: async () => c.aggregate(p) }),
      }
    } } } },
  }
  const node = async (file) => {
    const { outputFiles } = await build({ entryPoints: [root + file], bundle: true, write: false, format: 'esm', plugins: [{ name: 'fake', setup(b) { b.onResolve({ filter: /^mongodb$/ }, () => ({ path: 'x', namespace: 'fake' })); b.onLoad({ filter: /./, namespace: 'fake' }, () => ({ contents: 'export const { MongoClient, ObjectId } = globalThis.fakeMongo' })) } }] })
    return import(`data:text/javascript,${encodeURIComponent(outputFiles[0].text)}`)
  }
  const m = await node('mongodb/pupils.js')
  await m.prepare()
  assert.deepEqual(indexes, [['pupils', { email: 1 }, true], ['pupils', { clubs: 1 }, false]])
  const mira = await m.add('Mira', 'mira@x')
  await assert.rejects(m.add('Mira', 'mira@x'), /already/)
  await m.joinClub(mira, 'stars'); await m.joinClub(mira, 'stars')
  assert.deepEqual(data.pupils[0].clubs, ['stars'])
  assert.deepEqual(await m.members('stars'), [{ name: 'Mira' }])
  await assert.rejects(m.joinClub('nobody', 'stars'), /No such pupil/)
  data.pupils = [{ _id: 1, name: 'Mira', tower: 'North' }, { _id: 2, name: 'Tobin', tower: 'South' }]
  data.loans = [{ _id: 1, pupil_id: 1, book: 'a', taken: 9, back: null }, { _id: 2, pupil_id: 2, book: 'b', taken: 3, back: null }, { _id: 3, pupil_id: 2, book: 'c', taken: 1, back: 2 }]
  const r = await node('mongodb-aggregation/report.js')
  await r.prepare()
  assert.deepEqual(await r.longestOut(1), [{ book: 'b', taken: 3, name: 'Tobin' }])
  assert.deepEqual(await r.booksByTower(), [{ _id: 'South', loans: 2 }, { _id: 'North', loans: 1 }])
})
