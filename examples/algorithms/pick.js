// Pick some crystals that weigh exactly `goal` together. Weights are above 0.
export function pickExactly(weights, goal) {
  const picked = []

  function tryFrom(i, left) {
    if (left === 0) return true
    if (left < 0 || i === weights.length) return false // a dead end
    picked.push(weights[i])
    if (tryFrom(i + 1, left - weights[i])) return true
    picked.pop() // take it out again
    return tryFrom(i + 1, left) // and go on without it
  }
  return tryFrom(0, goal) ? picked : null
}
