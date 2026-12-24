const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const busy = new Set([429, 502, 503, 504]) // worth another try

// For reading only. Repeating a payment could charge somebody twice.
export async function getWithRetry(url, { tries = 4, firstWait = 300 } = {}) {
  for (let i = 1; ; i++) {
    let problem
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
      if (!busy.has(res.status)) return res
      problem = new Error(`Still busy (${res.status})`)
    } catch (err) {
      problem = err // no answer at all
    }
    if (i === tries) throw problem

    // Wait up to 300ms, then 600ms, then 1200ms. The random part stops
    // thousands of browsers from all coming back at the same moment.
    await wait(Math.random() * firstWait * 2 ** (i - 1))
  }
}
