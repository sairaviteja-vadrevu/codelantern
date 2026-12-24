import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load } from './helpers.js'
import { stories } from '../../src/data/stories.ts'
import { real } from '../../src/data/real.ts'

const code = (slug, scene) => real[slug].rows.find((r) => r.scene === scene).code

test('every chapter has a real version that points at real pages', () => {
  assert.deepEqual(Object.keys(real).sort(), stories.map((s) => s.slug).sort())
  for (const s of stories) {
    const at = real[s.slug].rows.map((r) => r.scene)
    assert.deepEqual(at, [...new Set(at)].sort((a, b) => a - b), `${s.slug}: order`)
    for (const r of real[s.slug].rows) {
      assert.ok(s.scenes[r.scene], `${s.slug}: no page ${r.scene}`)
      assert.equal(!r.code, !r.in, `${s.slug} ${r.scene}: code needs a heading`)
      for (const line of (r.code ?? '').split('\n')) assert.ok(line.length <= 64, `${s.slug}: line too long: ${line}`)
      assert.ok(r.say.split(' ').length <= 28, `${s.slug} ${r.scene}: too many words`)
    }
  }
})
test('the SQL in the data chapter runs', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const db = await PGlite.create()
  await db.exec("CREATE TABLE spells (id serial PRIMARY KEY, title text, about text, owner text); CREATE TABLE coins (id int, owner text); INSERT INTO coins VALUES (1, 'tobin'); INSERT INTO spells (title, about) SELECT 'x', 'y' || n FROM generate_series(1, 8) n")
  await db.exec(code('data', 0))
  const plan = await db.query(code('data', 1).split('\n')[0])
  assert.match(JSON.stringify(plan.rows), /Seq Scan on spells/)
  await db.exec(code('data', 2))
  await db.exec(code('data', 4))
  assert.equal((await db.query('SELECT owner FROM spells WHERE id = 9')).rows[0].owner, 'tobin')
  await db.close()
})
test('the algorithm lines work when put together', () => {
  const two = new Function('gems', `${code('two-pointers', 0)}\nwhile (left < right) {\n${code('two-pointers', 1)}\n${code('two-pointers', 3)}\n${code('two-pointers', 4)}\n}`)
  assert.deepEqual(two([1, 2, 4, 6, 7]), [2, 3])
  const [low, high, middle] = code('binary-search', 0).split('\n')
  const find = new Function('pages', 'wanted', `${low}\n${high}\nwhile (low <= high) {\n${middle}\n${code('binary-search', 1)}\n${code('binary-search', 2)}\nif (pages[middle] === wanted) return middle\n}\nreturn -1`)
  const pages = [2, 4, 5, 7, 9, 11, 14]
  pages.forEach((p, i) => assert.equal(find(pages, p), i))
  assert.equal(find(pages, 8), -1)
  assert.equal(new Function('row', `${code('sliding-window', 0)}\n${code('sliding-window', 1)}\nreturn best`)([2, 1, 4, 3, 5, 1]), 12)
  assert.equal((0, eval)(`{ ${real['sliding-window'].tryIt.code} }`), 12)
})
test('the lines about graphs, heaps, tables and mazes work', () => {
  const far = new Function(`${code('graphs', 1)}\n${code('graphs', 2)}\n${code('graphs', 3)}\nreturn far`)()
  assert.equal(Object.entries(far).map((x) => x.join(' ')).join('   '), code('graphs', 4))
  const heap = readFileSync(new URL('../algorithms/heap.js', import.meta.url), 'utf8').replaceAll('export ', '')
  assert.deepEqual(new Function(`${heap}\n${code('heaps', 1)}\n${code('heaps', 2)}\nreturn [oldest, post[0]]`)(), [2, 3])
  const total = new Function(`${[0, 1, 3].map((i) => code('dynamic-programming', i)).join('\n')}\nreturn total`)()
  assert.equal(total.join('   '), code('dynamic-programming', 4))
  const numbers = stories.find((s) => s.slug === 'dynamic-programming').scenes[4].things.filter((t) => t.art === 'block').map((t) => +t.t)
  assert.deepEqual(numbers, total)
  const way = new Function(`${code('backtracking', 0)}\nfunction find(place) {\n${code('backtracking', 2)}\n${code('backtracking', 3)}\n}\nfind(maze)\nreturn way`)()
  assert.deepEqual(way, ['second'])
  assert.equal((0, eval)(real.backtracking.tryIt.code), false)
  // Each picture with letters is a proper heap, except where the story says that one is in the wrong place
  const odd = stories.find((s) => s.slug === 'heaps').scenes.slice(1).map((s) => { const n = s.things.filter((t) => t.art === 'letter').map((t) => +t.t); return n.filter((x, i) => i && n[(i - 1) >> 1] > x) })
  assert.deepEqual(odd, [[], [3], [], [1], []])
})
test('the lines from the school of magic work', () => {
  const run = (body, ...names) => new Function(...names, body)
  assert.equal(run(`${code('hash-maps', 3)}\nreturn hook('Tobin')`)(), 5)
  assert.equal(run(`${code('hash-maps', 4)}\nreturn cloaks.get('Mira')`)(), 'the blue cloak')
  assert.equal((0, eval)(`{ ${real['hash-maps'].tryIt.code} }`).get('l'), 2)
  const leaf = (value) => ({ value, left: null, right: null })
  const tree = { value: 8, left: { value: 4, left: leaf(2), right: leaf(6) }, right: { value: 12, left: leaf(10), right: leaf(14) } }
  assert.equal(run(`${code('trees', 1)}\nreturn node.value`, 'node', 'wanted')(tree, 6), 6)
  const seen = []
  run(`${code('trees', 4)}\nvisit(tree)`, 'tree', 'console')(tree, { log: (v) => seen.push(v) })
  assert.deepEqual(seen, [2, 4, 6, 8, 10, 12, 14])
  assert.equal((0, eval)(real.trees.tryIt.code.replace('(document.body)', '({ children: [{ children: [] }] })')), 2)
  assert.equal(run(`${code('stacks-queues', 0)}\nreturn line[0]`)(), 'Tobin')
  assert.equal(run(`${code('stacks-queues', 2)}\nreturn pile.length`)(), 2)
  assert.deepEqual((0, eval)(`{ ${real['stacks-queues'].tryIt.code} }`), ['three', 'two', 'one'])
})
test('the sums and hooks in the school are right', () => {
  const at = (slug) => stories.find((s) => s.slug === slug)
  assert.equal(at('hash-maps').scenes[3].tap, `h${'Tobin'.length}`)
  assert.equal(at('hash-maps').scenes[4].tap, `h${'Mira'.length}`)
  assert.equal('Juno'.length, 4); assert.equal('Rafe'.length, 4)
})

