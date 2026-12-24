import heapq


def closing_time(minutes, desks):
    free = [0] * desks  # when each desk is free again
    last = 0

    for wait in minutes:
        done = free[0] + wait
        heapq.heapreplace(free, done)
        last = max(last, done)
    return last
