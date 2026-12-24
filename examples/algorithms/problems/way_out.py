from collections import deque


def way_out(maze):
    height, width = len(maze), len(maze[0])
    seen = {(0, 0)}
    queue = deque([(0, 0, 0)])  # row, column, steps so far

    while queue:
        r, c, steps = queue.popleft()
        if r == height - 1 and c == width - 1:
            return steps
        for y, x in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]:
            if 0 <= y < height and 0 <= x < width and maze[y][x] != '#' and (y, x) not in seen:
                seen.add((y, x))
                queue.append((y, x, steps + 1))
    return -1