test('the SQL and MongoDB lines in the last group run', async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const db = await PGlite.create()
  const rows = async (sql) => (await db.query(sql)).rows
  await db.exec(`CREATE TABLE pupils (id int PRIMARY KEY, name text); INSERT INTO pupils VALUES (1, 'Mira'), (2, 'Tobin'); ${code('sql-joins', 1)} INSERT INTO loans VALUES (1, 1, 'Old maps')`)
  assert.deepEqual(await rows(code('sql-joins', 2)), [{ name: 'Mira', title: 'Old maps' }])
  assert.deepEqual(await rows(code('sql-joins', 3)), [{ name: 'Tobin' }])
  assert.deepEqual(await rows(real['sql-joins'].tryIt.code), [{ id: 1, name: 'Mira', bed: 'bed 1' }, { id: 2, name: 'Tobin', bed: null }])
  await db.exec("CREATE TABLE soup (id int, tower text, eaten_on date, eater text); INSERT INTO soup SELECT n, 'East', '2026-10-06', 'e' || n FROM generate_series(1, 13) n; INSERT INTO soup VALUES (14, 'East', '2026-10-07', 'x')")
  assert.equal((await rows(code('sql-grouping', 1)))[0].bowls, 14)
  assert.equal((await rows(code('sql-grouping', 2))).length, 1)
  assert.equal((await rows(code('sql-grouping', 3))).length, 1)
  assert.deepEqual((await rows(code('sql-grouping', 4))).map((r) => r.eater).sort(), ['e13', 'x'])
  assert.deepEqual((await rows(real['sql-grouping'].tryIt.code)).map((r) => r.count), [5, 5])
  await db.exec("CREATE TABLE visits (name text, day date)")
  assert.match(JSON.stringify(await rows(code('sql-indexes', 1).split('\n')[0])), /Seq Scan on visits/)
  for (const i of [2, 3, 4]) await db.exec(code('sql-indexes', i))
  assert.equal((await rows(real['sql-indexes'].tryIt.code)).filter((r) => r.tablename === 'visits').length, 2)
  await db.close()

  const { askMongo } = await load('../src/ui/ask-mongo.ts', { bundle: true })
  const docs = (...lines) => askMongo(lines.join(';\n')).mine.docs
  assert.equal(docs(code('mongodb', 1), "db.trunks.find({ 'things.name': 'book' })").length, 1)
  assert.equal(docs(code('mongodb', 1), code('mongodb', 2)).length, 0)
  assert.match(docs(code('mongodb', 1), code('mongodb', 3), code('mongodb', 4), 'db.trunks.find()')[0], /rules: 'new text', rules_id: 'house'/)
  const notes = "db.notes.insertMany([{ about: 'Nell', place: 'tower' }, { about: 'Nell', place: 'tower' }, { about: 'Nell', place: 'yard' }, { about: 'soup', place: 'hall' }])"
  assert.deepEqual(docs(notes, code('mongodb-aggregation', 4)), ["{ _id: 'tower', notes: 2 }"])
  assert.deepEqual(docs(notes, `db.notes.aggregate([${code('mongodb-aggregation', 1)}, ${code('mongodb-aggregation', 2)}])`).length, 2)
  assert.equal(docs(notes, real['mongodb-aggregation'].tryIt.code).length, 3)
})
