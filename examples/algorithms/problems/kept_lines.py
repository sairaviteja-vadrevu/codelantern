def kept_lines(old, now):
    # row[j]: the most lines we can keep from the old lines so far and the first j new ones
    row = [0] * (len(now) + 1)

    for line in old:
        new = [0]
        for j, other in enumerate(now):
            new.append(row[j] + 1 if line == other else max(row[j + 1], new[j]))
        row = new
    return row[-1]
