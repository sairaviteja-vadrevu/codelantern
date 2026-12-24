import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { busiestHours } from '../algorithms/busiest.js'
import { firstBroken } from '../algorithms/first-broken.js'
import { longestTrip } from '../algorithms/longest.js'
import { findPair } from '../algorithms/pair.js'
import { removeRepeats } from '../algorithms/repeats.js'
import { search } from '../algorithms/search.js'
import { bestFew } from '../algorithms/best-few.js'
import { cheapestWay } from '../algorithms/cheapest.js'
import { fewestCoins } from '../algorithms/coins.js'
import { shortestWay } from '../algorithms/fewest-doors.js'
import { pop, push } from '../algorithms/heap.js'
import { pickExactly } from '../algorithms/pick.js'
import { pondSize } from '../algorithms/pond.js'
import { seatRivals } from '../algorithms/rivals.js'
import { problems } from '../../src/data/algorithms/problems.ts'
import * as traces from '../../src/data/algorithms/traces.ts'

const file = (f) => readFileSync(new URL(`../algorithms/${f}`, import.meta.url), 'utf8')
const rnd = (n) => Math.floor(Math.random() * n)
const list = (n, top) => Array.from({ length: n }, () => rnd(top))
const uniqs = (n, top) => [...new Set(list(n, top))]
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

const rooms = (n, chance = 0.3) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => b).filter((b) => b !== a && Math.random() < chance))
const field = (h, w, chars, chance = 0.5) => Array.from({ length: h }, () => Array.from({ length: w }, () => chars[Number(Math.random() < chance)]).join(''))
/** How far each room is, found by asking again and again until nothing changes */
const farFrom = (doors, first) => {
  const far = doors.map((_, i) => (first.includes(i) ? 0 : Infinity))
  for (let t = 0; t < doors.length; t++) doors.forEach((to, a) => to.forEach((b) => { far[b] = Math.min(far[b], far[a] + 1) }))
  return far
}
const mixes = (l) => Array.from({ length: 2 ** l.length }, (_, m) => l.filter((_, i) => m & (2 ** i)))
const sum = (l) => l.reduce((a, b) => a + b, 0)
const gridDoors = (rows, free) => rows.flatMap((row, r) => [...row].map((x, c) => (x !== free ? [] : [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([y, z]) => rows[y]?.[z] === free).map(([y, z]) => y * row.length + z))))

test('graphs, heaps, tables and dead ends: the walkthrough code agrees with the slow and obvious way', () => {
  for (let t = 0; t < 1500; t++) {
    const doors = rooms(1 + rnd(8)), goal = rnd(doors.length), far = farFrom(doors, [0])[goal]
    const way = shortestWay(doors, 0, goal)
    if (far === Infinity) assert.equal(way, null)
    else { assert.equal(way.length - 1, far); way.slice(1).forEach((r, i) => assert.ok(doors[way[i]].includes(r))) }
    const map = field(4, 5, '.~', 0.6), at = [...map.join('')].indexOf('~')
    if (at >= 0) assert.equal(pondSize(map, Math.floor(at / 5), at % 5), farFrom(gridDoors(map, '~'), [at]).filter((x) => x < Infinity).length)
    const u = list(1 + rnd(9), 20), h = []
    for (const x of u) push(h, x)
    h.forEach((x, i) => assert.ok(i === 0 || h[(i - 1) >> 1] <= x))
    assert.deepEqual(u.map(() => pop(h)), [...u].sort((a, b) => a - b))
    const k = 1 + rnd(4)
    assert.deepEqual(bestFew(u, k), [...u].sort((a, b) => b - a).slice(0, k))
    const kinds = uniqs(1 + rnd(3), 6).map((x) => x + 1), amount = rnd(12)
    let made = new Set([0]), n = 0
    while (!made.has(amount) && n <= amount) { made = new Set([...made].flatMap((x) => kinds.map((c) => x + c))); n++ }
    assert.equal(fewestCoins(kinds, amount), n > amount ? -1 : n)
    const wide = 1 + rnd(4), grid = Array.from({ length: 1 + rnd(4) }, () => list(wide, 9))
    const walk = (r, c) => (grid[r]?.[c] === undefined ? Infinity : r === grid.length - 1 && c === wide - 1 ? grid[r][c] : grid[r][c] + Math.min(walk(r + 1, c), walk(r, c + 1)))
    assert.equal(cheapestWay(grid), walk(0, 0))
    const gems = list(rnd(7), 9).map((x) => x + 1), want = rnd(25), found = pickExactly(gems, want)
    if (found) assert.ok(sum(found) === want && mixes(gems).some((m) => String(m) === String(found)))
    else assert.ok(!mixes(gems).some((m) => sum(m) === want))
  }
  for (const [n, seats] of [[1, [0]], [2, null], [3, null], [4, [1, 3, 0, 2]], [5, [0, 2, 4, 1, 3]]]) assert.deepEqual(seatRivals(n), seats)
})

