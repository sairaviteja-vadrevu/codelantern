import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { busiestHours } from '../algorithms/busiest.js'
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
import { fixes } from '../../src/data/fixes.ts'
import { problems, pyName } from '../../src/data/algorithms/problems.ts'
import * as traces from '../../src/data/algorithms/traces.ts'
import { env, py, skip } from './py.js'

const at = (p) => fileURLToPath(new URL(p, import.meta.url))
const file = (f) => readFileSync(at(`../algorithms/${f}`), 'utf8')
const runner = at('../../src/ui/runner.py')
const rnd = (n) => Math.floor(Math.random() * n)
const list = (n, top) => Array.from({ length: n }, () => rnd(top))
const sorted = (n, top) => list(n, top).sort((a, b) => a - b)
const uniq = (n, top) => [...new Set(sorted(n, top))]
const all = Object.values(problems).flat()

function run(jobs) {
  const p = spawnSync(py, [at('./python/answers_check.py')], { input: JSON.stringify({ runner, jobs }), env, encoding: 'utf8', maxBuffer: 1e8 })
  assert.equal(p.status, 0, p.stderr)
  return JSON.parse(p.stdout)
}
const good = (r, n, name) => {
  assert.deepEqual(r.replies.filter((x) => x.type !== 'done' && !x.ok).slice(0, 2), [], name)
  assert.equal(r.replies.length, n + 1, name)
}

const rooms = (n) => Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => b).filter((b) => b !== a && Math.random() < 0.3))
const field = (h, w, chars, chance = 0.5) => Array.from({ length: h }, () => Array.from({ length: w }, () => chars[Number(Math.random() < chance)]).join(''))
const few = (n, top) => [...new Set(list(n, top))]
const heapRun = (u, n) => { const h = []; for (const x of u) push(h, x); return [Array.from({ length: Math.min(n, u.length) }, () => pop(h)), h] }

/** Lists for each problem that follow its rules */
const make = {
  heaviestPair: () => [sorted(rnd(10), 30), rnd(60)],
  sharedHours: () => [uniq(rnd(10), 30), uniq(rnd(10), 30)],
  shortestWait: () => [sorted(rnd(10), 30), sorted(rnd(10), 30)],
  quietestHours: () => { const u = list(1 + rnd(10), 9); return [u, 1 + rnd(u.length)] },
  longestMix: () => [list(rnd(12), 5).map((x) => 'abcde'[x]), 1 + rnd(4)],
  firstAlarm: () => [sorted(rnd(10), 30), 1 + rnd(4), 1 + rnd(10)],
  placeFor: () => [sorted(rnd(10), 30).reverse(), rnd(32)],
  hottestHour: () => { const s = uniq(1 + rnd(10), 90), c = rnd(s.length); return [[...s.slice(0, c), ...s.slice(c).reverse()]] },
  canReach: () => { const d = rooms(1 + rnd(8)); return [d, 0, rnd(d.length)] },
  countPonds: () => [field(4, 6, '.~')],
  wayOut: () => { const m = field(4, 4, '.#', 0.3); m[0] = `.${m[0].slice(1)}`; m[3] = `${m[3].slice(0, 3)}.`; return [m] },
  newsTime: () => { const d = rooms(1 + rnd(8)); return [d, few(1 + rnd(2), d.length)] },
  daysToFinish: () => { const n = rnd(7); return [n, n > 1 ? list(rnd(7), n).map((x) => [x, rnd(n)]) : []] },
  fairSoup: () => [list(1 + rnd(6), 9), rnd(20)],
  mergeTime: () => [list(rnd(8), 9)],
  closingTime: () => [list(rnd(9), 9), 1 + rnd(4)],
  quickestRoute: () => { const d = rooms(1 + rnd(8)); return [d.map((to) => to.map((b) => [b, rnd(9)])), 0, rnd(d.length)] },
  runningMiddle: () => [list(rnd(12), 20)],
  waysUp: () => { const n = 1 + rnd(12); return [n, few(rnd(3), n).map((x) => x + 1)] },
  bestShows: () => [list(rnd(12), 20)],
  canRead: () => [field(1, rnd(9), 'ab')[0], few(rnd(4), 5).map((i) => ['a', 'ab', 'ba', 'bb', 'aab'][i])],
  keptLines: () => [[...field(1, rnd(9), 'xy')[0]], [...field(1, rnd(9), 'xy')[0]]],
  packTrunk: () => { const w = list(rnd(7), 9).map((x) => x + 1); return [w, w.map(() => rnd(9)), rnd(25)] },
  allOrders: () => [[...'ABCDE'].slice(0, rnd(5))],
  allTeams: () => [[...'ABCDEF'].slice(0, rnd(7)), rnd(4)],
  findWord: () => [field(3, 3, 'ab'), field(1, 1 + rnd(6), 'ab')[0]],
  splitWork: () => [list(rnd(7), 9).map((x) => x + 1), 1 + rnd(3), 5 + rnd(12)],
  countSeatings: () => [1 + rnd(5)],
  slowestPrinter: () => { const j = list(1 + rnd(8), 30).map((x) => x + 1); return [j, j.length + rnd(20)] },
}

