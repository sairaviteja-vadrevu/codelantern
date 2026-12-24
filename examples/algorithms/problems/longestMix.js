function longestMix(artists, kinds) {
  const songs = new Map() // how many songs by each artist are in the window
  let left = 0
  let best = 0

  for (let right = 0; right < artists.length; right++) {
    songs.set(artists[right], (songs.get(artists[right]) ?? 0) + 1)

    while (songs.size > kinds) {
      const first = artists[left]
      songs.set(first, songs.get(first) - 1)
      if (songs.get(first) === 0) songs.delete(first)
      left++
    }
    best = Math.max(best, right - left + 1)
  }
  return best
}
