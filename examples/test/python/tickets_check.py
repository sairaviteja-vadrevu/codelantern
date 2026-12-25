import psycopg
import pytest
from tickets import buy, pool


def test_tickets():
    assert buy(1, 'mira') is True
    with pytest.raises(psycopg.errors.UniqueViolation):
        buy(1, 'mira')
    with pool.connection() as db:
        assert db.execute('SELECT seats_left FROM shows').fetchone()[0] == 4
    assert [buy(1, f'p{n}') for n in range(6)] == [True] * 4 + [False] * 2
    pool.close()
