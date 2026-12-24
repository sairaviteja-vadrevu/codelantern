def shortest_wait(buses, trains):
    best = None
    bus = 0
    train = 0

    while bus < len(buses) and train < len(trains):
        if trains[train] < buses[bus]:
            train += 1  # it left before this bus came
        else:
            wait = trains[train] - buses[bus]
            if best is None or wait < best:
                best = wait
            bus += 1
    return -1 if best is None else best
