import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { after } from 'node:test'
import { root, sleep } from './helpers.js'

export const py = root + '.venv/bin/python'
export const skip = !existsSync(py) && 'Make examples/.venv first, see the README'
export const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }
const kids = []
after(() => kids.forEach((k) => k.kill('SIGKILL')))

/** Runs a FastAPI example the way a learner would, and waits until it answers */
export async function serve(folder, port, more = {}, app = 'main:app', args = []) {
  const kid = spawn(py, ['-m', 'uvicorn', app, '--port', port, ...args], { cwd: root + folder, env: { ...env, PYTHONPATH: root + 'apis', ...more } })
  kids.push(kid)
  let out = ''
  kid.stdout.on('data', (d) => { out += d })
  kid.stderr.on('data', (d) => { out += d })
  const url = `http://127.0.0.1:${port}`
  for (let i = 0; i < 200; i++) {
    try { await fetch(url); return Object.assign(new String(url), { kid, log: () => out }) } catch { await sleep(50) }
  }
  throw new Error(`${folder} did not start\n${out}`)
}
