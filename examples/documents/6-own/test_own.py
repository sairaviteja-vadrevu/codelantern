from fastapi.testclient import TestClient
from main import app
from test_documents import put, upload

SECRET = 'The hidden door is behind the third shelf.'


def test_strangers_get_nothing(login):
    stranger = TestClient(app)
    assert stranger.get('/api/documents').status_code == 401
    assert stranger.get('/api/search', params={'q': 'door'}).status_code == 401
    assert stranger.post('/api/ask', json={'question': 'Where is the door?'}).status_code == 401
    assert upload(stranger, 'a.md', 'A').status_code == 401


def test_the_model_never_reads_what_belongs_to_somebody_else(login, asked):
    mira, rafe = login('mira'), login('rafe')
    doc = put(mira, 'diary.md', SECRET)
    put(rafe, 'soup.md', 'Onion soup needs three onions.')

    question = {'question': 'Where is the hidden door?'}
    rafe.post('/api/ask', json=question)
    assert SECRET not in asked[-1]
    mira.post('/api/ask', json=question)
    assert SECRET in asked[-1]

    assert [f['file'] for f in rafe.get('/api/search', params={'q': 'hidden door'}).json()] == ['soup.md']
    assert [d['name'] for d in rafe.get('/api/documents').json()] == ['soup.md']
    assert rafe.delete(f'/api/documents/{doc["id"]}').status_code == 404
