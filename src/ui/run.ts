import type { Case } from '../data/algorithms'
import type { Lang } from '../store'
import type { PyReply } from './runner-py.worker'
import type { Reply } from './runner.worker'

type Hear = (r: Reply | { type: 'ready' } | { type: 'missing' }) => void

/** One Python for the whole page, because it takes a moment to load */
let python: { worker: Worker; busy: boolean } | undefined
let runs = 0
export function warmUp() {
  return (python ??= { worker: new Worker(new URL('./runner-py.worker.ts', import.meta.url), { type: 'module' }), busy: false })
}
const drop = () => { python?.worker.terminate(); python = undefined }

/** Starts the reader's code in a worker. Returns a function that stops it. */
export function start(lang: Lang, job: { code: string; fn: string; cases: Case[] }, hear: Hear) {
  if (lang === 'js') {
    const w = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = ({ data }: MessageEvent<Reply>) => hear(data)
    w.onerror = () => hear({ type: 'missing' })
    hear({ type: 'ready' })
    w.postMessage(job)
    return () => w.terminate()
  }
  if (python?.busy) drop()
  const p = warmUp()
  const id = ++runs
  p.busy = true
  p.worker.onmessage = ({ data }: MessageEvent<PyReply>) => {
    if (data.id !== id) return
    if (data.reply.type === 'done') p.busy = false
    if (data.dead || data.reply.type === 'missing') drop()
    hear(data.reply)
  }
  p.worker.onerror = () => { drop(); hear({ type: 'missing' }) }
  p.worker.postMessage({ ...job, id })
  // Code that is still running can only be stopped by throwing this Python away
  return () => { if (p.busy && python === p) drop() }
}
