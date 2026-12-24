// Walk from the top left to the bottom right. You may only go right or down.
export function cheapestWay(costs) {
  const best = costs.map((row) => [...row]) // best[r][c]: the cheapest way to get there

  for (let r = 0; r < costs.length; r++) {
    for (let c = 0; c < costs[0].length; c++) {
      if (r === 0 && c === 0) continue
      const above = best[r - 1]?.[c] ?? Infinity
      const left = best[r][c - 1] ?? Infinity
      best[r][c] = costs[r][c] + Math.min(above, left)
    }
  }
  return best.at(-1).at(-1)
}
