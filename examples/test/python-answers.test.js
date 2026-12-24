import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { busiestHours } from '../algorithms/busiest.js'
import { longestTrip } from '../algorithms/longest.js'
import { findPair } from '../algorithms/pair.js'
import { removeRepeats } from '../algorithms/repeats.js'
import { search } from '../algorithms/search.js'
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
  ].map(([f, name, cases, extra = '']) => ({ code: file(`${f}.py`) + extra, name, cases }))
  run(jobs).forEach((r, i) => good(r, jobs[i].cases.length, jobs[i].name))

  const frames = {
    pair: [traces.pair([1, 5, 9], 6), traces.pair([1, 5, 9], 14), traces.pair([1, 5, 9], 2)], repeats: [traces.repeats([1, 1, 2])], busiest: [traces.busiest([1, 5, 9, 1, 1], 2)],
    longest: [traces.longest([4, 9, 2], 6)], search: [traces.search([1, 5, 9], 1), traces.search([1, 5, 9], 10)], first_broken: [traces.broken(10, 6)],
  }
  for (const [name, runs] of Object.entries(frames)) {
    const lines = file(`${name}.py`).split('\n')
    const used = new Set(runs.flatMap((r) => r.frames.map((f) => f.at)))
    assert.deepEqual([...used].sort(), Object.keys(traces.pyAt[name]).sort(), name)
    for (const [js, there] of Object.entries(traces.pyAt[name])) assert.equal(lines.filter((l) => l.includes(there)).length, 1, `${name}: ${js}`)
  }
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
  const go = (j) => { const out = []; check(j.code, j.name, JSON.stringify(j.cases), (t) => out.push(JSON.parse(t))); return out }
  same(jobs.slice(0, 7).map(go))
  for (const x of all) {
    const c = [...x.cases, ...(x.big ? [x.big.make()] : [])], began = performance.now()
    assert.ok(go({ code: file(`problems/${pyName(x.fn)}.py`), name: pyName(x.fn), cases: c }).slice(0, -1).every((r) => r.ok), x.fn)
    assert.ok(performance.now() - began < 1500, x.fn)
  }
})
