# Which hours in a row had the most visits?
def busiest_hours(visits, size):
    if size < 1 or size > len(visits):
        return None
    total = sum(visits[:size])

    best = total
    start = 0
    for end in range(size, len(visits)):
        total += visits[end]  # one hour comes in
        total -= visits[end - size]  # one hour drops out
        if total > best:
            best = total
            start = end - size + 1
    return start, best
