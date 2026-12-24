import heapq


def running_middle(numbers):
    low = []  # the smaller half. heapq gives the smallest first, so we store -n
    high = []  # the bigger half
    middles = []

    for n in numbers:
        # n goes into the low half, and the biggest one there moves over
        heapq.heappush(high, -heapq.heappushpop(low, -n))
        if len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))
        middles.append(-low[0])
    return middles
