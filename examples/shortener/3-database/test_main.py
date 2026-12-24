import secrets

import pytest


def test_make_a_link_and_follow_it(client):
    made = client.post('/api/links', json={'url': 'https://example.com/a'})
    assert made.status_code == 201

    followed = client.get('/' + made.json()['code'])
    assert followed.status_code == 302
    assert followed.headers['Location'] == 'https://example.com/a'


def test_an_unknown_code(client):
    assert client.get('/nothing').status_code == 404


@pytest.mark.parametrize('url', ['', 'hello', 'javascript:alert(1)', 'ftp://a.example'])
def test_bad_addresses(client, url):
    assert client.post('/api/links', json={'url': url}).status_code == 422


def test_a_code_that_is_taken(client, monkeypatch):
    codes = iter(['same', 'same', 'other'])
    monkeypatch.setattr(secrets, 'token_urlsafe', lambda n: next(codes))
    made = [client.post('/api/links', json={'url': 'https://example.com'}) for _ in range(2)]
    assert [m.json()['code'] for m in made] == ['same', 'other']
