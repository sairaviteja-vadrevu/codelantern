import pytest
from bank import pool
from retry import in_transaction, move


def test_move():
    in_transaction(pool, lambda db: move(db, 1, 2, 50))
    with pytest.raises(ValueError):
        in_transaction(pool, lambda db: move(db, 1, 2, 5000))
    with pool.connection() as db:
        assert [r['balance'] for r in db.execute('SELECT balance FROM accounts ORDER BY id')] == [50, 50]
    pool.close()
