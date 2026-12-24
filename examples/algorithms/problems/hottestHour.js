function hottestHour(temps) {
  let low = 0
  let high = temps.length - 1

  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (temps[middle] < temps[middle + 1]) low = middle + 1 // still warming up
    else high = middle // cooling down, so the top is here or earlier
  }
  return low
}