test('algorithms: animations match the code beside them, line by line', () => {
  const check = (name, { frames, result }, real) => {
    assert.deepEqual(result, real, name)
    const lines = file(name).split('\n')
    for (const f of frames) {
      assert.equal(lines.filter((l) => l.includes(f.at)).length, 1, `${name}: ${f.at}`)
      for (const i of [...Object.values(f.ptr), ...(f.win ?? []), ...(f.on ?? []), ...(f.good ?? []), ...(f.bad ?? [])]) assert.ok(i >= 0 && i < f.cells.length, `${name}: ${f.note}`)
      if (f.tags) assert.equal(f.tags.length, f.cells.length)
      if (f.ask) assert.ok(f.ask.options[f.ask.a] && new Set(f.ask.options).size === f.ask.options.length, `${name}: ${f.ask.q} ${f.ask.options}`)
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
    const doors = rooms(2 + rnd(5)), to = rnd(doors.length)
    check('fewest-doors.js', traces.shortest(doors, 0, to, doors.map((_, i) => [i, 0])), shortestWay(doors, 0, to))
    const map = field(3, 4, '.~', 0.6), at = [...map.join('')].indexOf('~')
    if (at >= 0) check('pond.js', traces.pond(map, Math.floor(at / 4), at % 4), pondSize(map, Math.floor(at / 4), at % 4))
    const h = [], pops = rnd(4)
    for (const x of u) push(h, x)
    const out = u.slice(0, pops).map(() => pop(h))
    check('heap.js', traces.heap(u, pops), { heap: h, out })
    check('best-few.js', traces.bestFew(u, 3), bestFew(u, 3))
    const kinds = uniqs(1 + rnd(3), 6).map((x) => x + 1), amount = 1 + rnd(9)
    check('coins.js', traces.coins(kinds, amount), fewestCoins(kinds, amount))
    const grid = Array.from({ length: 1 + rnd(4) }, () => list(3, 9))
    check('cheapest.js', traces.cheapest(grid), cheapestWay(grid))
    const gems = list(rnd(6), 9).map((x) => x + 1), want = rnd(20)
    check('pick.js', traces.pick(gems, want), pickExactly(gems, want))
    if (t < 6) check('rivals.js', traces.rivals(t + 1), seatRivals(t + 1))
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

test('the new problems: random answers agree with the slow and obvious way', () => {
  const get = (fn) => new Function(`'use strict';${file(`problems/${fn}.js`)}\nreturn ${fn}`)()
  const f = Object.fromEntries(Object.values(problems).flat().map((p) => [p.fn, get(p.fn)]))
  const orders = (l) => (l.length ? l.flatMap((x, i) => orders([...l.slice(0, i), ...l.slice(i + 1)]).map((o) => [x, ...o])) : [[]])
  for (let t = 0; t < 1000; t++) {
    const doors = rooms(1 + rnd(8)), n = doors.length, goal = rnd(n), first = uniqs(1 + rnd(2), n)
    assert.equal(f.canReach(doors, 0, goal), farFrom(doors, [0])[goal] < Infinity)
    const heard = Math.max(...farFrom(doors, first))
    assert.equal(f.newsTime(doors, first), heard === Infinity ? -1 : heard)
    const map = field(4, 5, '.~', 0.5), g = gridDoors(map, '~')
    assert.equal(f.countPonds(map), new Set([...map.join('')].flatMap((x, i) => (x === '~' ? [farFrom(g, [i]).findIndex((d) => d < Infinity)] : []))).size)
    const maze = field(4, 4, '.#', 0.3)
    maze[0] = `.${maze[0].slice(1)}`; maze[3] = `${maze[3].slice(0, 3)}.`
    const out = farFrom(gridDoors(maze, '.'), [0])[15]
    assert.equal(f.wayOut(maze), out === Infinity ? -1 : out)
    const count = rnd(6), needs = count > 1 ? list(rnd(6), count).map((x) => [x, rnd(count)]) : []
    const day = Array(count).fill(1)
    for (let i = 0; i <= count; i++) for (const [a, b] of needs) day[a] = Math.max(day[a], day[b] + 1)
    assert.equal(f.daysToFinish(count, needs), Math.max(0, ...day) > count ? -1 : Math.max(0, ...day))

    const u = list(1 + rnd(6), 9), ladles = rnd(12), bowls = [...u]
    for (let i = 0; i < ladles; i++) bowls[bowls.indexOf(Math.min(...bowls))]++
    assert.equal(f.fairSoup(u, ladles), Math.min(...bowls))
    const merge = (p) => (p.length < 2 ? 0 : Math.min(...p.flatMap((a, i) => p.slice(i + 1).map((b, j) => a + b + merge([...p.filter((_, k) => k !== i && k !== i + 1 + j), a + b])))))
    if (t < 150) assert.equal(f.mergeTime(u.slice(0, 5)), merge(u.slice(0, 5)))
    const desks = 1 + rnd(3), free = Array(desks).fill(0)
    for (const m of u) free[free.indexOf(Math.min(...free))] += m
    assert.equal(f.closingTime(u, desks), Math.max(...free))
    const roads = doors.map((to) => to.map((b) => [b, rnd(9)])), far = roads.map((_, i) => (i ? Infinity : 0))
    for (let i = 0; i < n; i++) roads.forEach((to, a) => to.forEach(([b, m]) => { far[b] = Math.min(far[b], far[a] + m) }))
    assert.equal(f.quickestRoute(roads, 0, goal), far[goal] === Infinity ? -1 : far[goal])
    assert.deepEqual(f.runningMiddle(u), u.map((_, i) => u.slice(0, i + 1).sort((a, b) => a - b)[i >> 1]))

    const steps = 1 + rnd(8), broken = uniqs(rnd(3), steps).map((x) => x + 1)
    const up = (s) => (s === steps ? 1 : [s + 1, s + 2].filter((x) => x <= steps && !broken.includes(x)).reduce((a, x) => a + up(x), 0))
    assert.equal(f.waysUp(steps, broken), up(0))
    const days = u.map((x, i) => ({ x, i }))
    assert.equal(f.bestShows(u), Math.max(...mixes(days).filter((m) => m.every((d, i) => !i || d.i - m[i - 1].i > 1)).map((m) => sum(m.map((d) => d.x)))))
    const text = field(1, rnd(8), 'ab')[0], words = uniqs(rnd(4), 5).map((i) => ['a', 'ab', 'ba', 'bb', 'aab'][i])
    const read = (s) => !s || words.some((w) => s.startsWith(w) && read(s.slice(w.length)))
    assert.equal(f.canRead(text, words), read(text))
    const a = [...field(1, rnd(6), 'xy')[0]], b = [...field(1, rnd(7), 'xy')[0]]
    const inB = (m) => { let i = 0; for (const x of b) if (x === m[i]) i++; return i === m.length }
    assert.equal(f.keptLines(a, b), Math.max(...mixes(a).filter(inB).map((m) => m.length)))
    const things = u.map((w) => ({ w: w + 1, j: rnd(9) })), limit = rnd(20)
    assert.equal(f.packTrunk(things.map((x) => x.w), things.map((x) => x.j), limit), Math.max(...mixes(things).filter((m) => sum(m.map((x) => x.w)) <= limit).map((m) => sum(m.map((x) => x.j)))))

    const names = [...'ABCDE'].slice(0, rnd(5)), size = rnd(4)
    assert.deepEqual(f.allOrders(names), orders(names))
    assert.deepEqual(f.allTeams(names, size), mixes(names).filter((m) => m.length === size).sort((x, y) => (x.join('') < y.join('') ? -1 : 1)))
    const jobs = u.map((x) => x + 1).slice(0, 5), people = 1 + rnd(3), max = 5 + rnd(12)
    const split = (i, h) => i === jobs.length ? h.every((x) => x <= max) : h.some((_, p) => split(i + 1, h.map((x, q) => (q === p ? x + jobs[i] : x))))
    assert.equal(f.splitWork(jobs, people, max), split(0, Array(people).fill(0)))
    const letters = field(3, 3, 'ab'), word = field(1, 1 + rnd(5), 'ab')[0], next = gridDoors(letters.map(() => '...'), '.'), flat = letters.join('')
    const spell = (path) => path.length === word.length || next[path.at(-1)].some((i) => !path.includes(i) && flat[i] === word[path.length] && spell([...path, i]))
    assert.equal(f.findWord(letters, word), [...flat].some((x, i) => x === word[0] && spell([i])))
  }
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(f.countSeatings), [1, 0, 0, 2, 10, 4, 40, 92])
})
