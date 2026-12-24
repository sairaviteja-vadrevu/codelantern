def shared_hours(a, b):
    both = []
    i = 0
    j = 0

    while i < len(a) and j < len(b):
        if a[i] == b[j]:
            both.append(a[i])
            i += 1
            j += 1
        elif a[i] < b[j]:
            i += 1  # b has already gone past this hour
        else:
            j += 1
    return both
