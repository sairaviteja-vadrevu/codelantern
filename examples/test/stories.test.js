import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './helpers.js'
import { groups, stories } from '../../src/data/stories.ts'

test('every scene can be finished and stays short', () => {
  for (const s of stories) {
    assert.ok(s.scenes[s.cover], `${s.slug}: cover`)
    s.scenes.forEach((scene, i) => {
      const at = `${s.slug} scene ${i + 1}`
      const ids = scene.things.map((t) => t.id)
      assert.equal(new Set(ids).size, ids.length, `${at}: names repeat`)
      for (const id of [scene.tap].flat()) assert.ok(ids.includes(id), `${at}: nothing called ${id} to tap`)
      for (const id of Object.keys(scene.oops ?? {})) assert.ok(ids.includes(id) && ![scene.tap].flat().includes(id), `${at}: oops ${id}`)
      for (const line of scene.say.split(/(?<=[.!?]) /)) assert.ok(line.split(' ').length <= 16, `${at}: too long: ${line}`)
      assert.ok(scene.say.split(' ').length <= 21, `${at}: too many words`)
      assert.ok(!scene.talk || ids.includes(scene.talk[0]), `${at}: nobody called ${scene.talk?.[0]} to speak`)
      assert.ok((scene.talk?.[1] ?? '').split(' ').length <= 8, `${at}: speaks too long`)
      for (const t of scene.things) if (t.art !== 'frame') assert.ok(t.x - t.s / 2 >= 2 && t.x + t.s / 2 <= 99, `${at}: ${t.id} is off the stage`)
    })
  }
})
test('the numbers in the counting stories are right', () => {
  const chips = stories.find((s) => s.slug === 'sliding-window').scenes[0].things.filter((t) => t.art === 'lantern').map((t) => +t.t)
  const sums = chips.slice(2).map((n, i) => chips[i] + chips[i + 1] + n)
  assert.deepEqual(sums, [7, 8, 12, 9])
  const costs = stories.find((s) => s.slug === 'two-pointers').scenes[0].things.filter((t) => t.art === 'gem').map((t) => +t.t)
  const pairs = costs.flatMap((x, i) => costs.slice(i + 1).filter((y) => x + y === 10).map((y) => [x, y]))
  assert.deepEqual(pairs, [[4, 6]])
})
test('the menu lists every topic once, in the order of the tale', () => {
  assert.deepEqual(groups.flatMap((g) => g.slugs), stories.map((s) => s.slug))
  for (const s of stories) for (const line of [s.what, s.why]) assert.ok(line.split(' ').length <= 28, `${s.slug}: ${line}`)
})
test('every topic has a quiz with one right answer, not always in the same place', async () => {
  const { quizFor } = await load('../src/data/quizzes.ts', { bundle: true })
  for (const { slug } of stories) {
    const quiz = quizFor(slug)
    assert.ok(quiz?.length >= 3, `${slug}: no quiz`)
    for (const { q, options, a, why } of quiz) {
      assert.ok(q && why && options[a], `${slug}: ${q}`)
      assert.equal(new Set(options).size, options.length, `${slug}: ${q}`)
    }
    assert.ok(new Set(quiz.map((x) => x.a)).size > 1, `${slug}: the answer is always number ${quiz[0].a + 1}`)
  }
})
test('every problem, machine and word belongs to a topic that exists', async () => {
  const slugs = stories.map((s) => s.slug)
  const { patterns } = await load('../src/data/patterns.ts', { bundle: true })
  const { hops, glossary } = await load('../src/data/hops.ts', { bundle: true })
  for (const p of patterns) assert.ok(slugs.includes(p.topic), p.slug)
  for (const h of hops) assert.ok(slugs.includes(h.slug), h.slug)
  assert.equal(patterns.length, 12)
  assert.equal(glossary.length, 103)
})
test('no interview question is asked twice, and saved answers keep their number', async () => {
  const { readFileSync, readdirSync } = await import('node:fs')
  const dir = new URL('../../src/data/build/', import.meta.url)
  const text = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8')).join('\n')
  const asked = [...text.matchAll(/kind: '[^']+', (?:was: \d+, )?q: (['"])(.*?)\1/g)].map((m) => m[2])
  assert.ok(asked.length > 90, `${asked.length} questions`)
  assert.equal(new Set(asked).size, asked.length)
  for (const words of [/CAP theorem/, /SQL or NoSQL/, /Sessions or JWTs/, /keep a login/]) assert.equal(asked.filter((q) => words.test(q)).length, 1, `${words}`)
})
