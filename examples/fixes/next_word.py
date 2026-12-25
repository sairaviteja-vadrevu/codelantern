from collections import Counter


def next_word(text, word):
    words = text.split()
    after = Counter(b for a, b in zip(words, words[1:]) if a == word)
    return min(after, key=lambda w: (-after[w], w), default='')
