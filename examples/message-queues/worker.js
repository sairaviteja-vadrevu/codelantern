import { done, failed, take } from './queue.js'

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))

// One function for each kind of job. A job can come twice,
// so each function must be safe to run twice.
export async function work(handlers, { signal } = {}) {
  while (!signal?.aborted) {
    const job = await take()
    if (!job) {
      await wait(500) // nothing to do, look again soon
      continue
    }
    try {
      const run = handlers[job.kind]
      if (!run) throw new Error(`Nobody knows how to do "${job.kind}"`)
      await run(job.data, job.id)
      await done(job)
    } catch (err) {
      console.error(`Job ${job.id}, try ${job.tries}:`, err.message)
      await failed(job, err)
    }
  }
}
