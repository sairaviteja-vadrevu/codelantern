import { spawn } from 'node:child_process'
import { rmSync } from 'node:fs'
import { after } from 'node:test'

export const root = new URL('..', import.meta.url).pathname
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const kids = []
after(() => kids.forEach((k) => k.kill('SIGKILL')))

/** Runs an example the way a learner would, and waits until it answers */
export async function start(file, port, env = {}, cwd = root) {
  const kid = spawn('node', [root + file], { cwd, env: { ...process.env, PORT: port, ...env } })
  kids.push(kid)
  let out = ''
  kid.stdout.on('data', (d) => { out += d })
  kid.stderr.on('data', (d) => { out += d })
  const url = `http://127.0.0.1:${port}`
  for (let i = 0; i < 100; i++) {
    try { await fetch(url); return { url, kid, log: () => out } } catch (e) { if (e.cause?.code !== 'ECONNREFUSED') return { url, kid, log: () => out } }
    await sleep(50)
  }
  throw new Error(`${file} did not start\n${out}`)
}

/** Compiles a JSX example and gives it a page to live in */
export async function load(file, options = {}) {
  const { build } = await import('esbuild')
  const out = `${root}test/.${file.replaceAll('/', '-')}.mjs`
  await build({ entryPoints: [root + file], outfile: out, jsx: 'automatic', format: 'esm', ...options })
  try { return await import(out) } finally { rmSync(out) }
}
export async function browser() {
  const { JSDOM } = await import('jsdom')
  const { window } = new JSDOM('<div id="root"></div>', { url: 'https://shop.example' })
  Object.assign(globalThis, { window, document: window.document, HTMLElement: window.HTMLElement, FormData: window.FormData, location: window.location, IS_REACT_ACT_ENVIRONMENT: true })
}
