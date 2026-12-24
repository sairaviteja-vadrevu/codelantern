from collections import deque


# Rooms have numbers. doors[3] lists the rooms you can reach from room 3.
def shortest_way(doors, start, goal):
    came_from = {start: None}
    queue = deque([start])

    while queue:
        room = queue.popleft()
        if room == goal:
            break
        for next_room in doors[room]:
            if next_room in came_from:
                continue  # we have been there already
            came_from[next_room] = room
            queue.append(next_room)

    if goal not in came_from:
        return None
    way = [goal]
    while way[-1] != start:
        way.append(came_from[way[-1]])
    return way[::-1]
