function allTeams(names, size) {
  const teams = [], team = []

  function pickFrom(i) {
    if (team.length === size) return teams.push([...team])
    for (; i < names.length; i++) {
      team.push(names[i])
      pickFrom(i + 1) // only people further on, so no team comes twice
      team.pop()
    }
  }
  pickFrom(0)
  return teams
}
