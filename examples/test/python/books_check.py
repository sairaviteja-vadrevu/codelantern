"""Search by meaning in PostgreSQL. The numbers come from a stand-in."""
import embed

WORDS = [('clock', 'hour'), ('soup',)]


def fake(texts):
    return [[0.1 + sum(w in t for w in g) for g in WORDS] + [0.0] * 382 for t in texts]


embed.embed = fake
from books import add, pool, search


def test_books():
    add(['Mending a clock', 'Soup for guests'])
    add(['Who built the great clock'], secret=True)
    assert [t for t, _ in search('which hour is it', most=1)] == ['Mending a clock']
    assert len(search('hour')) == 2 and len(search('hour', staff=True)) == 3
    assert search('hour')[0][1] > 0.99 > search('hour')[1][1]
    pool.close()
