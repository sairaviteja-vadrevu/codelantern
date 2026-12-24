# Pick some crystals that weigh exactly `goal` together. Weights are above 0.
def pick_exactly(weights, goal):
    picked = []

    def try_from(i, left):
        if left == 0:
            return True
        if left < 0 or i == len(weights):
            return False  # a dead end
        picked.append(weights[i])
        if try_from(i + 1, left - weights[i]):
            return True
        picked.pop()  # take it out again
        return try_from(i + 1, left)  # and go on without it

    return picked if try_from(0, goal) else None
