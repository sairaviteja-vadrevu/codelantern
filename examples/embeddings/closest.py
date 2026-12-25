"""Finds the text that means nearly the same, even with other words."""
from math import hypot

from embed import embed

HELP = [
    'How to change your password',
    'Where is my parcel?',
    'Paying with a gift card',
    'Closing your account',
]


def closeness(a, b):
    """1 is the same direction, 0 has nothing to do with it."""
    return sum(x * y for x, y in zip(a, b)) / (hypot(*a) * hypot(*b))


def closest(question, texts):
    mine, *others = embed([question, *texts])
    scores = [closeness(mine, other) for other in others]
    return sorted(zip(scores, texts), reverse=True)


if __name__ == '__main__':
    for score, text in closest('I cannot log in any more', HELP):
        print(f'{score:.2f}  {text}')
