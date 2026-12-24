import os

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

# A pool keeps a few connections open and lends them out
pool = ConnectionPool(
    os.environ['DATABASE_URL'], min_size=1, max_size=10,
    kwargs={'row_factory': dict_row}, open=True,
)


def transfer(from_id: int, to_id: int, amount: int):
    if not isinstance(amount, int) or amount <= 0:
        raise ValueError('Not a valid amount')

    # Everything inside `with` is one transaction.
    # An error undoes all of it, and the connection always goes back.
    with pool.connection() as db:
        # %s keeps the values apart from the SQL, so nobody can sneak code in
        paid = db.execute(
            'UPDATE accounts SET balance = balance - %s WHERE id = %s AND balance >= %s',
            (amount, from_id, amount),
        )
        if paid.rowcount == 0:
            raise ValueError('Not enough money')

        got = db.execute(
            'UPDATE accounts SET balance = balance + %s WHERE id = %s',
            (amount, to_id),
        )
        if got.rowcount == 0:
            raise ValueError('No such account')


# One page of orders. `before` is the last id the reader has seen.
def orders_page(account_id: int, before: int | None = None, size: int = 20):
    with pool.connection() as db:
        rows = db.execute(
            '''SELECT id, item FROM orders
               WHERE account_id = %(account)s
                 AND (%(before)s::bigint IS NULL OR id < %(before)s::bigint)
               ORDER BY id DESC
               LIMIT %(size)s''',
            {'account': account_id, 'before': before, 'size': size},
        ).fetchall()
    return {'orders': rows, 'next': rows[-1]['id'] if len(rows) == size else None}
