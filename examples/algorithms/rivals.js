// Seat n rivals in n rows, so that no two share a column or a diagonal.
export function seatRivals(n) {
  const seats = [] // seats[2] is the column of the rival in row 2
  const safe = (column) =>
    seats.every((c, r) => c !== column && Math.abs(c - column) !== seats.length - r)

  function fill() {
    if (seats.length === n) return true
    for (let column = 0; column < n; column++) {
      if (!safe(column)) continue
      seats.push(column)
      if (fill()) return true
      seats.pop() // it went wrong further on, so try the next column
    }
    return false
  }
  return fill() ? seats : null
}
