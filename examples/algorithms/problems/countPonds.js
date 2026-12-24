function countPonds(rows) {
  const land = rows.map((row) => [...row])
  let ponds = 0

  for (let r = 0; r < land.length; r++) {
    for (let c = 0; c < land[r].length; c++) {
      if (land[r][c] !== '~') continue
      ponds++
      // Dry up the whole pond, so that we never count it again
      land[r][c] = '.'
      const todo = [[r, c]]
      while (todo.length) {
        const [y, x] = todo.pop()
        for (const [v, w] of [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]]) {
          if (land[v]?.[w] !== '~') continue
          land[v][w] = '.'
          todo.push([v, w])
        }
      }
    }
  }
  return ponds
}
