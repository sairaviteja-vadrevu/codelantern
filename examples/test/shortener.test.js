import assert from 'node:assert/strict'
import { execFile, execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { test } from 'node:test'
import { promisify } from 'node:util'
import { parse } from 'yaml'
import { root } from './helpers.js'
import { env, py, skip } from './py.js'

const { TEST_DATABASE_URL, TEST_REDIS_URL } = process.env
const base = root + 'shortener/', steps = readdirSync(base).sort()
const run = promisify(execFile)

/** The project as a reader has it after step n: every folder up to there, one on top of the other */
function project(n) {
  const dir = mkdtempSync(tmpdir() + '/links-')
  for (const s of steps.slice(0, n)) cpSync(base + s, dir, { recursive: true })
  return dir
}

// Every step gets a database of its own (links_test_3 and so on), so they can run side by side
const own = (n) => ({ TEST_DATABASE_URL: `${TEST_DATABASE_URL}_${n}`, TEST_REDIS_URL: TEST_REDIS_URL?.replace(/\d+$/, n) })
test('link shortener: after every step, its own tests pass', { concurrency: 3 }, async (t) => {
  await Promise.all(steps.map((name, i) => {
    const n = i + 1
    if (n === 1 || n === 9) return
    const real = n > 2 && !(TEST_DATABASE_URL && TEST_REDIS_URL) && 'Needs TEST_DATABASE_URL and TEST_REDIS_URL, see the README'
    return t.test(name, { skip: skip || real }, async () => {
      const dir = project(n)
      try {
        const { stdout } = await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider'], { cwd: dir, env: { ...env, ...own(n) }, timeout: 50_000 }).catch((e) => { throw new Error(e.stdout + e.stderr) })
        t.diagnostic(`${name}: ${stdout.trim().split('\n').pop()}`)
        assert.ok(Number(/(\d+) passed/.exec(stdout)?.[1]) >= 6, stdout)
      } finally { rmSync(dir, { recursive: true }) }
    })
  }))
})
test('link shortener: the packages of the last step are the ones we test with', () => {
  const ours = readFileSync(root + 'requirements.txt', 'utf8').split('\n')
  for (const s of steps) try {
    for (const line of readFileSync(`${base}${s}/requirements.txt`, 'utf8').trim().split('\n')) assert.ok(ours.includes(line), `${s}: ${line}`)
  } catch (e) { if (e.code !== 'ENOENT') throw e }
})
test('link shortener: the workflow and both compose files are valid', () => {
  const flow = parse(readFileSync(base + '9-online/deploy.yml', 'utf8'))
  assert.equal(flow.jobs.deploy.needs, 'test')
  for (const s of flow.jobs.deploy.steps) execFileSync('bash', ['-n', '-c', s.run.replace(/\$\{\{.*?\}\}/g, 'x')])
  const dir = project(9)
  renameSync(dir + '/env.example', dir + '/.env')
  try {
    const args = ['compose', '-f', 'compose.yaml', '-f', 'compose.online.yaml', 'config', '--format', 'json']
    const all = JSON.parse(execFileSync('docker', args, { cwd: dir, env: { ...process.env, SITE: 'links.example' }, stdio: ['ignore', 'pipe', 'ignore'] })).services
    assert.deepEqual(Object.keys(all).sort(), ['app', 'caddy', 'db', 'redis', 'worker'])
    assert.equal(all.app.ports, undefined)
    assert.equal(all.app.environment.APP_ENV, 'production')
    assert.deepEqual(all.worker.command, ['python', 'clicks.py'])
    assert.match(all.worker.environment.DATABASE_URL, /change-me@db/)
  } catch (e) { if (e.code !== 'ENOENT') throw e } finally { rmSync(dir, { recursive: true }) }
})
test('message queues in Python: six workers at once, on a real PostgreSQL', { skip: skip || (!TEST_DATABASE_URL && 'Needs TEST_DATABASE_URL, see the README') }, async () => {
  const more = { ...env, DATABASE_URL: `${TEST_DATABASE_URL}_jobs`, PYTHONPATH: root + 'message-queues' }
  await run(py, ['-c', "import os, psycopg; db = psycopg.connect(os.environ['DATABASE_URL'], autocommit=True); db.execute('DROP TABLE IF EXISTS jobs'); db.execute(open('message-queues/jobs.sql').read())"], { cwd: root, env: more })
  const { stdout } = await run(py, ['-m', 'pytest', '-q', '-p', 'no:cacheprovider', 'test/python/race_check.py'], { cwd: root, env: more, timeout: 40_000 }).catch((e) => { throw new Error(e.stdout + e.stderr) })
  assert.match(stdout, /1 passed/)
})
