import heapq


# Keep the best few of a very long list, without sorting all of it.
def best_few(scores, count):
    best = []  # a heap, so the weakest of them is always best[0]

    for score in scores:
        if len(best) < count:
            heapq.heappush(best, score)
        elif score > best[0]:
            heapq.heapreplace(best, score)  # the weakest has to go
    return sorted(best, reverse=True)
