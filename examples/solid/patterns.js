// Strategy: choose how to do something, and change it easily
export const sorters = {
  cheapest: (a, b) => a.price - b.price,
  name: (a, b) => a.name.localeCompare(b.name),
}
export const show = (items, by) => items.toSorted(sorters[by])

// Adapter: a plug that makes somebody else's code fit yours.
// Their service says `dispatchMessage({ to, body })`. Your app says `send(to, text)`.
export const mailAdapter = (theirs) => ({
  send: (to, text) => theirs.dispatchMessage({ to, body: text }),
})

// Factory: one place that decides what to make
export function makeStorage(name) {
  if (name === 'memory') {
    const data = new Map()
    return { get: (k) => data.get(k), set: (k, v) => void data.set(k, v) }
  }
  throw new Error(`Unknown storage: ${name}`)
}

// Decorator: the same thing, with a little more around it
export const withTimer = (fn, log = console.log) => async (...args) => {
  const start = performance.now()
  try {
    return await fn(...args)
  } finally {
    log(`${fn.name} took ${Math.round(performance.now() - start)} ms`)
  }
}
