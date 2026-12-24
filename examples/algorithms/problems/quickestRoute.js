// JavaScript has no heap built in, so here is a small one. The smallest comes out first.
class Heap {
  items = []
  constructor(by = (x) => x) { this.by = by }
  less(a, b) { return this.by(this.items[a]) < this.by(this.items[b]) }
  swap(a, b) { [this.items[a], this.items[b]] = [this.items[b], this.items[a]] }
  push(x) {
    let i = this.items.push(x) - 1
    for (let up; i > 0 && this.less(i, (up = (i - 1) >> 1)); i = up) this.swap(i, up)
  }
  pop() {
    this.swap(0, this.items.length - 1)
    const top = this.items.pop()
    for (let i = 0; ;) {
      let small = i
      for (const next of [2 * i + 1, 2 * i + 2]) if (next < this.items.length && this.less(next, small)) small = next
      if (small === i) return top
      this.swap(i, small)
      i = small
    }
  }
}

function quickestRoute(roads, start, goal) {
  const heap = new Heap(([minutes]) => minutes)
  heap.push([0, start])
  const done = new Set()

  while (heap.items.length) {
    const [minutes, town] = heap.pop()
    if (town === goal) return minutes
    if (done.has(town)) continue // we were here before, and faster
    done.add(town)
    for (const [next, more] of roads[town]) {
      if (!done.has(next)) heap.push([minutes + more, next])
    }
  }
  return -1
}
