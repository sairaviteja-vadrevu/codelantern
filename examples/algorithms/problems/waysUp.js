function waysUp(steps, broken) {
  const bad = new Set(broken)
  const ways = [1] // one way to stand on the ground

  for (let step = 1; step <= steps; step++) {
    ways[step] = bad.has(step) ? 0 : ways[step - 1] + (ways[step - 2] ?? 0)
  }
  return ways[steps]
}
