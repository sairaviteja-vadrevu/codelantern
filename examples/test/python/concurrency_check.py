"""Runs the examples about many things at once."""
import asyncio
import random
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import httpx
import pytest

root = Path(__file__).parents[2]
for folder in ['concurrency', 'threads', 'race-conditions', 'deadlocks', 'async-python']:
    sys.path.append(str(root / folder))

from boxes import Box, move, move_or_give_up
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from fetch import fetch_all
from kettles import one_by_one, together
from limited import run_limited
from once_each import Cache
from primes import count
from psycopg.errors import DeadlockDetected
from retry import in_transaction
from seats import Show, rush
from sizes import sizes
from tidy import SafeBox
from workers import run_all


def timed(f):
    began = time.perf_counter()
    return f(), time.perf_counter() - began


def together_now(work, n=20):
    threads = [threading.Thread(target=work, args=(i,)) for i in range(n)]
    [t.start() for t in threads]
    [t.join(5) for t in threads]
    assert not any(t.is_alive() for t in threads), 'stuck'


def test_kettles():
    jobs = [('a', 0.1), ('b', 0.1), ('c', 0.1)]
    (slow, long), (fast, short) = timed(lambda: asyncio.run(one_by_one(jobs))), timed(lambda: asyncio.run(together(jobs)))
    assert slow == fast == ['a is ready', 'b is ready', 'c is ready']
    assert long > 0.29 and short < 0.2


def test_threads_wait_together():
    class Page(BaseHTTPRequestHandler):
        def do_GET(self):
            time.sleep(0.1)
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b'x' * int(self.path[1:]))

        def log_message(self, *_):
            pass

    class Server(ThreadingHTTPServer):
        request_queue_size = 20
    server = Server(('127.0.0.1', 0), Page)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    got, took = timed(lambda: sizes([f'http://127.0.0.1:{server.server_port}/{n}' for n in range(8)]))
    server.shutdown()
    assert got == list(range(8)) and took < 0.5


def test_primes():
    assert count(1000, 2, ThreadPoolExecutor) == count(1000, 2, ProcessPoolExecutor) == 168


def test_workers():
    done, failed = run_all(range(200), lambda n: 100 // (n % 50))
    assert len(done) == 196 and [j for j, _ in failed] and {j for j, _ in failed} == {0, 50, 100, 150}


def test_seats():
    show = Show(5)
    assert (rush(show.buy, 50), show.left) == (5, 0)
    assert rush(Show(5).buy_badly, 50) > 5


def test_cache_loads_once():
    trips = []

    def load(key):
        trips.append(key)
        time.sleep(0.05)
        return key * 2
    cache, got = Cache(load), []
    _, took = timed(lambda: together_now(lambda i: got.append(cache.get(i % 4))))
    assert sorted(trips) == [0, 1, 2, 3] and len(got) == 20 and took < 0.18


def test_boxes_never_get_stuck():
    boxes = [Box(n, 1000) for n in range(3)]

    def work(i):
        for _ in range(300):
            move(*random.sample(boxes, 2), 1)
    together_now(work, 8)
    assert sum(b.coins for b in boxes) == 3000
    move(boxes[0], boxes[0], 5)
    a, b = boxes[:2]
    with b.lock:
        assert move_or_give_up(a, b, 1, 0.02) is False
    assert not a.lock.locked() and move_or_give_up(a, b, 1) is True and not b.lock.locked()


def test_tidy():
    box = SafeBox()
    together_now(lambda i: box.add_all([1, 2, 3]))
    box.add(1)
    assert box.coins == 121


class Pool:
    def connection(self):
        return self

    def __enter__(self):
        return 'db'

    def __exit__(self, *_):
        return False


def test_retry():
    for fails, fine in [(0, True), (2, True), (3, False)]:
        tries = []

        def work(db):
            tries.append(db)
            if len(tries) <= fails:
                raise DeadlockDetected('deadlock detected')
            return 'ok'
        if fine:
            assert in_transaction(Pool(), work) == 'ok' and len(tries) == fails + 1
        else:
            with pytest.raises(DeadlockDetected):
                in_transaction(Pool(), work)
            assert len(tries) == 3


def test_fetch():
    now = highest = 0

    async def answer(request):
        nonlocal now, highest
        now += 1
        highest = max(highest, now)
        await asyncio.sleep(0.01)
        now -= 1
        n = int(request.url.path[1:])
        if n == 3:
            raise httpx.ConnectTimeout('late')
        return httpx.Response(500 if n == 4 else 200, text='oops' if n == 5 else str(n))

    async def go():
        async with httpx.AsyncClient(transport=httpx.MockTransport(answer)) as client:
            return await fetch_all(client, [f'http://x/{n}' for n in range(12)], 4)
    rows = asyncio.run(go())
    assert highest == 4
    assert [r.get('error') for r in rows[2:7]] == [None, 'ConnectTimeout', 'HTTPStatusError', 'JSONDecodeError', None]
    assert rows[11]['data'] == 11


def test_limited():
    now = highest = 0

    async def job(n):
        nonlocal now, highest
        now += 1
        highest = max(highest, now)
        await asyncio.sleep(0.005 * (n % 3))
        now -= 1
        return n
    assert asyncio.run(run_limited([lambda n=n: job(n) for n in range(20)], 3)) == list(range(20))
    assert highest == 3
    assert asyncio.run(run_limited([], 3)) == []
