# The list is sorted. Where is the target?
def search(items, target):
    low = 0
    high = len(items) - 1

    while low <= high:
        middle = (low + high) // 2
        if items[middle] == target:
            return middle
        if items[middle] < target:
            low = middle + 1  # it must be further right
        else:
            high = middle - 1  # it must be further left
    return -1  # nothing left to look at
