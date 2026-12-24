def count_ponds(rows):
    water = {(r, c) for r, row in enumerate(rows) for c, square in enumerate(row) if square == '~'}
    ponds = 0

    while water:
        ponds += 1
        todo = [water.pop()]  # any square that is left starts a new pond
        while todo:
            r, c = todo.pop()
            for square in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]:
                if square in water:
                    water.remove(square)  # so that we never count it again
                    todo.append(square)
    return ponds
