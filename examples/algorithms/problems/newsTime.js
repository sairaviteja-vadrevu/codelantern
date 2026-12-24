function newsTime(friends, first) {
  const heard = new Set(first)
  let telling = [...heard]
  let minutes = 0

  while (true) {
    const next = []
    for (const person of telling) {
      for (const friend of friends[person]) {
        if (heard.has(friend)) continue
        heard.add(friend)
        next.push(friend)
      }
    }
    if (!next.length) return heard.size === friends.length ? minutes : -1
    telling = next
    minutes++
  }
}
