import secrets

import pytest

LINK = {'url': 'https://example.com/a'}


def test_make_a_link_and_follow_it(client, login):
    made = login('mira').post('/api/links', json=LINK)
    assert made.status_code == 201

    followed = client.get('/' + made.json()['code'])  # no login needed
    assert followed.status_code == 302
    assert followed.headers['Location'] == 'https://example.com/a'


def test_an_unknown_code(client):
    assert client.get('/nothing').status_code == 404


@pytest.mark.parametrize('url', ['', 'hello', 'javascript:alert(1)', 'ftp://a.example'])
def test_bad_addresses(login, url):
    assert login('mira').post('/api/links', json={'url': url}).status_code == 422


def test_a_code_that_is_taken(login, monkeypatch):
    mira = login('mira')
    codes = iter(['same', 'same', 'other'])
    monkeypatch.setattr(secrets, 'token_urlsafe', lambda n: next(codes))
    assert [mira.post('/api/links', json=LINK).json()['code'] for _ in range(2)] == ['same', 'other']
