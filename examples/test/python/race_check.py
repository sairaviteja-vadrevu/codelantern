"""Six workers at the same moment, on a real PostgreSQL (a stand-in allows only one connection)."""
import threading
from collections import Counter

from jobs import add, pool, take
from worker import work


def test_six_workers_never_share_a_job():
    with pool.connection() as db:
        db.execute('TRUNCATE jobs')
    for n in range(300):
        add('email', {'n': n})
    did, who, stop = Counter(), set(), threading.Event()

    def email(data, job_id):
        did[data['n']] += 1
        who.add(threading.get_ident())
        if len(did) == 300:
            stop.set()
    workers = [threading.Thread(target=work, args=({'email': email}, stop)) for _ in range(6)]
    [w.start() for w in workers]
    [w.join(20) for w in workers]
    assert len(did) == 300 and set(did.values()) == {1}
    assert len(who) > 1
    assert take() is None
