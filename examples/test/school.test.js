import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join as at } from 'node:path'
import { test } from 'node:test'
import * as api from '../apis/api.js'
import { HashMap } from '../hash-maps/hash-map.js'
import { countBy, join, joinSlow } from '../hash-maps/join.js'
import { twoNumbers } from '../hash-maps/two-numbers.js'
import { closes } from '../stacks-queues/brackets.js'
import { Jobs } from '../stacks-queues/jobs.js'
import { isSearchTree } from '../trees/is-search-tree.js'
import { size } from '../trees/size.js'
import { add, has, inOrder } from '../trees/tree.js'
import { browser, load, root, sleep, start } from './helpers.js'

const some = (n, max) => Array.from({ length: n }, () => Math.floor(Math.random() * max))

test('hash maps: ours behaves like Map, and the fast join equals the slow one', () => {
  const ours = new HashMap(), real = new Map()
  for (const n of some(3000, 900)) { ours.set(`k${n}`, n * 2); real.set(`k${n}`, n * 2); ours.set(`k${n}`, n); real.set(`k${n}`, n) }
  assert.equal(ours.size, real.size)
  for (const [k, v] of real) assert.equal(ours.get(k), v)
  assert.equal(ours.get('nope'), undefined)
  const customers = [...new Set(some(80, 200))].map((id) => ({ id }))
  const orders = some(200, 200).map((customerId) => ({ customerId }))
  assert.deepEqual(join(orders, customers), joinSlow(orders, customers))
  assert.deepEqual([...countBy(['ab', 'c', 'de'], (w) => w.length)], [[2, 2], [1, 1]])
  for (let r = 0; r < 500; r++) {
    const list = some(8, 20), target = 15, got = twoNumbers(list, target)
    const any = list.some((a, i) => list.some((b, j) => i < j && a + b === target))
    assert.equal(got !== null, any)
    if (got) { assert.ok(got[0] < got[1]); assert.equal(list[got[0]] + list[got[1]], target) }
  }
})
test('trees: search tree, checker, folder size', async () => {
  for (let r = 0; r < 200; r++) {
    const list = some(30, 60)
    const tree = list.reduce(add, null)
    assert.deepEqual([...inOrder(tree)], [...new Set(list)].sort((a, b) => a - b))
    for (let n = 0; n < 60; n++) assert.equal(has(tree, n), list.includes(n))
    assert.ok(isSearchTree(tree))
  }
  // Fine beside its parent, wrong for the top of the tree
  assert.equal(isSearchTree({ value: 8, right: { value: 12, left: { value: 6 } } }), false)
  const dir = mkdtempSync(at(tmpdir(), 'size-'))
  execFileSync('mkdir', ['-p', at(dir, 'a/b')])
  const empty = await size(dir)
  writeFileSync(at(dir, 'x'), 'hello'); writeFileSync(at(dir, 'a/b/y'), 'you')
  assert.equal(await size(dir), empty + 8)
  assert.match(execFileSync('node', [`${root}trees/size.js`, dir]).toString(), /^0\.0 MB/)
  rmSync(dir, { recursive: true })
})
test('stacks and queues: brackets, jobs in order, the email server', async () => {
  for (const ok of ['', '()', '{[()]}', 'f(a[1])']) assert.ok(closes(ok), ok)
  for (const bad of ['(', ')', '([)]', '())']) assert.ok(!closes(bad), bad)
  const done = [], error = console.error
  console.error = () => {}
  const jobs = new Jobs(async (n) => { await sleep(n === 1 ? 15 : 1); if (n === 2) throw new Error('bad'); done.push(n) })
  ;[1, 2, 3].forEach((n) => jobs.add(n))
  await sleep(60); jobs.add(4); await sleep(20)
  console.error = error
  assert.deepEqual(done, [1, 3, 4])

  const { url, log } = await start('stacks-queues/server.js', 4170)
  const post = (body) => fetch(`${url}/welcome`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  assert.equal((await post({})).status, 400)
  assert.equal((await post({ email: 'a@sea.example' })).status, 202)
  assert.equal((await post({ email: 'b@sea.example' })).status, 202)
  assert.doesNotMatch(log(), /b@sea/)
  await sleep(700)
  assert.match(log(), /a@sea[^]*b@sea/)
})
test('apis: the client and the server agree', async () => {
  const { url } = await start('apis/server.js', 4171)
  const real = globalThis.fetch
  globalThis.fetch = (p, o) => real(url + p, o)
  try {
    const one = await api.listStories()
    assert.deepEqual([one.stories.length, one.next], [2, 2])
    assert.deepEqual((await api.listStories(one.next)).next, null)
    const made = await api.addStory(' New ')
    assert.deepEqual(await api.getStory(made.id), { id: 4, title: 'New' })
    await assert.rejects(api.addStory(''), /needs a title/)
    assert.equal(await api.removeStory(4), null)
    assert.equal(await api.removeStory(4), null)
    await assert.rejects(api.getStory(4), /no such story/)
    assert.equal((await fetch('/v1/stories?after=x')).status, 400)
  } finally { globalThis.fetch = real }
})
test('logins: password, badge, permission, logout', async () => {
  const { url } = await start('logins/server.js', 4172)
  const login = (name, password) => fetch(`${url}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, password }) })
  const get = async (path, cookie = '') => (await fetch(url + path, { headers: { cookie } })).status
  assert.equal((await login('mira', 'wrong')).status, 401)
  assert.equal((await login('ghost', 'wrong')).status, 401)
  assert.equal((await login('mira')).status, 400)
  const badge = async (...who) => { const r = await login(...who); assert.equal(r.status, 200); assert.match(r.headers.get('set-cookie'), /HttpOnly; SameSite=Lax/); return r.headers.get('set-cookie').split(';')[0] }
  const mira = await badge('mira', 'letters-with-wings'), alder = await badge('alder', 'stars-over-moonwell')
  assert.deepEqual([await get('/me'), await get('/tower'), await get('/me', mira), await get('/tower', mira), await get('/tower', alder)], [401, 401, 200, 403, 200])
  assert.equal((await fetch(`${url}/logout`, { method: 'POST', headers: { cookie: alder } })).status, 204)
  assert.equal(await get('/tower', alder), 401)
})
test('the React parts work', async () => {
  await browser()
  const { createElement: h } = await import('react')
  const { cleanup, fireEvent, render, screen } = await import('@testing-library/react')
  const container = () => ({ container: document.getElementById('root') })
  const { Comments } = await load('trees/Comments.jsx')
  render(h(Comments, { comments: [{ id: 2, parentId: 1, text: 'reply' }, { id: 1, parentId: null, text: 'top' }, { id: 3, parentId: 2, text: 'deep' }] }), container())
  assert.ok(document.querySelector('li li li').textContent === 'deep')
  cleanup()
  const { Editor } = await load('stacks-queues/Editor.jsx')
  render(h(Editor), container())
  const box = screen.getByLabelText('Story'), type = (value) => fireEvent.change(box, { target: { value } }), press = (t) => fireEvent.click(screen.getByText(t))
  type('a'); type('ab'); press('Undo'); assert.equal(box.value, 'a'); press('Undo'); assert.equal(box.value, '')
  press('Redo'); assert.equal(box.value, 'a'); type('x'); assert.ok(screen.getByText('Redo').disabled)
  cleanup()
  const { Login } = await load('logins/Login.jsx')
  let who, sent, reply = { ok: false, json: async () => ({ error: 'Wrong name or password' }) }
  const real = globalThis.fetch
  globalThis.fetch = async (_, o) => { sent = JSON.parse(o.body); return reply }
  render(h(Login, { onLogin: (u) => { who = u } }), container())
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'mira' } })
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'x' } })
  fireEvent.submit(document.querySelector('form')); await screen.findByText('Wrong name or password')
  assert.deepEqual(sent, { name: 'mira', password: 'x' })
  reply = { ok: true, json: async () => ({ name: 'mira' }) }
  fireEvent.submit(document.querySelector('form')); await screen.findByText('Log in'); await sleep(20)
  assert.deepEqual(who, { name: 'mira' })
  cleanup(); globalThis.fetch = real
})
test('git: every command does what the lesson says', () => {
  const dir = mkdtempSync(at(tmpdir(), 'git-')), repo = at(dir, 'work'), file = at(repo, 'spell.txt')
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_AUTHOR_NAME: 'T', GIT_AUTHOR_EMAIL: 't@example.com', GIT_COMMITTER_NAME: 'T', GIT_COMMITTER_EMAIL: 't@example.com', GIT_PAGER: 'cat' }
  const sh = (c, cwd = repo) => execFileSync('sh', ['-ec', c], { cwd, env, stdio: 'pipe' }).toString()
  const text = () => readFileSync(file, 'utf8')
  sh('git init -q --bare -b main far.git && git clone -q far.git work', dir)
  sh('git switch -qc main && echo shine > spell.txt && git add . && git commit -qm one && git push -qu origin main')
  // branch.sh, with the edit made where the comment says so
  const [before, after] = readFileSync(`${root}git/branch.sh`, 'utf8').split('# Change some files')
  sh(before); writeFileSync(file, 'shine and sing\n'); assert.match(sh(`# ${after}`), /\+shine and sing/)
  assert.match(sh('git log --oneline origin/singing-star'), /Let one star sing/)
  assert.equal(sh('git show main:spell.txt'), 'shine\n')
  // undo.sh, one command at a time
  const cmd = readFileSync(`${root}git/undo.sh`, 'utf8').split('\n').filter((l) => l.startsWith('git'))
  writeFileSync(file, 'oops\n'); sh(cmd[0]); assert.equal(text(), 'shine and sing\n')
  writeFileSync(file, 'two\n'); sh('git add .'); sh(cmd[1]); assert.equal(sh('git diff --cached'), ''); assert.equal(text(), 'two\n')
  sh('git commit -qam two'); sh(cmd[2]); assert.equal(text(), 'two\n'); assert.match(sh('git diff --cached --name-only'), /spell/)
  sh('git commit -qm two'); sh(cmd[3]); assert.equal(text(), 'shine and sing\n'); assert.match(sh('git log --oneline'), /Revert "two"/)
  assert.match(sh(cmd[4]), /reset/)
  rmSync(dir, { recursive: true })
})
