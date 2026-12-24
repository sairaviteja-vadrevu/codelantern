def place_for(scores, score):
    low = 0
    high = len(scores)

    while low < high:
        middle = (low + high) // 2
        if scores[middle] < score:
            high = middle  # we go here, or higher up
        else:
            low = middle + 1  # that player stays ahead of us
    return low + 1  # places start at 1
