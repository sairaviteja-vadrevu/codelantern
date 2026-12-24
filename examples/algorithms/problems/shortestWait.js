function shortestWait(buses, trains) {
  let best = Infinity
  let bus = 0
  let train = 0

  while (bus < buses.length && train < trains.length) {
    if (trains[train] < buses[bus]) {
      train++ // it left before this bus came
    } else {
      best = Math.min(best, trains[train] - buses[bus])
      bus++
    }
  }
  return best === Infinity ? -1 : best
}
