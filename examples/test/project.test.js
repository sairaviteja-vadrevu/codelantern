import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { project, tell } from '../../src/data/project.ts'
import { stories } from '../../src/data/stories.ts'
import { root } from './helpers.js'

const dirs = readdirSync(root + 'shortener').filter((d) => /^\d-/.test(d)).sort()

test('the project: a page for every folder, and every page is complete', () => {
  assert.deepEqual(project.map((s) => s.dir), dirs)
  for (const s of project) {
    for (const l of s.lessons) assert.ok(stories.some((x) => x.slug === l), `${s.slug}: no topic ${l}`)
    const ids = s.scene.things.map((t) => t.id)
    assert.ok(ids.includes(s.scene.talk[0]), `${s.slug}: who is speaking?`)
    for (const x of [...s.why, ...s.notes, s.own.say, s.ask.a]) for (const line of x.replace(/`[^`]*`/g, 'code').split(/(?<=[.?!”]) /)) assert.ok(line.split(' ').length <= 26, `${s.slug}: long: ${line}`)
  }
})
test('the project: files that the text names are there', () => {
  let have = new Set()
  for (const s of project) {
    for (const f of readdirSync(`${root}shortener/${s.dir}`)) have.add(f)
    for (const [, f] of s.setup.map((x) => /python (\w+\.py)/.exec(x.cmd)).filter(Boolean)) assert.ok(have.has(f), f)
    if (s.setup.some((x) => x.cmd.includes('requirements'))) assert.ok(have.has('requirements.txt'))
  }
  const count = (d) => (existsSync(d) ? readdirSync(d) : []).filter((f) => f.startsWith('test_')).flatMap((f) => readFileSync(d + f, 'utf8').match(/^def test_/gm)).length
  assert.ok(count(`${root}shortener/4-logins/`) > 8 && tell.length === 4)
})
