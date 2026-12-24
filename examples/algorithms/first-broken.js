// Once a release is broken, every later one is too. Which came first?
export function firstBroken(releases, isBroken) {
  let low = 0
  let high = releases.length - 1 // we know the newest one is broken

  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (isBroken(releases[middle])) high = middle // this one, or an earlier one
    else low = middle + 1 // a later one
  }
  return releases[low]
}
