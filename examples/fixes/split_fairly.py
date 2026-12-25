def split_fairly(items, kitchens):
    size, extra = divmod(len(items), kitchens)
    piles, start = [], 0
    for k in range(kitchens):
        stop = start + size + (k < extra)  # the first piles get one more
        piles.append(items[start:stop])
        start = stop
    return piles
