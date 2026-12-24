def ways_up(steps, broken):
    bad = set(broken)
    before, here = 0, 1  # one way to stand on the ground

    for step in range(1, steps + 1):
        before, here = here, 0 if step in bad else before + here
    return here
