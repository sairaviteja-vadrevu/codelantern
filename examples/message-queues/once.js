// The queue may bring the same job twice. This makes sure
// that the work happens once for each id.
export function once(work, seen = new Map()) {
  return (id, ...args) => {
    if (!seen.has(id)) {
      const result = Promise.resolve().then(() => work(...args))
      seen.set(id, result)
      result.catch(() => seen.delete(id)) // it failed: allow another try
    }
    return seen.get(id) // the second caller gets the same answer
  }
}
