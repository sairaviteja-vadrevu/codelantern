# Once a release is broken, every later one is too. Which came first?
def first_broken(releases, is_broken):
    low = 0
    high = len(releases) - 1  # we know the newest one is broken

    while low < high:
        middle = (low + high) // 2
        if is_broken(releases[middle]):
            high = middle  # this one, or an earlier one
        else:
            low = middle + 1  # a later one
    return releases[low]
