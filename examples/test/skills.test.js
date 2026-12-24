import assert from 'node:assert/strict'
import { test } from 'node:test'
import { advice, intro, level, nextUp, parts, shows, skills } from '../../src/data/skills.ts'
import { stories } from '../../src/data/stories.ts'

const lesson = (slug) => stories.some((s) => s.slug === slug)
const story = (o) => ({ id: 'x', made: '', hard: '', did: '', changed: '', ...o })
const example = story(Object.fromEntries(parts.map((p) => [p.key, p.example])))
const found = (did) => shows(story({ did })).map((s) => s.slug)

test('every topic is in the skills check', () => {
  assert.equal(new Set(skills.map((s) => s.slug)).size, skills.length)
  assert.deepEqual(skills.map((s) => s.slug).sort(), stories.map((s) => s.slug).sort())
  for (const s of skills) if (lesson(s.slug)) assert.equal(s.name, stories.find((x) => x.slug === s.slug).topic)
  for (const s of skills) for (const c of s.can) assert.ok(c.startsWith('I ') && c.split(' ').length <= 17, c)
})
test('levels, next topics and the introduction', () => {
  assert.equal(level([], 'ssh'), 'new')
  assert.equal(level(['ssh/0'], 'ssh'), 'some')
  assert.equal(level(['ssh/0', 'ssh/2'], 'ssh'), 'some')
  assert.equal(level(['ssh/1', 'ssh/2'], 'ssh'), 'strong')
  const can = ['components/1', 'components/2', 'request/1', 'request/2', 'cache/0', 'apis/0', 'browser/0']
  assert.deepEqual(nextUp(can, lesson).map((s) => s.slug), ['apis', 'cache', 'browser'])
  assert.equal(intro(can, lesson), 'I am strong in component design and HTTP. I can explain how they work, and build with them. I also have experience with browser rendering. Right now I am going deeper into API design and caching.')
  assert.equal(intro([], lesson), 'Right now I am going deeper into HTTP and networking.')
  const all = skills.flatMap((s) => [`${s.slug}/1`, `${s.slug}/2`])
  assert.deepEqual(nextUp(all, lesson), [])
  assert.doesNotMatch(intro(all, lesson), /Right now/)
})
test('a work story: which skills it shows, and what to improve', () => {
  assert.deepEqual(shows(example).map((s) => s.slug), ['apis', 'cache', 'rate-limiting'])
  assert.deepEqual(advice(example), [])
  assert.deepEqual(found('I built a nested menu with undo'), ['stacks-queues', 'trees'])
  assert.deepEqual(found('I moved our deploy to GitHub Actions and Docker'), ['go-live'])
  assert.deepEqual(found('I wrote a poem about the restaurant'), [])
  assert.equal(advice(story({ did: 'we fixed it', changed: 'It was faster' })).length, 3)
  assert.equal(advice(story({ did: 'word '.repeat(220), changed: 'half' })).length, 1)
})
