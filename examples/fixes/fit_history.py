def fit_history(sizes, limit):
    left, start = limit, len(sizes)
    while start > 0 and sizes[start - 1] <= left:
        start -= 1
        left -= sizes[start]
    return sizes[start:]
