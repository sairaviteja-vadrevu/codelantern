from math import ceil


def slowest_printer(jobs, minutes):
    def in_time(speed):
        return sum(ceil(pages / speed) for pages in jobs) <= minutes

    low = 1
    high = max(jobs)  # one minute per job, no need to go faster
    while low < high:
        middle = (low + high) // 2
        if in_time(middle):
            high = middle  # good enough, maybe slower works too
        else:
            low = middle + 1
    return low
