# Walk from the top left to the bottom right. You may only go right or down.
def cheapest_way(costs):
    best = [row[:] for row in costs]  # best[r][c]: the cheapest way to get there

    for r in range(len(costs)):
        for c in range(len(costs[0])):
            if r == 0 and c == 0:
                continue
            above = best[r - 1][c] if r > 0 else float('inf')
            left = best[r][c - 1] if c > 0 else float('inf')
            best[r][c] = costs[r][c] + min(above, left)
    return best[-1][-1]
