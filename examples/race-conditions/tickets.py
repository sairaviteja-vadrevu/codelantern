import os

from psycopg_pool import ConnectionPool

pool = ConnectionPool(os.environ['DATABASE_URL'], min_size=1, max_size=10, open=True)


def buy(show_id: int, buyer: str) -> bool:
    with pool.connection() as db:  # one transaction
        # Check and change in one step. The database locks the row,
        # so two buyers can never both take the last seat.
        seat = db.execute(
            '''UPDATE shows SET seats_left = seats_left - 1
               WHERE id = %s AND seats_left > 0''',
            (show_id,),
        )
        if seat.rowcount == 0:
            return False  # sold out
        # The same buyer twice? This fails, and the seat goes back.
        db.execute('INSERT INTO tickets VALUES (%s, %s)', (show_id, buyer))
    return True
