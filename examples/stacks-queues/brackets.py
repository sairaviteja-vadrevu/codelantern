pairs = {')': '(', ']': '[', '}': '{'}


# Does every bracket close, and in the right order?
def closes(text):
    waiting = []
    for c in text:
        if c in '([{':
            waiting.append(c)
        elif c in pairs and (not waiting or waiting.pop() != pairs[c]):
            return False
    return not waiting
