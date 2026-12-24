import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app, follow_redirects=False)


def test_make_a_link_and_follow_it():
    made = client.post('/api/links', json={'url': 'https://example.com/a'})
    assert made.status_code == 201

    followed = client.get('/' + made.json()['code'])
    assert followed.status_code == 302
    assert followed.headers['Location'] == 'https://example.com/a'


def test_an_unknown_code():
    assert client.get('/nothing').status_code == 404


@pytest.mark.parametrize('url', ['', 'hello', 'javascript:alert(1)', 'ftp://a.example'])
def test_bad_addresses(url):
    assert client.post('/api/links', json={'url': url}).status_code == 422
