// Which hours in a row had the most visits?
export function busiestHours(visits, size) {
  if (size < 1 || size > visits.length) return null
  let sum = 0
  for (let i = 0; i < size; i++) sum += visits[i]

  let best = sum
  let start = 0
  for (let end = size; end < visits.length; end++) {
    sum += visits[end] // one hour comes in
    sum -= visits[end - size] // one hour drops out
    if (sum > best) {
      best = sum
      start = end - size + 1
    }
  }
  return { start, best }
}
