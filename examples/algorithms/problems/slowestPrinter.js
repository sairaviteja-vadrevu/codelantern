function slowestPrinter(jobs, minutes) {
  const inTime = (speed) => {
    let needed = 0
    for (const pages of jobs) needed += Math.ceil(pages / speed)
    return needed <= minutes
  }

  let low = 1
  let high = Math.max(...jobs) // one minute per job, no need to go faster
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (inTime(middle)) high = middle // good enough, maybe slower works too
    else low = middle + 1
  }
  return low
}
