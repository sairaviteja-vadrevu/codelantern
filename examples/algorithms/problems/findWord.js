function findWord(rows, word) {
  const used = new Set()

  function follow(r, c, i) {
    const here = `${r},${c}`
    if (rows[r]?.[c] !== word[i] || used.has(here)) return false
    if (i === word.length - 1) return true
    used.add(here)
    const found = follow(r - 1, c, i + 1) || follow(r + 1, c, i + 1) || follow(r, c - 1, i + 1) || follow(r, c + 1, i + 1)
    used.delete(here) // free it again for another way
    return found
  }
  return rows.some((row, r) => [...row].some((_, c) => follow(r, c, 0)))
}
