def all_teams(names, size):
    teams, team = [], []

    def pick_from(start):
        if len(team) == size:
            teams.append(team[:])  # a copy, because `team` goes on changing
            return
        for i in range(start, len(names)):
            team.append(names[i])
            pick_from(i + 1)  # only people further on, so no team comes twice
            team.pop()

    pick_from(0)
    return teams
