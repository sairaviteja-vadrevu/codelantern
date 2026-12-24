import { pop, push } from './heap.js'

// Keep the best few of a very long list, without sorting all of it.
export function bestFew(scores, count) {
  const best = [] // a heap, so the weakest of them is always best[0]

  for (const score of scores) {
    if (best.length < count) push(best, score)
    else if (score > best[0]) {
      pop(best) // the weakest has to go
      push(best, score)
    }
  }
  return best.sort((a, b) => b - a)
}
