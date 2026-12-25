def add_counts(parts):
    total = {}
    for part in parts:
        for name, n in part.items():
            total[name] = total.get(name, 0) + n
    # Most first. With the same number, by name.
    return sorted(([name, n] for name, n in total.items()), key=lambda x: (-x[1], x[0]))
