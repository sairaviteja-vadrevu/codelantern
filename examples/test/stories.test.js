import test from 'node:test'
import assert from 'node:assert/strict'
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