test('Python answers: right on the examples, on big lists in time, and the same as JavaScript', { skip }, () => {
  const jobs = all.map((p) => {
    const js = new Function(`'use strict';${file(`problems/${p.fn}.js`)}\nreturn ${p.fn}`)()
    const more = Array.from({ length: 400 }, () => { const args = make[p.fn](); return { args, want: js(...structuredClone(args)) } })
    const code = file(`problems/${pyName(p.fn)}.py`)
    assert.ok(code.includes(`def ${pyName(p.fn)}(${p.params}):`))
    return { code, name: pyName(p.fn), cases: [...p.cases, ...more, ...(p.big ? [p.big.make()] : [])] }
  })
  run(jobs).forEach((r, i) => {
    good(r, jobs[i].cases.length, jobs[i].name)
    assert.ok(r.ms < 1500, `${jobs[i].name} took ${r.ms} ms`)
  })
})

test('Python walkthroughs: same answers as the animations, and one line for each step', { skip }, () => {
  const many = (f) => Array.from({ length: 400 }, f)
  const jobs = [
    ['pair', 'find_pair', many(() => { const a = [sorted(rnd(12), 30), rnd(60)]; return { args: a, want: findPair(...a) } })],
    ['repeats', 'remove_repeats', many(() => { const a = [sorted(rnd(12), 9)]; return { args: a, want: removeRepeats([...a[0]]) } })],
    ['busiest', 'both', many(() => { const u = list(1 + rnd(12), 20), k = 1 + rnd(u.length), r = busiestHours(u, k); return { args: [u, k], want: [r.start, r.best] } }), '\ndef both(*a): return list(busiest_hours(*a))'],
    ['longest', 'longest_trip', many(() => { const a = [list(rnd(12), 20), rnd(60)]; return { args: a, want: longestTrip(...a) } })],
    ['search', 'search', many(() => { const a = [uniq(rnd(12), 30), rnd(30)]; return { args: a, want: search(...a) } })],
    ['first_broken', 'first', many(() => { const n = 1 + rnd(20), bad = rnd(n); return { args: [n, bad], want: bad } }), '\ndef first(n, bad): return first_broken(range(n), lambda i: i >= bad)'],
    ['fewest_doors', 'shortest_way', many(() => { const d = rooms(1 + rnd(8)), a = [d, 0, rnd(d.length)]; return { args: a, want: shortestWay(...a) } })],
    ['pond', 'pond_size', many(() => { const m = field(4, 5, '.~', 0.6); m[1] = `~${m[1].slice(1)}`; return { args: [m, 1, 0], want: pondSize(m, 1, 0) } })],
    ['heap', 'both', many(() => { const a = [list(1 + rnd(9), 20), rnd(5)]; return { args: a, want: heapRun(...a) } }), '\ndef both(u, n):\n    h = []\n    for x in u: push(h, x)\n    return [[pop(h) for _ in range(min(n, len(u)))], h]'],
    ['best_few', 'best_few', many(() => { const a = [list(rnd(12), 20), 1 + rnd(4)]; return { args: a, want: bestFew(...a) } })],
    ['coins', 'fewest_coins', many(() => { const a = [few(1 + rnd(3), 6).map((x) => x + 1), rnd(20)]; return { args: a, want: fewestCoins(...a) } })],
    ['cheapest', 'cheapest_way', many(() => { const w = 1 + rnd(4), a = [Array.from({ length: 1 + rnd(4) }, () => list(w, 9))]; return { args: a, want: cheapestWay(...a) } })],
    ['pick', 'pick_exactly', many(() => { const a = [list(rnd(7), 9).map((x) => x + 1), rnd(25)]; return { args: a, want: pickExactly(...a) } })],
    ['rivals', 'seat_rivals', [1, 2, 3, 4, 5, 6].map((n) => ({ args: [n], want: seatRivals(n) }))],
  ].map(([f, name, cases, extra = '']) => ({ code: file(`${f}.py`) + extra, name, cases }))
  run(jobs).forEach((r, i) => good(r, jobs[i].cases.length, jobs[i].name))

  const frames = {
    pair: [traces.pair([1, 5, 9], 6), traces.pair([1, 5, 9], 14), traces.pair([1, 5, 9], 2)], repeats: [traces.repeats([1, 1, 2])], busiest: [traces.busiest([1, 5, 9, 1, 1], 2)],
    longest: [traces.longest([4, 9, 2], 6)], search: [traces.search([1, 5, 9], 1), traces.search([1, 5, 9], 10)], first_broken: [traces.broken(10, 6)],
    fewest_doors: [traces.shortest([[1], [0], []], 0, 1, []), traces.shortest([[1], [0], []], 0, 2, [])], pond: [traces.pond(['~~'], 0, 0)], heap: [traces.heap([5, 3, 8, 1, 9], 2)],
    best_few: [traces.bestFew([1, 2, 3], 2)], coins: [traces.coins([1, 3], 4)], cheapest: [traces.cheapest([[1, 2], [3, 4]])], pick: [traces.pick([7, 5, 3], 8), traces.pick([2], 1)], rivals: [traces.rivals(4)],
  }
  for (const [name, runs] of Object.entries(frames)) {
    const lines = file(`${name}.py`).split('\n')
    const used = new Set(runs.flatMap((r) => r.frames.map((f) => f.at)))
    assert.deepEqual([...used].sort(), Object.keys(traces.pyAt[name]).sort(), name)
    for (const [js, there] of Object.entries(traces.pyAt[name])) assert.equal(lines.filter((l) => l.includes(there)).length, 1, `${name}: ${js}`)
  }
})

