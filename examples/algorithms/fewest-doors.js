// Rooms have numbers. doors[3] lists the rooms you can reach from room 3.
export function shortestWay(doors, start, goal) {
  const cameFrom = new Map([[start, null]])
  const queue = [start]

  for (const room of queue) { // the queue grows while we walk along it
    if (room === goal) break
    for (const next of doors[room]) {
      if (cameFrom.has(next)) continue // we have been there already
      cameFrom.set(next, room)
      queue.push(next)
    }
  }
  if (!cameFrom.has(goal)) return null
  const way = [goal]
  while (way[0] !== start) way.unshift(cameFrom.get(way[0]))
  return way
}
