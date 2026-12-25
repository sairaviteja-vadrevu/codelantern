/** Runs a reader's Python away from the page. Python is loaded once, then used again for the next run. */
import type { loadPyodide } from 'pyodide'
import runner from './runner.py?raw'
import type { Job, Reply } from './runner.worker'

declare const __PYTHON__: string
/** `dead` means this Python cannot be used again */
export type PyReply = { id: number; dead: boolean; reply: Reply | { type: 'ready' } | { type: 'missing' } }

// Built from parts so that Vite leaves the address alone
const home = new URL(__PYTHON__, self.location.origin).href
const python = import(/* @vite-ignore */ `${home}pyodide.mjs`)
  .then((m: { loadPyodide: typeof loadPyodide }) => m.loadPyodide({ indexURL: home }))
  .then((p) => { p.runPython(runner); return p.globals.get('check') as (code: string, name: string, cases: string, send: (text: string) => void) => Promise<void> })
python.catch(() => {})

onmessage = async ({ data }: MessageEvent<Job & { id: number }>) => {
  const send = (reply: PyReply['reply'], dead = false) => postMessage({ id: data.id, reply, dead } satisfies PyReply)
  let check
  try { check = await python } catch { return send({ type: 'missing' }) }
  send({ type: 'ready' })
  try {
    await check(data.code, data.fn, JSON.stringify(data.cases), (text) => send(JSON.parse(text)))
  } catch {
    // Python itself fell over, for example after calling a function inside itself too often
    send({ type: 'error', i: -1, message: 'Python ran out of room. Does a function call itself without end?', logs: [] })
    send({ type: 'done' }, true)
  }
}
