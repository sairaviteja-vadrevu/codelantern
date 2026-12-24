function canRead(text, words) {
  const known = new Set(words)
  const longest = Math.max(0, ...words.map((w) => w.length))
  const ok = [true] // ok[5]: the first 5 letters can be read

  for (let end = 1; end <= text.length; end++) {
    ok[end] = false
    for (let start = Math.max(0, end - longest); start < end; start++) {
      if (ok[start] && known.has(text.slice(start, end))) { ok[end] = true; break }
    }
  }
  return ok[text.length]
}
