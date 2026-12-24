def pack_trunk(weights, joys, limit):
    best = [0] * (limit + 1)  # best[5]: the most joy that weighs 5 at most

    for weight, joy in zip(weights, joys):
        # From heavy to light, so that nothing goes in twice
        for w in range(limit, weight - 1, -1):
            best[w] = max(best[w], best[w - weight] + joy)
    return best[limit]
