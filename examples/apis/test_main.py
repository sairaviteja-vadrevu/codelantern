from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


def test_add_and_read():
    made = client.post('/v1/stories', json={'title': ' New '})
    assert made.status_code == 201
    assert client.get(made.headers['Location']).json()['title'] == 'New'


def test_a_story_needs_a_title():
    res = client.post('/v1/stories', json={'title': '   '})
    assert res.status_code == 400
    assert 'title' in res.json()['error']


def test_no_such_story():
    assert client.get('/v1/stories/999').status_code == 404
