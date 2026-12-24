import cache
import limits
import pytest

LINK = {'url': 'https://example.com/a'}


# The clock stands still, so a new minute cannot begin in the middle of a test
@pytest.fixture(autouse=True)
def clock(monkeypatch):
    now = [1_000_000_000]
    monkeypatch.setattr(limits.time, 'time', lambda: now[0])
    return now


def test_too_many_links(login, clock):
    mira, rafe = login('mira'), login('rafe')
    codes = [mira.post('/api/links', json=LINK).status_code for _ in range(31)]
    assert codes == [201] * 30 + [429]
    assert rafe.post('/api/links', json=LINK).status_code == 201  # not their fault

    clock[0] += 60
    assert mira.post('/api/links', json=LINK).status_code == 201


def test_guessing_passwords(client, login):
    login('mira')  # this was the first try
    guess = {'name': 'mira', 'password': 'just a guess'}
    tries = [client.post('/api/login', json=guess) for _ in range(10)]
    assert [t.status_code for t in tries] == [401] * 9 + [429]
    assert int(tries[-1].headers['Retry-After']) > 0


def test_without_redis_people_still_get_in(login, monkeypatch):
    mira = login('mira')
    monkeypatch.setattr(limits, 'redis', cache.connect('redis://localhost:1'))  # nobody there
    assert mira.post('/api/links', json=LINK).status_code == 201
