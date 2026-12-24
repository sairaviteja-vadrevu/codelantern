import time

import cache
import main

LINK = {'url': 'https://example.com/a'}


def test_the_second_visit_does_not_ask_the_database(client, login, monkeypatch):
    code = login('mira').post('/api/links', json=LINK).json()['code']
    asked = []
    find = main.find_url
    monkeypatch.setattr(main, 'find_url', lambda c: asked.append(c) or find(c))

    for _ in range(3):
        assert client.get('/' + code).status_code == 302
    assert asked == [code]


def test_a_removed_link_is_gone_at_once(client, login):
    mira = login('mira')
    code = mira.post('/api/links', json=LINK).json()['code']
    client.get('/' + code)  # now there is a copy
    mira.delete(f'/api/links/{code}')
    assert client.get('/' + code).status_code == 404


def test_links_work_without_redis(client, login, monkeypatch):
    code = login('mira').post('/api/links', json=LINK).json()['code']
    monkeypatch.setattr(cache, 'redis', cache.connect('redis://localhost:1'))  # nobody there
    start = time.monotonic()
    assert client.get('/' + code).status_code == 302
    assert time.monotonic() - start < 1  # and nobody waits long