const allFixes = Object.values(fixes).flat()
const fixed = (p) => readFileSync(at(`../fixes/${pyName(p.fn)}.py`), 'utf8')
const every = (p) => [...p.cases, ...(p.big ? [p.big.make()] : [])]

test('problems about many things at once: the solutions pass, and the code to fix really fails', { skip }, async () => {
  assert.equal(new Set([...all, ...allFixes].map((p) => p.fn)).size, all.length + allFixes.length)
  run(allFixes.map((p) => {
    assert.ok(fixed(p).includes(`def ${pyName(p.fn)}(${p.params}):`), p.fn)
    return { code: fixed(p), name: pyName(p.fn), cases: every(p) }
  })).forEach((r, i) => {
    good(r, every(allFixes[i]).length, allFixes[i].fn)
    assert.ok(r.ms < 1500, `${allFixes[i].fn} took ${r.ms} ms`)
  })
  // The code to fix, and what the reader hears about it
  const broken = allFixes.filter((p) => p.given)
  // Side by side, because some of them wait for two seconds
  const heard = await Promise.all(broken.map((p) => new Promise((done, fail) => {
    const kid = spawn(py, [at('./python/answers_check.py')], { env })
    let out = ''
    kid.stdout.on('data', (d) => { out += d })
    kid.on('close', () => { try { done(JSON.parse(out)[0].replies.find((x) => x.type !== 'done' && !x.ok)) } catch (e) { fail(e) } })
    kid.stdin.end(JSON.stringify({ runner, jobs: [{ code: p.given, name: pyName(p.fn), cases: every(p) }] }))
  })))
  assert.deepEqual(broken.map((p, i) => [p.fn, heard[i]?.stuck ? `stuck on ${heard[i].i}` : heard[i]?.got]), [
    ['readBadge', "'alder'"], ['comeBack', "['in']"], ['showNote', "'<p>&amp;lt;b&amp;gt;hop!&amp;lt;/b&amp;gt;</p>'"], ['findNotes', `["SELECT text FROM notes WHERE author = 'mira'", []]`], ['mayPost', 'True'],
    ['boilAll', 'stuck on 3'], ['sellSeats', '[10, -9]'], ['loadOnce', "[['TEA', 'TEA', 'TEA'], 3]"], ['swapAll', 'stuck on 0'], ['sendLetters', "[['A', 'B', 'C'], 3]"], ['waitForAnswers', 'stuck on 0'],
    ['fitHistory', '[3, 4]'], ['cutText', "[['a', 'b', 'c'], ['c', 'd', 'e'], ['e', 'f', 'g'], ['g']]"],
  ])
})

