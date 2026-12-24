// Find the positions of two numbers that add up to the target.
export function twoNumbers(list, target) {
  const seen = new Map() // number -> where we saw it
  for (const [i, n] of list.entries()) {
    if (seen.has(target - n)) return [seen.get(target - n), i]
    seen.set(n, i)
  }
  return null
}
