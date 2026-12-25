def cooks_needed(alone, shared, limit):
    left = limit - alone  # the time that is left for sharing
    if left < 0 or (left == 0 and shared > 0):
        return 0
    if shared == 0:
        return 1
    return -(-shared // left)  # divide, and round up
