// A heap is a list. Below heap[i] hang heap[2 * i + 1] and heap[2 * i + 2].
export function push(heap, value) {
  heap.push(value) // the last free place
  let i = heap.length - 1
  while (i > 0) {
    const above = (i - 1) >> 1
    if (heap[above] <= heap[i]) break // the order is right again
    ;[heap[above], heap[i]] = [heap[i], heap[above]]
    i = above
  }
}

export function pop(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length === 0) return top
  heap[0] = last // the last one fills the hole
  let i = 0
  while (true) {
    const left = 2 * i + 1
    const right = left + 1
    let small = i
    if (left < heap.length && heap[left] < heap[small]) small = left
    if (right < heap.length && heap[right] < heap[small]) small = right
    if (small === i) return top // the order is right again
    ;[heap[i], heap[small]] = [heap[small], heap[i]]
    i = small
  }
}
