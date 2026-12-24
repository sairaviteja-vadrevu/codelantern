import heapq


def quickest_route(roads, start, goal):
    heap = [(0, start)]
    done = set()

    while heap:
        minutes, town = heapq.heappop(heap)
        if town == goal:
            return minutes
        if town in done:
            continue  # we were here before, and faster
        done.add(town)
        for next_town, more in roads[town]:
            if next_town not in done:
                heapq.heappush(heap, (minutes + more, next_town))
    return -1
