"""Search by meaning, in the PostgreSQL that you already have."""
import os

from embed import embed
from psycopg_pool import ConnectionPool

pool = ConnectionPool(os.environ['DATABASE_URL'], open=True)


def add(titles, secret=False):
    rows = [(t, secret, str(v)) for t, v in zip(titles, embed(titles))]
    with pool.connection() as db:
        db.cursor().executemany(
            'INSERT INTO books (title, secret, meaning) VALUES (%s, %s, %s)', rows)


def search(question, staff=False, most=5):
    meaning = str(embed([question])[0])
    with pool.connection() as db:
        # A rule in WHERE could leave too few hits. This looks further
        db.execute("SET LOCAL hnsw.iterative_scan = 'strict_order'")
        return db.execute(
            '''SELECT title, 1 - (meaning <=> %s::vector) AS closeness
               FROM books
               WHERE %s OR NOT secret
               ORDER BY meaning <=> %s::vector
               LIMIT %s''',
            (meaning, staff, meaning, most),
        ).fetchall()


if __name__ == '__main__':
    add(['Clocks and how to mend them', 'Soup for a hundred guests'])
    add(['The builder of the great clock'], secret=True)
    for title, closeness in search('something that tells the hour'):
        print(f'{closeness:.2f}  {title}')
    pool.close()