const cases = [{ args: [2], want: 4 }]
const odd = [
  ['def f(x):\n    return x * 2.0', { ok: false, got: '4.0' }],
  ['def f(x):\n    pass', { ok: false, got: 'None' }],
  ['def f(x):\n    print("hi", x)\n    return 4', { ok: true, logs: ['hi 2'] }],
  ['def g(x): return 4', { type: 'error', i: -1, message: 'There is no function called f. Keep that name so it can be tested.' }],
  ['def f(x):\n    y = 1\n    return y + z', { type: 'error', i: 0, message: "Line 3. NameError: name 'z' is not defined" }],
  ['def f(x)\n    return 4', { type: 'error', i: -1, message: "Line 1. SyntaxError: expected ':'" }],
  ['def f(x):\n    raise SystemExit', { type: 'error', message: 'Line 2. SystemExit' }],
  ['async def f(x):\n    return x * 2', { ok: true, got: '4' }],
  ['async def f(x):\n    raise TimeoutError("mine")', { type: 'error', i: 0, message: 'Line 2. TimeoutError: mine' }],
  ['def f(x):\n    return f(x)', { type: 'error', i: 0 }],
]
const jobs = odd.map(([code]) => ({ code, name: 'f', cases }))
const same = (all) => all.forEach((r, i) => {
  for (const [k, v] of Object.entries(odd[i][1])) assert.deepEqual(r[0][k], v, odd[i][0])
  assert.equal(r.at(-1).type, 'done')
})

test('the Python runner explains mistakes by line', { skip }, () => same(run(jobs).map((r) => r.replies)))

const pyodide = new URL('../../node_modules/pyodide/pyodide.mjs', import.meta.url)
test('the same runner works in the Python that the browser uses', { skip: !existsSync(pyodide) && 'Run npm install in the main folder first' }, async () => {
  const { loadPyodide } = await import(pyodide)
  const p = await loadPyodide()
  p.runPython(readFileSync(runner, 'utf8'))
  const check = p.globals.get('check')
  const go = async (j) => { const out = []; await check(j.code, j.name, JSON.stringify(j.cases), (t) => out.push(JSON.parse(t))); return out }
  const heard = []
  for (const j of jobs.slice(0, 9)) heard.push(await go(j))
  same(heard)
  const passes = async (x, code) => {
    const n = every(x).length, got = await go({ code, name: pyName(x.fn), cases: every(x) })
    return got.length === n + 1 && got.slice(0, -1).every((y) => y.ok)
  }
  for (const x of allFixes) assert.ok(await passes(x, fixed(x)), x.fn)
  for (const x of all) {
    const c = [...x.cases, ...(x.big ? [x.big.make()] : [])], began = performance.now()
    assert.ok((await go({ code: file(`problems/${pyName(x.fn)}.py`), name: pyName(x.fn), cases: c })).slice(0, -1).every((r) => r.ok), x.fn)
    assert.ok(performance.now() - began < 1500, x.fn)
  }
})
