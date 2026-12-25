def is_stuck(waits):
    seen = [0] * len(waits)  # 0: not looked at. Else: on which walk
    for start in range(len(waits)):
        i = start
        while i != -1 and not seen[i]:
            seen[i] = start + 1
            i = waits[i]
        if i != -1 and seen[i] == start + 1:
            return True  # back at a place from this same walk
    return False
