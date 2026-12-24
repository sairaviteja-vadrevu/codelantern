def best_shows(fans):
    play = 0  # the most fans so far, if we play today
    rest = 0  # the most fans so far, if we do not

    for n in fans:
        play, rest = rest + n, max(play, rest)
    return max(play, rest)
