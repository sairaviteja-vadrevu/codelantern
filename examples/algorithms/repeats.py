# The list is sorted, so repeats sit next to each other.
def remove_repeats(items):
    keep = 0  # everything before this spot is finished

    for read in range(len(items)):
        if keep == 0 or items[read] != items[keep - 1]:
            items[keep] = items[read]
            keep += 1
    del items[keep:]  # cut off what is left over
    return items
