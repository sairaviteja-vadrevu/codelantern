import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './helpers.js'

test('a backup comes back whole, and anything else is refused', async () => {
  const kept = {}
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v } }
  const s = await load('../src/store.ts', { bundle: true })
  s.markDid('story', 'ssh')
  s.saveStory({ id: 'a', made: 'A shop', hard: 'Slow', did: 'A cache', changed: 'Fast' })
  s.putOff('ssh-1')
  s.setFirst('code')
  const file = s.backup()
  s.resetAll()
  assert.equal(JSON.parse(s.backup()).did.length, 0)
  assert.equal(JSON.parse(s.backup()).first, 'code')
  s.restore(s.read(file))
  assert.equal(s.backup(), file)
  assert.ok(JSON.parse(file).later['ssh-1'] > s.day())
  for (const bad of ['', 'hello', '[]', '{"name":"other"}', null]) assert.equal(s.read(bad), null)
  // A damaged file must not break the site
  const odd = s.read('{"did":["story/ssh",5],"later":{"x":3},"stories":[null,{"id":"b"}],"answers":[]}')
  assert.deepEqual([odd.did, odd.later, odd.stories], [['story/ssh'], {}, []])
})
