// Each day costs something. How many days in a row can we afford?
export function longestTrip(costs, budget) {
  let left = 0
  let sum = 0
  let best = 0

  for (let right = 0; right < costs.length; right++) {
    sum += costs[right] // take one more day
    while (sum > budget) {
      sum -= costs[left] // too dear, so drop the first day
      left++
    }
    best = Math.max(best, right - left + 1)
  }
  return best
}
