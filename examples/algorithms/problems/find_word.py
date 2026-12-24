def find_word(rows, word):
    used = set()

    def follow(r, c, i):
        if not (0 <= r < len(rows) and 0 <= c < len(rows[0])):
            return False
        if rows[r][c] != word[i] or (r, c) in used:
            return False
        if i == len(word) - 1:
            return True
        used.add((r, c))
        found = any(follow(y, x, i + 1) for y, x in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)])
        used.remove((r, c))  # free it again for another way
        return found

    return any(follow(r, c, 0) for r in range(len(rows)) for c in range(len(rows[0])))
