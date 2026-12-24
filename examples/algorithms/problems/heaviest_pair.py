def heaviest_pair(weights, limit):
    left = 0
    right = len(weights) - 1
    best = 0

    while left < right:
        total = weights[left] + weights[right]
        if total <= limit:
            best = max(best, total)
            left += 1  # it fits, so try somebody heavier
        else:
            right -= 1  # too heavy with anyone who is left
    return best
