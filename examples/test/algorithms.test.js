import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { busiestHours } from '../algorithms/busiest.js'
import { firstBroken } from '../algorithms/first-broken.js'
import { longestTrip } from '../algorithms/longest.js'
import { findPair } from '../algorithms/pair.js'
import { removeRepeats } from '../algorithms/repeats.js'
import { search } from '../algorithms/search.js'
import { problems } from '../../src/data/algorithms/problems.ts'
import * as traces from '../../src/data/algorithms/traces.ts'

const file = (f) => readFileSync(new URL(`../algorithms/${f}`, import.meta.url), 'utf8')
const rnd = (n) => Math.floor(Math.random() * n)
const list = (n, top) => Array.from({ length: n }, () => rnd(top))
const sorted = (n, top) => list(n, top).sort((a, b) => a - b)

test('algorithms: every answer agrees with the slow and obvious way', () => {
  for (let t = 0; t < 3000; t++) {
    const s = sorted(rnd(12), 30), goal = rnd(60), u = list(1 + rnd(12), 20)
    const p = findPair(s, goal)
    if (p) assert.equal(s[p[0]] + s[p[1]], goal)
    else assert.ok(!s.some((a, i) => s.some((b, j) => i < j && a + b === goal)))
    assert.deepEqual(removeRepeats([...s]), [...new Set(s)])
    const k = 1 + rnd(u.length)
    const sums = u.slice(0, u.length - k + 1).map((_, i) => u.slice(i, i + k).reduce((a, b) => a + b))
    assert.deepEqual(busiestHours(u, k), { start: sums.indexOf(Math.max(...sums)), best: Math.max(...sums) })
    let far = 0
    for (let i = 0; i < u.length; i++) for (let j = i; j < u.length; j++) if (u.slice(i, j + 1).reduce((a, b) => a + b) <= goal) far = Math.max(far, j - i + 1)
    assert.equal(longestTrip(u, goal), far)
    const at = search(s, goal)
    assert.ok(at === -1 ? !s.includes(goal) : s[at] === goal)
    const n = 1 + rnd(20), bad = rnd(n), all = Array.from({ length: n }, (_, i) => i)
    assert.equal(firstBroken(all, (i) => i >= bad), bad)
  }
})

test('algorithms: animations match the code beside them, line by line', () => {
  const check = (name, { frames, result }, real) => {
    assert.deepEqual(result, real, name)
    const lines = file(name).split('\n')
    for (const f of frames) {
      assert.equal(lines.filter((l) => l.includes(f.at)).length, 1, `${name}: ${f.at}`)
      for (const i of [...Object.values(f.ptr), ...(f.win ?? []), ...(f.on ?? []), ...(f.good ?? []), ...(f.bad ?? [])]) assert.ok(i >= 0 && i < f.cells.length, `${name}: ${f.note}`)
      if (f.ask) assert.ok(f.ask.options[f.ask.a])
    }
  }
  for (let t = 0; t < 500; t++) {
    const s = sorted(2 + rnd(9), 30), u = list(3 + rnd(8), 20), goal = rnd(60)
    check('pair.js', traces.pair(s, goal), findPair(s, goal))
    check('repeats.js', traces.repeats(s), removeRepeats([...s]))
    check('busiest.js', traces.busiest(u, 3), busiestHours(u, 3))
    check('longest.js', traces.longest(u, goal), longestTrip(u, goal))
    check('search.js', traces.search(s, goal), search(s, goal))
    const n = 2 + rnd(11), bad = rnd(n)
    check('first-broken.js', traces.broken(n, bad), firstBroken(Array.from({ length: n }, (_, i) => `v${i + 1}`), (v) => Number(v.slice(1)) > bad))
  }
})

for (const p of Object.values(problems).flat()) {
  test(`problem: ${p.fn}`, () => {
    const solve = new Function(`'use strict';${file(`problems/${p.fn}.js`)}\nreturn ${p.fn}`)()
    assert.equal(solve.toString().match(/\((.*?)\)/)[1], p.params)
    for (const c of p.cases) assert.deepEqual(solve(...structuredClone(c.args)), c.want)
    if (p.big) {
      const c = p.big.make(), began = performance.now()
      assert.deepEqual(solve(...c.args), c.want)
      assert.ok(performance.now() - began < 300)
    }
  })
}

test('problems: random answers agree with the slow and obvious way', () => {
  const get = (fn) => new Function(`'use strict';${file(`problems/${fn}.js`)}\nreturn ${fn}`)()
  const f = Object.fromEntries(Object.values(problems).flat().map((p) => [p.fn, get(p.fn)]))
  const uniq = (n, top) => [...new Set(sorted(n, top))]
  for (let t = 0; t < 3000; t++) {
    const a = uniq(rnd(10), 30), b = uniq(rnd(10), 30), s = sorted(rnd(10), 30), u = list(1 + rnd(10), 9), k = 1 + rnd(u.length), lim = rnd(60)
    assert.equal(f.heaviestPair(s, lim), Math.max(0, ...s.flatMap((x, i) => s.slice(i + 1).map((y) => x + y)).filter((x) => x <= lim)))
    assert.deepEqual(f.sharedHours(a, b), a.filter((x) => b.includes(x)))
    const waits = a.flatMap((x) => b.map((y) => y - x)).filter((x) => x >= 0)
    assert.equal(f.shortestWait(a, b), waits.length ? Math.min(...waits) : -1)
    const sums = u.slice(0, u.length - k + 1).map((_, i) => u.slice(i, i + k).reduce((x, y) => x + y))
    assert.equal(f.quietestHours(u, k), sums.indexOf(Math.min(...sums)))
    const kinds = 1 + rnd(4)
    let mix = 0
    for (let i = 0; i < u.length; i++) for (let j = i; j < u.length; j++) if (new Set(u.slice(i, j + 1)).size <= kinds) mix = Math.max(mix, j - i + 1)
    assert.equal(f.longestMix(u, kinds), mix)
    const lim2 = 1 + rnd(4), sec = 1 + rnd(10)
    assert.equal(f.firstAlarm(s, lim2, sec), s.find((x, i) => s.slice(0, i + 1).filter((y) => x - y < sec).length > lim2) ?? -1)
    const down = [...s].reverse()
    assert.equal(f.placeFor(down, lim), down.filter((x) => x >= lim).length + 1)
    const set = uniq(1 + rnd(10), 90), cut = rnd(set.length + 1), hill = [...set.filter((_, i) => i < cut), ...set.filter((_, i) => i >= cut).reverse()]
    assert.equal(f.hottestHour(hill), hill.indexOf(Math.max(...hill)))
    const jobs = u.map((x) => x + 1), min = jobs.length + rnd(20)
    let speed = 1
    while (jobs.reduce((n, x) => n + Math.ceil(x / speed), 0) > min) speed++
    assert.equal(f.slowestPrinter(jobs, min), speed)
  }
})
