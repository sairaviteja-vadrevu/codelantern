import random
import time

from psycopg.errors import DeadlockDetected


def in_transaction(pool, work, tries=3):
    """Runs work(db). PostgreSQL ends one side of a deadlock, so try again."""
    for n in range(1, tries + 1):
        try:
            with pool.connection() as db:  # an error undoes everything
                return work(db)
        except DeadlockDetected:
            if n == tries:
                raise
            # A little chance, so that both sides do not meet again
            time.sleep(random.uniform(0, 0.05 * 2**n))


def move(db, from_id, to_id, coins):
    # Lock both rows first, always in the same order
    db.execute(
        'SELECT id FROM accounts WHERE id = ANY(%s) ORDER BY id FOR UPDATE',
        ([from_id, to_id],),
    )
    paid = db.execute(
        'UPDATE accounts SET balance = balance - %s WHERE id = %s AND balance >= %s',
        (coins, from_id, coins),
    )
    if paid.rowcount == 0:
        raise ValueError('Not enough money')
    db.execute('UPDATE accounts SET balance = balance + %s WHERE id = %s', (coins, to_id))
