function wayOut(maze) {
  const free = maze.map((row) => [...row].map((square) => square !== '#'))
  const bottom = maze.length - 1, right = maze[0].length - 1
  let near = [[0, 0]]
  free[0][0] = false

  for (let steps = 0; near.length; steps++) {
    const next = [] // everything that is one step further
    for (const [r, c] of near) {
      if (r === bottom && c === right) return steps
      for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        if (!free[y]?.[x]) continue
        free[y][x] = false // seen
        next.push([y, x])
      }
    }
    near = next
  }
  return -1
}
