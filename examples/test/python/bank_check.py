import pytest
from bank import orders_page, pool, transfer


def balances():
    with pool.connection() as db:
        return [r['balance'] for r in db.execute('SELECT balance FROM accounts ORDER BY id')]


def test_bank():
    transfer(1, 2, 50)
    assert balances() == [50, 50, 5]
    for args, why in [((1, 2, 500), 'Not enough'), ((1, 99, 10), 'No such account'), ((1, 2, -5), 'valid amount'), ((1, 2, 1.5), 'valid amount')]:
        with pytest.raises(ValueError, match=why):
            transfer(*args)
    assert balances() == [50, 50, 5]
    sizes, before = [], None
    while True:
        page = orders_page(1, before)
        sizes.append(len(page['orders']))
        before = page['next']
        if not before:
            break
    assert sizes == [20, 20, 5]
    pool.close()
