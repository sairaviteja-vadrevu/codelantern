"""How a tokenizer learns its pieces: glue the most common pair, again and again."""
from collections import Counter


def glue(pieces, pair):
    out, i = [], 0
    while i < len(pieces):
        if tuple(pieces[i:i + 2]) == pair:
            out.append(pieces[i] + pieces[i + 1])
            i += 2
        else:
            out.append(pieces[i])
            i += 1
    return out


def learn(text, rounds):
    pieces, pairs = list(text), []
    for _ in range(rounds):
        counts = Counter(zip(pieces, pieces[1:]))
        if not counts or max(counts.values()) < 2:
            break
        pair = max(counts, key=counts.get)
        pieces = glue(pieces, pair)
        pairs.append(pair)
    return pairs


def cut(text, pairs):
    pieces = list(text)
    for pair in pairs:
        pieces = glue(pieces, pair)
    return pieces


if __name__ == '__main__':
    pairs = learn('low lower lowest slow slower slowest', 8)
    print(pairs)
    print(cut('slowest', pairs), cut('lantern', pairs))
