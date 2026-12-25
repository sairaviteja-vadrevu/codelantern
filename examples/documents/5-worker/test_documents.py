import model
import worker
from chunks import cut


def upload(client, name, text):
    data = text if isinstance(text, bytes) else text.encode()
    return client.post('/api/documents', files={'file': (name, data)})


# Uploads, and lets the worker do its part right away
def put(client, name, text):
    doc = upload(client, name, text).json()
    while worker.work():
        pass
    return doc


def test_nothing_is_lost_when_a_text_is_cut():
    text = '\n\n'.join(f'{n} ' + 'word ' * (n * 9 % 300) for n in range(40))
    parts = list(cut(text))
    assert max(map(len, parts)) <= 800
    assert ' '.join(parts).split() == text.split()


def test_upload_see_and_remove(client):
    assert upload(client, 'hours.md', 'We open at nine.').status_code == 202
    [doc] = client.get('/api/documents').json()
    assert (doc['status'], doc['parts']) == ('waiting', 0)
    worker.work()
    [doc] = client.get('/api/documents').json()
    assert (doc['status'], doc['parts']) == ('ready', 1)
    assert client.delete(f'/api/documents/{doc["id"]}').status_code == 204
    assert client.get('/api/documents').json() == []
    assert client.delete(f'/api/documents/{doc["id"]}').status_code == 404


def test_files_that_are_refused(client):
    assert upload(client, 'cat.png', b'\x89PNG').status_code == 415
    assert upload(client, 'big.txt', 'a' * 10_000_001).status_code == 413
    assert client.get('/api/documents').json() == []


def test_when_the_model_is_down(client, monkeypatch):
    def down(rules, question):
        raise model.NoAnswer('secret reason')
    monkeypatch.setattr(model, 'ask', down)
    put(client, 'hours.md', 'We open at nine.')
    reply = client.post('/api/ask', json={'question': 'When do you open?'})
    assert reply.status_code == 503 and 'secret' not in reply.text
