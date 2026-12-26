def come_back(started, answers):
    waiting = dict(started)
    result = []
    for browser, state in answers:
        good = browser in waiting and waiting[browser] == state
        if good:
            del waiting[browser]
        result.append('in' if good else 'no')
    return result
