import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { root } from './helpers.js'
import { env, py, skip } from './py.js'

const run = promisify(execFile)
const pytest = (file, more = {}) => run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', `test/python/${file}`], { cwd: root, timeout: 60_000, env: { ...env, ...more } }).then((r) => r.stdout, (e) => { throw new Error(e.stdout || e.message) })

test('AI: every example runs against a stand-in for Claude and Ollama', { skip }, async () => assert.match(await pytest('ai_check.py'), /13 passed/))
test('vector search in PostgreSQL, with pgvector', { skip }, async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  const { vector } = await import('@electric-sql/pglite-pgvector')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create({ extensions: { vector } })
  const server = new PGLiteSocketServer({ db, port: 4241, host: '127.0.0.1' })
  await server.start()
  try {
    await db.exec(readFileSync(root + 'vector-databases/books.sql', 'utf8'))
    assert.match(await pytest('books_check.py', { PYTHONPATH: `${root}embeddings:${root}vector-databases`, DATABASE_URL: 'postgres://postgres:postgres@127.0.0.1:4241/postgres?sslmode=disable' }), /1 passed/)
  } finally { await server.stop(); await db.close() }
})
test('the token box shows what the tokenizer says, and never breaks a sign', async () => {
  const { load } = await import('./helpers.js')
  const { cut, first, samples, start, tokens } = await load('../src/ui/cut.ts', { bundle: true })
  const t = await import('../../node_modules/gpt-tokenizer/esm/encoding/o200k_base.js')
  assert.deepEqual(cut(first, t).map((p) => p.text), start.map((p) => p.text))
  for (const text of [...samples.map((s) => s[1]), '🦉🏮 é ✨', '👩‍🚀', '', 'x\n\ny']) {
    const pieces = cut(text, t)
    assert.equal(pieces.map((p) => p.text).join(''), text)
    assert.equal(tokens(pieces), t.encode(text).length)
  }
  // The words in the story
  const n = (w) => t.encode(w).length
  assert.deepEqual(cut('Moonwell', t).map((p) => p.text), ['Moon', 'well'])
  assert.ok(n('house') === 1 && n('hazelwort') > 2)
})
