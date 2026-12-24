# Find the positions of two numbers that add up to the target.
def two_numbers(numbers, target):
    seen = {}  # number: where we saw it
    for i, n in enumerate(numbers):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return None
