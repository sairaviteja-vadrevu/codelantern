import heapq


def merge_time(piles):
    heap = piles[:]
    heapq.heapify(heap)
    minutes = 0

    while len(heap) > 1:
        both = heapq.heappop(heap) + heapq.heappop(heap)
        minutes += both
        heapq.heappush(heap, both)
    return minutes
