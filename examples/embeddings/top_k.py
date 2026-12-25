"""The k best of a long list, without sorting all of it."""
import heapq


def top_k(question, vectors, k):
    # All vectors have length 1, so the product alone is the closeness
    scores = (sum(x * y for x, y in zip(question, v)) for v in vectors)
    best = heapq.nlargest(k, ((score, -i) for i, score in enumerate(scores)))
    return [(-i, score) for score, i in best]
