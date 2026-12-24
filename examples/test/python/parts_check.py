"""Checks the Python files that are not servers. Run from the examples folder."""
import importlib.util
import random
import sys
import threading
import time
from collections import Counter
from pathlib import Path

import pytest

root = Path(__file__).parents[2]


def load(path):
    spec = importlib.util.spec_from_file_location(path.replace('/', '_').replace('.py', ''), root / path)
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module  # dataclasses look themselves up here
    spec.loader.exec_module(module)
    return module


def test_hash_maps():
    ours, real = load('hash-maps/hash_map.py').HashMap(), {}
    for _ in range(5000):
        k = str(random.randrange(900))
        ours.set(k, _), real.__setitem__(k, _)
    assert ours.size == len(real)
    assert all(ours.get(k) == v for k, v in real.items())
    assert ours.get('nobody') is None
    j = load('hash-maps/join.py')
    customers = [{'id': i, 'name': f'c{i}'} for i in range(50)]
    orders = [{'n': n, 'customer_id': random.randrange(60)} for n in range(200)]
    assert j.join(orders, customers) == j.join_slow(orders, customers)
    assert j.count_by('moon', lambda c: c) == Counter('moon')
    two = load('hash-maps/two_numbers.py').two_numbers
    assert two([3, 9, 5], 8) == [0, 2]
    assert two([4, 9], 8) is None
    assert two([4, 4], 8) == [0, 1]


def test_trees(tmp_path):
    t, check = load('trees/tree.py'), load('trees/is_search_tree.py').is_search_tree
    values = random.sample(range(9999), 1000)
    top = None
    for v in values + values[:5]:
        top = t.add(top, v)
    assert list(t.in_order(top)) == sorted(values)
    assert t.has(top, values[7]) and not t.has(top, 10_000) and not t.has(None, 1)
    assert check(top) and check(None)
    assert not check(t.Node(8, t.Node(4, None, t.Node(12))))
    (tmp_path / 'in').mkdir()
    (tmp_path / 'a').write_text('123')
    (tmp_path / 'in' / 'b').write_text('4567')
    size = load('trees/size.py').size
    assert size(tmp_path) == 7
    (tmp_path / 'in' / 'loop').symlink_to(tmp_path)
    assert 7 < size(tmp_path) < 1000


def test_stacks_and_queues(caplog):
    closes = load('stacks-queues/brackets.py').closes
    assert [closes(x) for x in ('([]{})', '([)]', '((', ')', 'a')] == [True, False, False, False, True]
    seen = []

    def work(n):
        if n == 2:
            raise ValueError('no')
        seen.append(n)
    jobs = load('stacks-queues/jobs.py').Jobs(work)
    for n in (1, 2, 3):
        jobs.add(n)
    jobs.waiting.join()
    assert seen == [1, 3]
    assert 'Job failed: 2' in caplog.text


def test_small_tools():
    lru = load('cache/lru.py').LRUCache(2)
    lru.set('a', 1), lru.set('b', 2), lru.get('a'), lru.set('c', 3)
    assert [lru.get(k) for k in 'abc'] == [1, None, 3]
    b = load('design/base62.py')
    assert b.encode(125) == '21' and b.encode(0) == '0'
    assert all(b.decode(b.encode(n)) == n for n in (1, 61, 62, 3843, 2 ** 45))
    clock = [0]
    limiter = load('scale/bucket.py').RateLimiter(3, 1, now=lambda: clock[0])
    assert [limiter.allow('a') for _ in range(4)] == [True, True, True, False]
    assert limiter.allow('b')
    clock[0] = 1
    assert [limiter.allow('a'), limiter.allow('a')] == [True, False]
    clock[0] = 100
    assert [limiter.allow('a') for _ in range(4)] == [True, True, True, False]
    window = load('rate-limiting/window.py').SlidingLimit(2, 1)
    assert [window.allow('a', t) for t in (0, .5, .9, 1.001, 1.4, 1.5)] == [True, True, False, True, False, True]
    assert window.allow('b', .9)


def test_once():
    calls, ready = [], threading.Event()

    def work(fail=False):
        calls.append(1)
        ready.wait(1)
        if fail:
            raise ValueError('no')
        return len(calls)
    run, got = load('message-queues/once.py').once(work), []
    threads = [threading.Thread(target=lambda: got.append(run('a'))) for _ in range(5)]
    [t.start() for t in threads]
    time.sleep(.05), ready.set()
    [t.join() for t in threads]
    assert got == [1] * 5
    with pytest.raises(ValueError):
        run('b', True)
    assert run('b') == 3


def test_breaker():
    clock, asked, sick = [0], [], [True]

    def call():
        asked.append(1)
        if sick[0]:
            raise ValueError('sick')
        return 'ok'
    ask = load('microservices/breaker.py').Breaker(call, failures=3, rest=10, now=lambda: clock[0])
    for _ in range(5):
        with pytest.raises((ValueError, ConnectionError)):
            ask()
    assert len(asked) == 3
    clock[0] = 10
    with pytest.raises(ValueError):
        ask()
    with pytest.raises(ConnectionError, match='Resting'):
        ask()
    clock[0], sick[0] = 20, False
    assert [ask(), ask()] == ['ok', 'ok']


def test_solid(capsys):
    c, p, mails = load('solid/checkout.py'), load('solid/patterns.py'), []
    order = {'email': 'mira@town.example', 'items': [{'price': 30}, {'price': 12}]}
    bank = type('Bank', (), {'charge': lambda self, total: f'c{total}'})()
    send = lambda *m: mails.append(m)
    assert c.Checkout(c.Card(bank), send).buy(order) == 'c42'
    shop = c.Checkout(c.Voucher(50), send)
    assert shop.buy(order) == 'voucher-42'
    with pytest.raises(ValueError, match='not enough'):
        shop.buy(order)
    assert len(mails) == 2 and 'c42' in mails[0][1]
    items = [{'name': 'b', 'price': 1}, {'name': 'a', 'price': 2}]
    assert [p.show(items, 'cheapest')[0]['name'], p.show(items, 'name')[0]['name']] == ['b', 'a']
    sent = []
    p.MailAdapter(type('T', (), {'dispatch_message': lambda self, m: sent.append(m)})()).send('x', 'hi')
    assert sent == [{'to': 'x', 'body': 'hi'}]
    p.make_storage('memory')['k'] = 1
    with pytest.raises(ValueError):
        p.make_storage('?')

    @p.with_timer
    def nap():
        return 7
    assert nap() == 7 and capsys.readouterr().out.startswith('nap took ')
    bell, heard = load('solid/emitter.py').Emitter(), []
    stop = bell.on('knock', lambda n: (heard.append(n), stop()))
    bell.on('knock', lambda n: heard.append(-n))
    bell.emit('knock', 1), bell.emit('knock', 2), bell.emit('nothing')
    assert heard == [1, -1, -2]


def test_function():
    handler = load('vps/function.py').handler
    ok = handler({'rawPath': '/api/hello', 'queryStringParameters': {'name': 'Asha'}}, None)
    assert (ok['statusCode'], ok['body']) == (200, '{"message": "Hello Asha"}')
    assert 'stranger' in handler({'rawPath': '/api/hello'}, None)['body']
    assert handler({'rawPath': '/no'}, None)['statusCode'] == 404
