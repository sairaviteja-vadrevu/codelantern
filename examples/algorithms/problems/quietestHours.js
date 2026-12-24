function quietestHours(noise, size) {
  let sum = 0
  for (let i = 0; i < size; i++) sum += noise[i]

  let best = sum
  let start = 0
  for (let end = size; end < noise.length; end++) {
    sum += noise[end] - noise[end - size]
    if (sum < best) {
      best = sum
      start = end - size + 1
    }
  }
  return start
}
