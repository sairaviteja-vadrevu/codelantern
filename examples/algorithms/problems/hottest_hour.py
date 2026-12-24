def hottest_hour(temps):
    low = 0
    high = len(temps) - 1

    while low < high:
        middle = (low + high) // 2
        if temps[middle] < temps[middle + 1]:
            low = middle + 1  # still warming up
        else:
            high = middle  # cooling down, so the top is here or earlier
    return low
