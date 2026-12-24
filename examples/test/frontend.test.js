import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { test } from 'node:test'
import { real } from '../../src/data/real.ts'
import { sameHeight, sameHeightSlow } from '../browser/same-height.js'
import { inPieces } from '../event-loop/in-pieces.js'
import { mapLimit } from '../event-loop/map-limit.js'
import { retry } from '../testing/retry.js'
import { browser, load, root, sleep } from './helpers.js'

const row = (slug, scene) => real[slug].rows.find((r) => r.scene === scene).code
// One page for the whole file, because Testing Library remembers the first one
let opened
const page = () => (opened ??= browser())
const at = () => ({ container: document.getElementById('root') })

test('browser: the page, and measuring before changing', async () => {
  const { JSDOM } = await import('jsdom')
  const { document: d } = new JSDOM(readFileSync(root + 'browser/index.html', 'utf8')).window
  assert.equal(d.querySelectorAll('img').length, 2)
  for (const img of d.querySelectorAll('img')) assert.ok(img.alt && img.getAttribute('width') && img.getAttribute('height'))
  assert.ok(d.querySelector('script').defer)

  const run = (f) => {
    const did = [], cards = [30, 80, 50].map((h) => ({ get offsetHeight() { did.push('measure'); return h }, style: { set minHeight(v) { did.push('change'); this.v = v } } }))
    f(cards)
    return { turns: did.filter((x, i) => x === 'measure' && did[i - 1] === 'change').length, sizes: cards.map((c) => c.style.v) }
  }
  assert.deepEqual(run(sameHeight), { turns: 0, sizes: ['80px', '80px', '80px'] })
  assert.deepEqual(run(sameHeightSlow), { turns: 2, sizes: ['80px', '80px', '80px'] })
  sameHeight([])

  const house = new JSDOM(row('browser', 1)).window
  assert.equal(house.document.querySelector('.door').parentElement.className, 'house')
})
test('event loop: the order, work in pieces, and a limit', async () => {
  const lines = execFileSync('node', [root + 'event-loop/order.js'], { encoding: 'utf8' }).trim().split('\n')
  assert.deepEqual(lines.map((l) => +l[0]), [1, 2, 3, 4, 5])
  const said = []
  new Function('console', row('event-loop', 3))({ log: (x) => said.push(x) })
  await sleep(10)
  assert.deepEqual(said, ['first', 'second'])

  let turns = 0
  const clock = setInterval(() => turns++, 1)
  const busy = (n) => { const end = performance.now() + 2; while (performance.now() < end); return n * 2 }
  assert.deepEqual(await inPieces([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], busy, 5), [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24])
  clearInterval(clock)
  assert.ok(turns >= 2, `others got ${turns} turns`)

  let now = 0, most = 0
  const out = await mapLimit([5, 1, 4, 2, 3], 2, async (n) => { most = Math.max(most, ++now); await sleep(n); now--; return n * 10 })
  assert.deepEqual(out, [50, 10, 40, 20, 30])
  assert.equal(most, 2)
  assert.deepEqual(await mapLimit([], 3, String), [])
  await assert.rejects(mapLimit([1], 1, async () => { throw new Error('no') }), /no/)
})
test('react: an old answer never wins, and errors show', async () => {
  await page()
  const { act, cleanup, render, screen } = await import('@testing-library/react')
  const { createElement: h } = await import('react')
  const { Spell } = await load('event-loop/Spell.jsx')
  // This server ignores the abort, the worst case
  globalThis.fetch = async (url) => { const id = url.split('/').at(-1); await sleep(id === '1' ? 60 : 10); return { ok: id !== '9', json: async () => ({ name: `Spell ${id}` }) } }
  const view = render(h(Spell, { id: 1 }), at())
  view.rerender(h(Spell, { id: 2 }))
  await act(() => sleep(100))
  assert.ok(screen.getByText('Spell 2'))
  view.rerender(h(Spell, { id: 9 }))
  await act(() => sleep(40))
  assert.ok(screen.getByRole('alert'))
  cleanup()
})
test('react: lanterns, saved settings, lazy map', async () => {
  await page()
  Object.defineProperty(globalThis, 'localStorage', { value: window.localStorage, configurable: true })
  const { act, cleanup, fireEvent, render, screen } = await import('@testing-library/react')
  const { createElement: h } = await import('react')
  const { Lanterns } = await load('components/Lanterns.jsx')
  let view = render(h(Lanterns, { names: ['Mira', 'Tobin', 'Juno'] }))
  const press = (name) => fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))
  press('Tobin'); press('Juno')
  assert.equal(screen.getByRole('status').textContent, '2 of 3 are on')
  press('Tobin')
  assert.equal(screen.getByRole('status').textContent, '1 of 3 are on')
  assert.equal(screen.getByRole('button', { name: /Juno/ }).getAttribute('aria-pressed'), 'true')
  cleanup()

  const { Settings } = await load('components/Settings.jsx', { bundle: true, packages: 'external' })
  view = render(h(Settings))
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Mira' } })
  view.unmount()
  render(h(Settings))
  assert.equal(screen.getByLabelText('Your name').value, 'Mira')
  cleanup()
  localStorage.setItem('name', '{broken')
  render(h(Settings))
  assert.equal(screen.getByLabelText('Your name').value, '')
  cleanup()

  const { App } = await load('web-performance/App.jsx', { bundle: true, packages: 'external' })
  render(h(App))
  assert.equal(screen.queryByText(/Every star/), null)
  await act(async () => { press('Show'); await sleep(20) })
  assert.ok(await screen.findByText('Every star over Moonwell'))
  cleanup()
})
test('web vitals are sent', async () => {
  await page()
  const sent = []
  Object.defineProperty(globalThis, 'navigator', { value: { sendBeacon: (url, body) => sent.push([url, JSON.parse(body)]) }, configurable: true })
  Object.assign(globalThis, { addEventListener: () => {}, removeEventListener: () => {}, self: window })
  const { report } = await load('web-performance/vitals.js', { bundle: true })
  report({ name: 'CLS', value: 0.123456, rating: 'needs-improvement' })
  assert.deepEqual(sent, [['/api/vitals', { name: 'CLS', value: 0.123, rating: 'needs-improvement', page: '/' }]])
})
test('accessible form and dialog', async () => {
  await page()
  const { cleanup, fireEvent, render, screen } = await import('@testing-library/react')
  const { createElement: h } = await import('react')
  const { SignUp } = await load('accessibility/SignUp.jsx')
  let email
  render(h(SignUp, { onDone: (e) => { email = e } }))
  const field = screen.getByLabelText('Email'), send = () => fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
  send()
  assert.equal(document.activeElement, field)
  assert.equal(field.getAttribute('aria-invalid'), 'true')
  assert.match(document.getElementById(field.getAttribute('aria-describedby')).textContent, /with an @/)
  field.value = 'mira@moonwell.example'; send()
  assert.equal(email, 'mira@moonwell.example')
  assert.equal(field.getAttribute('aria-describedby'), null)
  cleanup()

  // jsdom may not know showModal, so the browser's part is a stand-in here
  const D = window.HTMLDialogElement.prototype
  D.showModal = function () { this.open = true }
  D.close = function () { if (this.open) { this.open = false; this.dispatchEvent(new window.Event('close')) } }
  const { Confirm } = await load('accessibility/Confirm.jsx')
  let yes = 0, closed = 0
  const props = { question: 'Delete this spell?', onYes: () => yes++, onClose: () => closed++ }
  const view = render(h(Confirm, { ...props, open: true }))
  assert.ok(screen.getByRole('dialog', { name: 'Delete this spell?' }))
  fireEvent.click(screen.getByRole('button', { name: /Yes/ })); fireEvent.click(screen.getByRole('button', { name: /No/ }))
  assert.deepEqual([yes, closed], [1, 1])
  view.rerender(h(Confirm, { ...props, open: false }))
  assert.equal(screen.queryByRole('dialog'), null)
  cleanup()
})
test('testing: the lesson\'s own tests pass, and retry needs no real waiting', async () => {
  const out = execFileSync('npx', ['vitest', 'run', '--root', 'testing'], { cwd: root, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' }, stdio: ['ignore', 'pipe', 'pipe'] })
  rmSync(root + 'testing/node_modules', { recursive: true, force: true })
  assert.match(out, /Test Files\s+2 passed[^]*Tests\s+5 passed/)

  const waits = [], wait = async (ms) => { waits.push(ms) }
  let n = 0
  assert.equal(await retry(async () => { if (++n < 3) throw new Error('no'); return 'yes' }, { wait }), 'yes')
  assert.deepEqual(waits, [1000, 2000])
  await assert.rejects(retry(async () => { throw new Error('never') }, { wait }), /never/)

  const { total } = await import('../testing/price.js')
  for (const scene of [1, 5]) new Function('test', 'expect', 'total', row('testing', scene))((_, f) => f(), (x) => ({ toBe: (y) => assert.equal(x, y) }), total)
})
