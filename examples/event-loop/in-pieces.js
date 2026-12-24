// Give the browser a turn, so it can paint and answer clicks
const pause = () =>
  globalThis.scheduler?.yield?.() ?? new Promise((done) => setTimeout(done))

// Does a lot of work without freezing the page
export async function inPieces(items, work, forMs = 10) {
  const results = []
  let start = performance.now()
  for (const item of items) {
    results.push(work(item))
    if (performance.now() - start > forMs) {
      await pause()
      start = performance.now()
    }
  }
  return results
}
