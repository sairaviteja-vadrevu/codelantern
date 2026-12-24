def quietest_hours(noise, size):
    total = sum(noise[:size])

    best = total
    start = 0
    for end in range(size, len(noise)):
        total += noise[end] - noise[end - size]
        if total < best:
            best = total
            start = end - size + 1
    return start
