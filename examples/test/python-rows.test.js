import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { real } from '../../src/data/real.ts'
import { root } from './helpers.js'
import { env, py, skip } from './py.js'

test('the Python lines beside the pictures run', { skip }, () => {
  const rows = Object.fromEntries(Object.entries(real).map(([slug, r]) => [slug, Object.fromEntries(r.rows.filter((x) => x.py).map((x) => [x.scene, x.py.code]))]))
  const commands = [[real['sql-nosql'].tryIt.code, '2'], [real['hash-maps'].tryIt.py.code, "'l': 2"], [real['stacks-queues'].tryIt.py.code, "['three', 'two', 'one']"], [real.heaps.tryIt.code, '[1, 4, 7]'], [real['dynamic-programming'].tryIt.code, '2880067194370816120']]
  assert.match(execFileSync(py, ['test/python/rows_check.py'], { cwd: root, env, input: JSON.stringify({ rows, commands }) }).toString(), /all fine/)
  for (const r of Object.values(real)) for (const x of r.rows) for (const l of (x.py?.code ?? '').split('\n')) assert.ok(l.length <= 64, l)
})
test('the Python side of a lesson does not talk about Node', () => {
  const text = readFileSync(root + '../src/data/build/python.ts', 'utf8')
  const slips = text.split('\n').filter((l) => !/^(import|  \w+: \{ '|\/\*\*)/.test(l) && /\bnpm (install|test)|\bnode |Express|Tested with Node/.test(l))
  assert.deepEqual(slips, [])
})
