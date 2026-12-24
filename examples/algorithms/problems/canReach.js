function canReach(doors, start, goal) {
  const seen = new Set([start])
  const todo = [start]

  while (todo.length) {
    const room = todo.pop()
    if (room === goal) return true
    for (const next of doors[room]) {
      if (seen.has(next)) continue
      seen.add(next)
      todo.push(next)
    }
  }
  return false
}
