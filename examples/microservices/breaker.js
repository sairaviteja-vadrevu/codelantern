// A circuit breaker. After a few failures in a row it stops asking
// for a while, so a sick service gets time to recover.
export function breaker(call, { failures = 3, restMs = 10_000, now = Date.now } = {}) {
  let failed = 0
  let restUntil = 0

  return async (...args) => {
    if (now() < restUntil) throw new Error('Resting, not asking')
    try {
      const result = await call(...args)
      failed = 0 // healthy again
      return result
    } catch (err) {
      failed += 1
      if (failed >= failures) restUntil = now() + restMs
      throw err
    }
  }
}
