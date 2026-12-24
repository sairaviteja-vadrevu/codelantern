import test from 'node:test'
import assert from 'node:assert/strict'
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
  await db.exec("CREATE TABLE stories (id serial PRIMARY KEY, title text, about text, owner text); CREATE TABLE shells (id int, owner text); INSERT INTO shells VALUES (1, 'sol'); INSERT INTO stories (title, about) SELECT 'x', 'y' || n FROM generate_series(1, 8) n")
  await db.exec(code('data', 0))
  const plan = await db.query(code('data', 1).split('\n')[0])
  assert.match(JSON.stringify(plan.rows), /Seq Scan on stories/)
  await db.exec(code('data', 2))
  await db.exec(code('data', 4))
  assert.equal((await db.query('SELECT owner FROM stories WHERE id = 9')).rows[0].owner, 'sol')
  await db.close()
})
test('the algorithm lines work when put together', () => {
  const two = new Function('shells', `${code('two-pointers', 0)}\nwhile (left < right) {\n${code('two-pointers', 1)}\n${code('two-pointers', 3)}\n${code('two-pointers', 4)}\n}`)
  assert.deepEqual(two([1, 2, 4, 6, 7]), [2, 3])
  const [low, high, middle] = code('binary-search', 0).split('\n')
  const find = new Function('pages', 'wanted', `${low}\n${high}\nwhile (low <= high) {\n${middle}\n${code('binary-search', 1)}\n${code('binary-search', 2)}\nif (pages[middle] === wanted) return middle\n}\nreturn -1`)
  const pages = [2, 4, 5, 7, 9, 11, 14]
  pages.forEach((p, i) => assert.equal(find(pages, p), i))
  assert.equal(find(pages, 8), -1)
  assert.equal(new Function('row', `${code('sliding-window', 0)}\n${code('sliding-window', 1)}\nreturn best`)([2, 1, 4, 3, 5, 1]), 12)
  assert.equal((0, eval)(`{ ${real['sliding-window'].tryIt.code} }`), 12)
})
test('the lines from the school of magic work', () => {
  const run = (body, ...names) => new Function(...names, body)
  assert.equal(run(`${code('hash-maps', 3)}\nreturn hook('Nilo')`)(), 4)
  assert.equal(run(`${code('hash-maps', 4)}\nreturn cloaks.get('Nilo')`)(), 'the blue cloak')
  assert.equal((0, eval)(`{ ${real['hash-maps'].tryIt.code} }`).get('l'), 2)
  const leaf = (value) => ({ value, left: null, right: null })
  const tree = { value: 8, left: { value: 4, left: leaf(2), right: leaf(6) }, right: { value: 12, left: leaf(10), right: leaf(14) } }
  assert.equal(run(`${code('trees', 1)}\nreturn node.value`, 'node', 'wanted')(tree, 6), 6)
  const seen = []
  run(`${code('trees', 4)}\nvisit(tree)`, 'tree', 'console')(tree, { log: (v) => seen.push(v) })
  assert.deepEqual(seen, [2, 4, 6, 8, 10, 12, 14])
  assert.equal((0, eval)(real.trees.tryIt.code.replace('(document.body)', '({ children: [{ children: [] }] })')), 2)
  assert.equal(run(`${code('stacks-queues', 0)}\nreturn line[0]`)(), 'Bramble')
  assert.equal(run(`${code('stacks-queues', 2)}\nreturn pile.length`)(), 2)
  assert.deepEqual((0, eval)(`{ ${real['stacks-queues'].tryIt.code} }`), ['three', 'two', 'one'])
})
test('the sums and hooks in the school are right', () => {
  const at = (slug) => stories.find((s) => s.slug === slug)
  assert.equal(at('hash-maps').scenes[3].tap, `h${'Bramble'.length}`)
  assert.equal(at('hash-maps').scenes[4].tap, `h${'Nilo'.length}`)
  assert.equal('Pico'.length, 4); assert.equal('Rook'.length, 4)
})
