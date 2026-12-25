import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { documents, tellDocuments } from '../../src/data/documents.ts'
import { project, tell } from '../../src/data/project.ts'
import { stories } from '../../src/data/stories.ts'
import { root } from './helpers.js'

const both = [['shortener', project, tell], ['documents', documents, tellDocuments]]
const count = (d) => (existsSync(d) ? readdirSync(d) : []).filter((f) => f.startsWith('test_')).flatMap((f) => readFileSync(d + f, 'utf8').match(/^def test_/gm)).length

test('no two steps share an address', () => {
  const slugs = both.flatMap(([, steps]) => steps.map((s) => s.slug)).concat('links', 'documents')
  assert.equal(new Set(slugs).size, slugs.length)
})
for (const [folder, steps, tells] of both) {
  test(`${folder}: a page for every folder, and every page is complete`, () => {
    assert.deepEqual(steps.map((s) => s.dir), readdirSync(root + folder).filter((d) => /^\d-/.test(d)).sort())
    assert.equal(tells.length, 4)
    for (const s of steps) {
      for (const l of s.lessons) assert.ok(stories.some((x) => x.slug === l), `${s.slug}: no topic ${l}`)
      const ids = s.scene.things.map((t) => t.id)
      assert.ok(ids.includes(s.scene.talk[0]), `${s.slug}: who is speaking?`)
      for (const x of [...s.why, ...s.notes, s.own.say, s.ask.a]) for (const line of x.replace(/`[^`]*`/g, 'code').split(/(?<=[.?!”]) /)) assert.ok(line.split(' ').length <= 26, `${s.slug}: long: ${line}`)
    }
  })
  test(`${folder}: files that the text names are there, and the code fits the page`, () => {
    const have = new Set()
    for (const s of steps) {
      const dir = `${root}${folder}/${s.dir}/`
      for (const f of readdirSync(dir)) { have.add(f); if (f.endsWith('.py')) for (const line of readFileSync(dir + f, 'utf8').split('\n')) assert.ok(line.length <= 110, `${s.dir}/${f}: ${line}`) }
      for (const [, f] of s.setup.map((x) => /python (\w+\.py)/.exec(x.cmd)).filter(Boolean)) assert.ok(have.has(f), f)
      if (s.setup.some((x) => x.cmd.includes('requirements'))) assert.ok(have.has('requirements.txt'))
    }
    assert.ok(steps.some((s) => count(`${root}${folder}/${s.dir}/`) > 6))
  })
}
