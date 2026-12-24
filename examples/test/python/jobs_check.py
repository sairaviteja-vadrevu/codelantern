import threading

import pytest
from jobs import add, pool, take
from worker import work


def sql(text):
    with pool.connection() as db:
        cur = db.execute(text)
        return cur.fetchall() if cur.description else None


def later():
    sql("UPDATE jobs SET run_at = now() - interval '1 second' WHERE done_at IS NULL")


def test_jobs():
    add('email', {'n': 1})
    add('email', {'n': 2})
    add('dance', {})
    assert take()['data'] == {'n': 1}
    assert take()['data'] == {'n': 2}
    assert take()['kind'] == 'dance'
    assert take() is None  # all hidden, as if three workers had crashed
    later()

    seen, stop = [], threading.Event()

    def email(data, job_id):
        seen.append(data['n'])
        if data['n'] == 2:
            raise RuntimeError('mail is down')

    worker = threading.Thread(target=work, args=({'email': email}, stop))
    worker.start()
    for _ in range(8):
        stop.wait(0.6)
        later()
    stop.wait(0.6)
    stop.set()
    worker.join()
    assert (seen.count(1), seen.count(2)) == (1, 4)  # the first take was try 1 of 5
    rows = sql('SELECT tries, error, done_at IS NOT NULL AS done FROM jobs ORDER BY id')
    assert rows[0] == {'tries': 2, 'error': None, 'done': True}
    assert rows[1] == {'tries': 5, 'error': 'mail is down', 'done': False}
    assert rows[2]['tries'] == 5 and 'dance' in rows[2]['error']

    with pytest.raises(ZeroDivisionError), pool.connection() as db:
        add('email', {'n': 3}, db)
        1 / 0
    assert len(sql('SELECT id FROM jobs')) == 3  # the job went away with the order
    pool.close()
