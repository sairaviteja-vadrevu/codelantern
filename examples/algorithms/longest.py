# Each day costs something. How many days in a row can we afford?
def longest_trip(costs, budget):
    left = 0
    total = 0
    best = 0

    for right in range(len(costs)):
        total += costs[right]  # take one more day
        while total > budget:
            total -= costs[left]  # too dear, so drop the first day
            left += 1
        best = max(best, right - left + 1)
    return best
