import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { parse } from 'yaml'
import { root } from './helpers.js'
import { env, py, skip } from './py.js'

const base = root + 'documents/', steps = readdirSync(base).sort(), run = promisify(execFile)
const real = process.env.TEST_VECTOR_DATABASE_URL

/** The project as a reader has it after step n */
function project(n) {
  const dir = mkdtempSync(tmpdir() + '/docs-')
  for (const s of steps.slice(0, n)) cpSync(base + s, dir, { recursive: true })
  return dir
}
/** An empty database with vectors for one step: a real one if there is one, or else PGlite */
async function database(n) {
  if (real) {
    const name = `docs_test_${n}`
    await run(py, ['-c', `import psycopg, sys; db = psycopg.connect(sys.argv[1], autocommit=True); db.execute('DROP DATABASE IF EXISTS ${name}'); db.execute('CREATE DATABASE ${name}')`, real])
    return { url: real.replace(/\/[^/]*$/, `/${name}`), stop: () => {} }
  }
  const { PGlite } = await import('@electric-sql/pglite')
  const { vector } = await import('@electric-sql/pglite-pgvector')
  const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket')
  const db = await PGlite.create({ extensions: { vector } }), port = 4260 + n
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 20 })
  await server.start()
  return { url: `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`, stop: async () => { await server.stop(); await db.close() } }
}

const least = { 2: 6, 3: 7, 4: 11, 5: 16, 6: 18, 7: 22, 8: 26, 9: 27 }
test('ask my documents: after every step, its own tests pass', { concurrency: 3 }, async (t) => {
  await Promise.all(Object.entries(least).map(([n, many]) => t.test(steps[n - 1], { skip }, async () => {
    const dir = project(+n), db = await database(+n)
    try {
      const { stdout } = await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', ...(real ? [] : ['-p', 'pglite_plugin'])], { cwd: dir, env: { ...env, PYTHONPATH: root + 'test/python', TEST_DATABASE_URL: db.url }, timeout: 50_000 }).catch((e) => { throw new Error(e.stdout + e.stderr) })
      assert.equal(Number(/(\d+) passed/.exec(stdout)?.[1]), many, stdout)
    } finally { await db.stop(); rmSync(dir, { recursive: true }) }
  })))
})
test('ask my documents: the model files, against a stand-in for Claude and Ollama', { skip }, async () => {
  const { stdout } = await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', 'test/python/documents_check.py'], { cwd: root, env, timeout: 40_000 }).catch((e) => { throw new Error(e.stdout + e.stderr) })
  assert.match(stdout, /12 passed/)
})
test('ask my documents: packages, logins and database steps fit together', () => {
  const ours = readFileSync(root + 'requirements.txt', 'utf8').split('\n'), file = (f) => readFileSync(root + f, 'utf8')
  for (const s of steps) if (readdirSync(base + s).includes('requirements.txt')) for (const line of file(`documents/${s}/requirements.txt`).trim().split('\n')) assert.ok(ours.includes(line), `${s}: ${line}`)
  // The guide says "letter for letter"
  assert.equal(file('documents/6-own/logins.py'), file('shortener/4-logins/logins.py'))
  // Each schema only adds to the one before, so an old database can follow
  const schemas = steps.filter((s) => readdirSync(base + s).includes('schema.sql')).map((s) => file(`documents/${s}/schema.sql`))
  schemas.slice(1).forEach((s, i) => assert.ok(s.startsWith(schemas[i].trimEnd())))
})
test('ask my documents: the workflow and both compose files are valid', () => {
  const flow = parse(readFileSync(base + '9-online/deploy.yml', 'utf8'))
  assert.equal(flow.jobs.deploy.needs, 'test')
  assert.deepEqual(Object.keys(flow.jobs.test.services), ['postgres'])
  for (const s of flow.jobs.deploy.steps) execFileSync('bash', ['-n', '-c', s.run.replace(/\$\{\{.*?\}\}/g, 'x')])
  const dir = project(9)
  renameSync(dir + '/env.example', dir + '/.env')
  try {
    const all = JSON.parse(execFileSync('docker', ['compose', '-f', 'compose.yaml', '-f', 'compose.online.yaml', 'config', '--format', 'json'], { cwd: dir, env: { ...process.env, SITE: 'docs.example' }, stdio: ['ignore', 'pipe', 'ignore'] })).services
    assert.deepEqual(Object.keys(all).sort(), ['app', 'caddy', 'db', 'ollama', 'worker'])
    for (const s of ['app', 'db', 'ollama', 'worker']) assert.equal(all[s].ports, undefined, s)
    assert.deepEqual(all.worker.command, ['python', 'worker.py'])
    assert.match(all.worker.environment.DATABASE_URL, /change-me@db/)
  } catch (e) { if (e.code !== 'ENOENT') throw e } finally { rmSync(dir, { recursive: true }) }
})
