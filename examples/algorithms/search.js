// The list is sorted. Where is the target?
export function search(list, target) {
  let low = 0
  let high = list.length - 1

  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (list[middle] === target) return middle
    if (list[middle] < target) low = middle + 1 // it must be further right
    else high = middle - 1 // it must be further left
  }
  return -1 // nothing left to look at
}
