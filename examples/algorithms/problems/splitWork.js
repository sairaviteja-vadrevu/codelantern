function splitWork(jobs, people, limit) {
  const big = [...jobs].sort((a, b) => b - a) // the hardest to place come first
  const hours = Array(people).fill(0)

  function place(i) {
    if (i === big.length) return true
    const tried = new Set()
    for (let p = 0; p < people; p++) {
      // Two people with the same hours are the same to us, so try only one of them
      if (hours[p] + big[i] > limit || tried.has(hours[p])) continue
      tried.add(hours[p])
      hours[p] += big[i]
      if (place(i + 1)) return true
      hours[p] -= big[i]
    }
    return false
  }
  return place(0)
}
