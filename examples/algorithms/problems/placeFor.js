function placeFor(scores, score) {
  let low = 0
  let high = scores.length

  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (scores[middle] < score) high = middle // we go here, or higher up
    else low = middle + 1 // that player stays ahead of us
  }
  return low + 1 // places start at 1
}
