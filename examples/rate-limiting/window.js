// At most `limit` requests in any `ms` milliseconds, for each caller
export function slidingLimit(limit, ms) {
  const times = new Map()
  return (caller, now = Date.now()) => {
    // Keep only the requests that are still inside the window
    const recent = (times.get(caller) ?? []).filter((t) => t > now - ms)
    const ok = recent.length < limit
    if (ok) recent.push(now)
    times.set(caller, recent)
    return ok
  }
}
