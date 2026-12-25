import json
from concurrent.futures import ThreadPoolExecutor

import limits
import model
from db import pool
from test_documents import put, upload

QUESTION = {'question': 'When do you open?'}


def ask(client):
    reply = client.post('/api/ask', json=QUESTION)
    assert reply.status_code == 200
    return [json.loads(line) for line in reply.text.splitlines()]


def test_the_text_comes_in_pieces_and_then_the_sources(client):
    put(client, 'hours.md', 'We open at nine.')
    *pieces, last = ask(client)
    assert [p['text'] for p in pieces] == ['At ', 'nine [1].']
    assert last['done'] and last['sources'][0]['file'] == 'hours.md'


def test_no_documents_means_no_bill(client, asked):
    assert ask(client)[-1] == {'done': True, 'sources': []}
    assert not asked


def test_when_the_model_stops_in_the_middle(client, monkeypatch):
    async def stream(rules, question):
        yield 'At '
        raise model.NoAnswer('secret reason')
    monkeypatch.setattr(model, 'stream', stream)
    put(client, 'hours.md', 'We open at nine.')
    assert ask(client) == [{'text': 'At '}, {'error': 'The helper cannot answer right now'}]


def test_twenty_questions_at_once_cannot_pass_the_limit(client, monkeypatch):
    monkeypatch.setattr(limits, 'EACH', 5)
    with ThreadPoolExecutor(20) as many:
        codes = list(many.map(
            lambda _: client.post('/api/ask', json=QUESTION).status_code, range(20)))
    assert sorted(codes) == [200] * 5 + [429] * 15


def test_tomorrow_you_can_ask_again(client, monkeypatch):
    monkeypatch.setattr(limits, 'EACH', 1)
    ask(client)
    assert client.post('/api/ask', json=QUESTION).status_code == 429
    with pool.connection() as db:
        db.execute("UPDATE questions SET asked_at = now() - interval '25 hours'")
    ask(client)


def test_all_people_together_have_a_limit_too(login, monkeypatch):
    monkeypatch.setattr(limits, 'TOGETHER', 2)
    mira, rafe = login('mira'), login('rafe')
    ask(mira), ask(rafe)
    assert mira.post('/api/ask', json=QUESTION).status_code == 429


def test_a_full_shelf(client, monkeypatch):
    monkeypatch.setattr(limits, 'DOCUMENTS', 1)
    assert upload(client, 'a.md', 'A').status_code == 202
    assert upload(client, 'b.md', 'B').status_code == 409
