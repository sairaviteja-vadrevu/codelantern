# Seat n rivals in n rows, so that no two share a column or a diagonal.
def seat_rivals(n):
    seats = []  # seats[2] is the column of the rival in row 2

    def safe(column):
        row = len(seats)
        return all(c != column and abs(c - column) != row - r for r, c in enumerate(seats))

    def fill():
        if len(seats) == n:
            return True
        for column in range(n):
            if not safe(column):
                continue
            seats.append(column)
            if fill():
                return True
            seats.pop()  # it went wrong further on, so try the next column
        return False

    return seats if fill() else None
