# `rows` is a list of texts. '~' is water. How big is the pond at this square?
def pond_size(rows, row, column):
    seen = {(row, column)}
    todo = [(row, column)]

    while todo:
        r, c = todo.pop()  # the newest first, so this goes deep
        for y, x in [(r - 1, c), (r, c + 1), (r + 1, c), (r, c - 1)]:
            inside = 0 <= y < len(rows) and 0 <= x < len(rows[0])
            if not inside or rows[y][x] != '~' or (y, x) in seen:
                continue
            seen.add((y, x))
            todo.append((y, x))
    return len(seen)
