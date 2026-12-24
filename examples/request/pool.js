// Runs every job, but never more than `limit` at the same time
export async function runAll(jobs, limit) {
  const results = new Array(jobs.length)
  let next = 0

  async function worker() {
    while (next < jobs.length) {
      const i = next++ // take the next job
      results[i] = await jobs[i]()
    }
  }

  const workers = Array.from({ length: Math.min(limit, jobs.length) }, worker)
  await Promise.all(workers)
  return results // in the order they were asked for
}
