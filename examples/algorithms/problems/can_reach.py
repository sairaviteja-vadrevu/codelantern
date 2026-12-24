def can_reach(doors, start, goal):
    seen = {start}
    todo = [start]

    while todo:
        room = todo.pop()
        if room == goal:
            return True
        for next_room in doors[room]:
            if next_room not in seen:
                seen.add(next_room)
                todo.append(next_room)
    return False
