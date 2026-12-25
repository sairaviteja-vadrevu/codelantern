from math import hypot


def closeness(a, b):
    long = hypot(*a) * hypot(*b)
    return round(100 * sum(x * y for x, y in zip(a, b)) / long) if long else 0
