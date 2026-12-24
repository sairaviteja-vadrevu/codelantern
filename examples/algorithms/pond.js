// `map` is a list of rows. '~' is water. How big is the pond at this square?
export function pondSize(map, row, column) {
  const seen = new Set([`${row},${column}`])
  const todo = [[row, column]]

  while (todo.length) {
    const [r, c] = todo.pop() // the newest first, so this goes deep
    for (const [y, x] of [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]]) {
      if (map[y]?.[x] !== '~' || seen.has(`${y},${x}`)) continue
      seen.add(`${y},${x}`)
      todo.push([y, x])
    }
  }
  return seen.size
}
