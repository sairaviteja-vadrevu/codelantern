function daysToFinish(count, needs) {
  const waits = Array(count).fill(0) // how many tasks each one still waits for
  const then = Array.from({ length: count }, () => []) // who waits for this one
  for (const [task, before] of needs) {
    waits[task]++
    then[before].push(task)
  }

  let today = waits.flatMap((n, task) => (n === 0 ? [task] : []))
  let done = 0, days = 0
  while (today.length) {
    days++
    done += today.length
    const tomorrow = []
    for (const task of today) {
      for (const next of then[task]) if (--waits[next] === 0) tomorrow.push(next)
    }
    today = tomorrow
  }
  return done === count ? days : -1
}
