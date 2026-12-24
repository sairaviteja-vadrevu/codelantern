def days_to_finish(count, needs):
    waits = [0] * count  # how many tasks each one still waits for
    then = [[] for _ in range(count)]  # who waits for this one
    for task, before in needs:
        waits[task] += 1
        then[before].append(task)

    today = [task for task in range(count) if waits[task] == 0]
    done = days = 0
    while today:
        days += 1
        done += len(today)
        tomorrow = []
        for task in today:
            for later in then[task]:
                waits[later] -= 1
                if waits[later] == 0:
                    tomorrow.append(later)
        today = tomorrow
    return days if done == count else -1
