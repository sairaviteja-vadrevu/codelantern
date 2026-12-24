def count_seatings(n):
    columns, down, up = set(), set(), set()

    def fill(row):
        if row == n:
            return 1
        ways = 0
        for c in range(n):
            if c in columns or row - c in down or row + c in up:
                continue
            columns.add(c), down.add(row - c), up.add(row + c)
            ways += fill(row + 1)
            columns.remove(c), down.remove(row - c), up.remove(row + c)
        return ways

    return fill(0)
