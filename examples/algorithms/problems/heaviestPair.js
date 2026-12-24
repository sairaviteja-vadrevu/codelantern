function heaviestPair(weights, limit) {
  let left = 0
  let right = weights.length - 1
  let best = 0

  while (left < right) {
    const sum = weights[left] + weights[right]
    if (sum <= limit) {
      best = Math.max(best, sum)
      left++ // it fits, so try somebody heavier
    } else {
      right-- // too heavy with anyone who is left
    }
  }
  return best
}
