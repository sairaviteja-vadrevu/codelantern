function keptLines(old, now) {
  // row[j]: the most lines we can keep from the old lines so far and the first j new ones
  let row = Array(now.length + 1).fill(0)

  for (const line of old) {
    const next = [0]
    for (let j = 1; j <= now.length; j++) {
      next[j] = line === now[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1])
    }
    row = next
  }
  return row.at(-1)
}
