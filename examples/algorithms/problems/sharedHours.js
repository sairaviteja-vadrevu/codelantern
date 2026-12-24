function sharedHours(a, b) {
  const both = []
  let i = 0
  let j = 0

  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      both.push(a[i])
      i++
      j++
    } else if (a[i] < b[j]) {
      i++ // b has already gone past this hour
    } else {
      j++
    }
  }
  return both
}
