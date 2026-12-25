import model
from chunks import cut


def put(client, name, text):
    data = text if isinstance(text, bytes) else text.encode()
    return client.post('/api/documents', files={'file': (name, data)})


def test_nothing_is_lost_when_a_text_is_cut():
    text = '\n\n'.join(f'{n} ' + 'word ' * (n * 9 % 300) for n in range(40))
    parts = list(cut(text))
    assert max(map(len, parts)) <= 800
    assert ' '.join(parts).split() == text.split()


def test_upload_see_and_remove(client):
    doc = put(client, 'hours.md', 'We open at nine.\n\nWe close at six.').json()
    assert doc['parts'] == 1
    assert [d['name'] for d in client.get('/api/documents').json()] == ['hours.md']
    assert client.delete(f'/api/documents/{doc["id"]}').status_code == 204
    assert client.get('/api/documents').json() == []
    assert client.delete(f'/api/documents/{doc["id"]}').status_code == 404


def test_files_that_are_refused(client):
    assert put(client, 'cat.png', b'\x89PNG\xff\xfe').status_code == 415
    assert put(client, 'empty.md', ' \n ').status_code == 422
    assert put(client, 'big.txt', 'a' * 2_000_001).status_code == 413
    assert client.get('/api/documents').json() == []


def test_the_model_gets_the_page_and_the_question(client, asked):
    doc = put(client, 'hours.md', 'We open at nine.').json()
    reply = client.post('/api/ask', json={'document': doc['id'], 'question': 'When do you open?'})
    assert reply.json()['answer'] == 'At nine.'
    assert 'We open at nine.' in asked[0] and 'When do you open?' in asked[0]


def test_a_document_that_is_not_there(client, asked):
    reply = client.post('/api/ask', json={'document': 99, 'question': 'When do you open?'})
    assert reply.status_code == 404 and not asked


def test_when_the_model_is_down(client, monkeypatch):
    def down(rules, question):
        raise model.NoAnswer('secret reason')
    monkeypatch.setattr(model, 'ask', down)
    doc = put(client, 'hours.md', 'We open at nine.').json()
    reply = client.post('/api/ask', json={'document': doc['id'], 'question': 'When do you open?'})
    assert reply.status_code == 503 and 'secret' not in reply.text
