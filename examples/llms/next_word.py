"""The smallest language model: it counts which word follows which."""
import random
from collections import Counter, defaultdict

TEXT = """the moon is bright . the moon is far . the soup is hot .
the lantern is bright . the lantern is old . the night is far from over ."""


def learn(text):
    after = defaultdict(Counter)
    words = text.split()
    for word, following in zip(words, words[1:]):
        after[word][following] += 1
    return after


def write(after, word, most=12):
    said = [word]
    while word in after and word != '.' and len(said) < most:
        choices = after[word]
        word = random.choices(list(choices), weights=choices.values())[0]
        said.append(word)
    return ' '.join(said)


if __name__ == '__main__':
    model = learn(TEXT)
    print(model['is'].most_common(3))
    for _ in range(3):
        print(write(model, 'the'))
