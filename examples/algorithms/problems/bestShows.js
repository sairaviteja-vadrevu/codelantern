function bestShows(fans) {
  let play = 0 // the most fans so far, if we play today
  let rest = 0 // the most fans so far, if we do not

  for (const n of fans) [play, rest] = [rest + n, Math.max(play, rest)]
  return Math.max(play, rest)
}
