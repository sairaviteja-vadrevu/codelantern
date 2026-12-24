function countSeatings(n) {
  const columns = new Set(), down = new Set(), up = new Set()

  function fill(row) {
    if (row === n) return 1
    let ways = 0
    for (let c = 0; c < n; c++) {
      if (columns.has(c) || down.has(row - c) || up.has(row + c)) continue
      columns.add(c); down.add(row - c); up.add(row + c)
      ways += fill(row + 1)
      columns.delete(c); down.delete(row - c); up.delete(row + c)
    }
    return ways
  }
  return fill(0)
}
