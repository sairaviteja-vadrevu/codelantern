import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allStops, count, idOf, known, nextAfter, path, state, stopById } from '../../src/data/path.ts'
import { fixes } from '../../src/data/fixes.ts'
import { problems } from '../../src/data/algorithms/problems.ts'
import { documents } from '../../src/data/documents.ts'
import { project } from '../../src/data/project.ts'
import { asks } from '../../src/data/queries.ts'
import { storyBySlug } from '../../src/data/stories.ts'

const know = (did = [], told = 0) => ({ did, told, asks: (slug) => asks[slug].list.map((a) => a.id), fixes: (slug) => fixes[slug].map((x) => x.fn) })
const at = (id) => { const i = allStops.findIndex((s) => idOf(s) === id); assert.ok(i >= 0, `${id} is not on the path`); return i }

test('every stop of the path exists, once', () => {
  assert.equal(new Set(allStops.map(idOf)).size, allStops.length)
  for (const s of allStops) {
    if ('topic' in s) assert.ok(storyBySlug(s.topic), s.topic)
    if ('drill' in s) assert.ok(storyBySlug(s.drill), s.drill)
    if ('fix' in s) assert.ok(fixes[s.fix], s.fix)
    if ('ask' in s) assert.ok(asks[s.ask], s.ask)
    if ('solve' in s) for (const fn of s.fns) assert.ok(problems[s.solve].some((p) => p.fn === fn), fn)
  }
})
test('the projects are complete, in order, and nothing is needed before it was explained', () => {
  assert.deepEqual(allStops.filter((s) => 'build' in s).map((s) => s.build), [...project, ...documents].map((s) => s.slug))
  for (const s of [...project, ...documents]) for (const l of s.lessons) assert.ok(at(`topic-${l}`) < at(`build-${s.slug}`), `${l} comes after ${s.slug}`)
  allStops.forEach((s, i) => { const needs = s.ask ?? s.solve ?? s.drill ?? s.fix; if (needs) assert.ok(at(`topic-${needs}`) < i, `${needs} is asked too early`) })
  for (const p of path) assert.ok(p.stops.length >= 12 && p.stops.length <= 24, p.name)
})
test('what counts as finished', () => {
  const two = { solve: 'two-pointers', fns: ['heaviestPair', 'sharedHours'] }
  assert.deepEqual(count(two, know(['two-pointers/heaviestPair'])), [1, 2])
  assert.equal(state(two, know(['two-pointers/heaviestPair', 'two-pointers/sharedHours'])), 'done')
  assert.equal(state({ topic: 'ssh' }, know(['story/ssh'])), 'done')
  assert.equal(state({ ask: 'sql-joins' }, know(asks['sql-joins'].list.map((a) => `sql-joins/${a.id}`))), 'done')
  // Three answers are enough, and another topic with a longer name does not count
  assert.deepEqual(count({ drill: 'data' }, know(['drill/data-0', 'drill/data-x-1', 'drill/database-1'])), [1, 3])
  assert.equal(state({ drill: 'data' }, know([0, 1, 2, 3].map((n) => `drill/data-${n}`))), 'done')
  assert.deepEqual(count({ fix: 'deadlocks' }, know(['deadlocks/swapAll'])), [1, 2])
  assert.equal(state({ tell: true }, know([], 2)), 'done')
  assert.equal(state({ topic: 'ssh' }, know(['skip/topic-ssh'])), 'skipped')
  assert.equal(state({ topic: 'ssh' }, know(['skip/topic-ssh', 'story/ssh'])), 'done')
  assert.deepEqual(known(know(['story/apis', 'skip/topic-git']), (s) => ['apis', 'git', 'cache', 'browser'].includes(s)).map(idOf), ['topic-cache'])
})
test('after a stop comes the next open one of the path, never the next chapter', () => {
  const next = (id, did = []) => { const s = nextAfter(stopById(id), know(did)); return s && idOf(s) }
  assert.equal(next('topic-request'), 'topic-apis')
  assert.equal(next('topic-request', ['story/request', 'story/apis', 'skip/build-first']), 'topic-git')
  // At the end it goes back to what was left open, and when nothing is left there is no next
  assert.equal(next(idOf(allStops.at(-1))), 'topic-request')
  assert.equal(next('topic-request', allStops.map((s) => `skip/${idOf(s)}`)), undefined)
  assert.equal(stopById('topic-nothing'), undefined)
  assert.equal(stopById(null), undefined)
})
