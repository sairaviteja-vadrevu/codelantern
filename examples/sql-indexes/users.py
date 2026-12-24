import os

from psycopg.errors import UniqueViolation
from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

pool = ConnectionPool(
    os.environ['DATABASE_URL'], min_size=1, max_size=10,
    kwargs={'row_factory': dict_row}, open=True,
)


def find(email: str):
    with pool.connection() as db:
        # The same lower(email) as in the index, or it cannot help
        return db.execute(
            'SELECT id, email FROM users WHERE lower(email) = lower(%s)', (email,),
        ).fetchone()


def sign_up(email: str):
    try:
        with pool.connection() as db:
            return db.execute(
                'INSERT INTO users (email) VALUES (%s) RETURNING id, email', (email,),
            ).fetchone()
    except UniqueViolation:
        raise ValueError('There is already an account with this email') from None
