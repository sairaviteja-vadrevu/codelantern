def first_alarm(times, limit, seconds):
    left = 0

    for right, now in enumerate(times):
        while now - times[left] >= seconds:
            left += 1  # too long ago to count
        if right - left + 1 > limit:
            return now
    return -1
