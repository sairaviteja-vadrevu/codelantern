import heapq


def fair_soup(bowls, ladles):
    heap = bowls[:]
    heapq.heapify(heap)
    for _ in range(ladles):
        heapq.heapreplace(heap, heap[0] + 1)
    return heap[0]
