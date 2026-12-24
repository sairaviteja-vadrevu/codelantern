function packTrunk(weights, joys, limit) {
  const best = Array(limit + 1).fill(0) // best[5]: the most joy that weighs 5 at most

  weights.forEach((weight, i) => {
    // From heavy to light, so that nothing goes in twice
    for (let w = limit; w >= weight; w--) best[w] = Math.max(best[w], best[w - weight] + joys[i])
  })
  return best[limit]
}
