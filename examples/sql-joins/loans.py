import os

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

pool = ConnectionPool(
    os.environ['DATABASE_URL'], min_size=1, max_size=10,
    kwargs={'row_factory': dict_row}, open=True,
)


# Who has which book? One question, one answer.
def books_out():
    with pool.connection() as db:
        return db.execute(
            '''SELECT p.name, b.title, l.taken
               FROM loans l
               JOIN pupils p ON p.id = l.pupil_id
               JOIN books  b ON b.id = l.book_id
               WHERE l.back IS NULL
               ORDER BY l.taken''',
        ).fetchall()


# Every pupil of one tower, also those with no book
def tower(name: str):
    with pool.connection() as db:
        return db.execute(
            '''SELECT p.name, b.title
               FROM pupils p
               LEFT JOIN loans l ON l.pupil_id = p.id AND l.back IS NULL
               LEFT JOIN books b ON b.id = l.book_id
               WHERE p.tower = %s
               ORDER BY p.name''',
            (name,),
        ).fetchall()
