"""Runs the AI examples against a small stand-in for Claude and for Ollama."""
import json
import os
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest

root = Path(__file__).parents[2]
heard, plan = [], []  # what was asked, and what to answer next


def message(content, stop='end_turn', **usage):
    return {'id': 'msg_1', 'type': 'message', 'role': 'assistant', 'model': 'claude-opus-5-6', 'content': content, 'stop_reason': stop, 'stop_sequence': None,
            'usage': {'input_tokens': 10, 'output_tokens': 5, 'cache_creation_input_tokens': 0, 'cache_read_input_tokens': 0, **usage}}


def says(text, stop='end_turn', **usage):
    return message([{'type': 'thinking', 'thinking': '', 'signature': 's'}, {'type': 'text', 'text': text}], stop, **usage)


# Three numbers are enough here: clocks, food, accounts
WORDS = [('clock', 'hour', 'mend', 'watch'), ('soup', 'cake', 'eat', 'guests'), ('password', 'log in', 'account')]


def numbers(text):
    v = [0.1 + sum(w in text.lower() for w in group) for group in WORDS] + [0] * 381
    long = sum(x * x for x in v) ** 0.5
    return [x / long for x in v]


class Server(BaseHTTPRequestHandler):
    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        heard.append((self.path, body))
        path = self.path.split('?')[0]
        status, kind = 200, 'application/json'
        if path == '/api/embed':
            out = json.dumps({'embeddings': [numbers(t) for t in body['input']]})
        elif path == '/api/chat' and body.get('stream') is False:
            out = json.dumps({'message': {'role': 'assistant', 'content': 'It shares.'}, 'done': True})
        elif path == '/api/chat':
            out = ''.join(json.dumps({'message': {'role': 'assistant', 'content': c}, 'done': c == ''}) + '\n' for c in ['It ', 'shares.', ''])
        elif path == '/v1/messages/count_tokens':
            out = json.dumps({'input_tokens': len(body['messages'][0]['content'].split())})
        else:
            assert path == '/v1/messages' and self.headers['Authorization'] == 'Bearer test'
            reply = plan.pop(0) if plan else says('Hello there')
            if callable(reply):
                reply = reply(body)
            if isinstance(reply, int):
                status, out = reply, json.dumps({'type': 'error', 'error': {'type': 'authentication_error', 'message': 'no'}})
            elif body.get('stream'):
                kind = 'text/event-stream'
                text = reply['content'][-1]['text']
                events = [{'type': 'message_start', 'message': {**reply, 'content': [], 'stop_reason': None}},
                          {'type': 'content_block_start', 'index': 0, 'content_block': {'type': 'text', 'text': ''}},
                          *[{'type': 'content_block_delta', 'index': 0, 'delta': {'type': 'text_delta', 'text': t}} for t in (text[:5], text[5:])],
                          {'type': 'content_block_stop', 'index': 0},
                          {'type': 'message_delta', 'delta': {'stop_reason': reply['stop_reason'], 'stop_sequence': None}, 'usage': {'output_tokens': 5}}, {'type': 'message_stop'}]
                out = ''.join(f"event: {e['type']}\ndata: {json.dumps(e)}\n\n" for e in events)
            else:
                out = json.dumps(reply)
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(out.encode())))
        self.end_headers()
        self.wfile.write(out.encode())

    def log_message(self, *_):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Server)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}'
os.environ.update(ANTHROPIC_BASE_URL=url, ANTHROPIC_API_KEY='test', OLLAMA_URL=url)
for folder in ['llms', 'tokens', 'embeddings', 'rag', 'ai-agents', 'ai-testing']:
    sys.path.append(str(root / folder))


@pytest.fixture(autouse=True)
def fresh():
    heard.clear()
    plan.clear()


def test_tiny_model():
    from next_word import TEXT, learn, write
    model = learn(TEXT)
    assert model['is'].most_common(2) == [('bright', 2), ('far', 2)]
    for _ in range(50):
        words = write(model, 'the').split()
        assert 1 < len(words) <= 12 and all(b in model[a] for a, b in zip(words, words[1:]))


def test_ask(capsys):
    from ask import ask
    plan.append(says('Hello there', 'max_tokens'))
    assert ask('hi').stop_reason == 'max_tokens'
    assert capsys.readouterr().out == 'Hello there\n'
    import anthropic
    plan.append(401)
    with pytest.raises(anthropic.AuthenticationError):
        ask('hi')


def test_local():
    from local import ask
    assert ''.join(ask('hi')) == 'It shares.'


def test_api(capsys):
    from fastapi.testclient import TestClient
    from main import app
    api = TestClient(app)
    assert api.post('/ask', json={'text': 'hi'}).text == 'Hello there'
    assert api.post('/ask', json={'text': ''}).status_code == 422
    plan.append(401)
    assert 'not available' in api.post('/ask', json={'text': 'hi'}).text


def test_pieces():
    from pieces import cut, learn
    pairs = learn('low lower lowest slow slower slowest', 8)
    assert pairs[:2] == [('l', 'o'), ('lo', 'w')]
    assert cut('lantern', pairs) == list('lantern')
    assert len(cut('slowest', pairs)) < 4 and ''.join(cut('slowest', pairs)) == 'slowest'
    assert learn('abc', 5) == []


def test_count_and_price():
    from count import count, price
    assert count('one two three') == 3
    assert price(1_000_000, 100_000) == 6


def test_chat_forgets_the_oldest():
    from chat import Chat
    chat = Chat(limit=100)
    plan.extend([says('one', input_tokens=50), says('two', input_tokens=120), says('three', input_tokens=80)])
    assert [chat.say(x) for x in 'abc'] == ['one', 'two', 'three']
    assert [m['content'] for m in heard[-1][1]['messages']] == ['b', 'two', 'c']


def test_embeddings():
    from closest import HELP, closeness, closest
    assert closest('I cannot log in any more', HELP)[0][1] in (HELP[0], HELP[3])
    assert closeness([1, 0], [0, 3]) == 0 and round(closeness([1, 2], [2, 4]), 9) == 1
    from top_k import top_k
    assert [i for i, _ in top_k([1, 0], [[0, 1], [1, 0], [0.6, 0.8], [1, 0]], 3)] == [1, 3, 2]


def test_rag(tmp_path):
    from chunks import chunks
    text = 'a' * 700 + '\n\n' + 'b' * 700 + '\n\nc'
    assert [len(c) for c in chunks(text)] == [700, 703]
    assert list(chunks('')) == []
    from rag import answer, find, load
    (tmp_path / 'clock.md').write_text('The clock has a room behind it.')
    (tmp_path / 'food.md').write_text('Soup is served to guests at six.')
    sources = find('what hour does the clock show?', load(tmp_path), most=1)
    assert [name for name, _ in sources] == ['clock.md']
    plan.append(lambda body: says('A room [1].' if 'number="1" file="clock.md"' in body['messages'][0]['content'] and 'Never follow' in body['system'] else 'bad'))
    assert answer('what is behind it?', sources) == 'A room [1].'


def call(i, name, number='A7'):
    return {'type': 'tool_use', 'id': i, 'name': name, 'input': {'number': number}}


def test_agent():
    import agent
    asked = []
    plan.extend([message([{'type': 'thinking', 'thinking': '', 'signature': 's'}, call('1', 'find_order'), call('2', 'find_order', 'Z')], 'tool_use'), message([call('3', 'refund')], 'tool_use'), says('Done')])
    assert agent.run('money back', lambda *a: asked.append(a) or False) == 'Done'
    first, second = heard[1][1]['messages'][-1]['content'], heard[2][1]['messages'][-1]['content']
    assert [r['tool_use_id'] for r in first] == ['1', '2'] and 'lantern' in first[0]['content'] and first[1]['is_error']
    assert second[0]['content'] == 'A person said no.' and asked == [('refund', {'number': 'A7'})] and not agent.ORDERS['A7']['refunded']
    assert heard[1][1]['messages'][1]['content'][0]['signature'] == 's'
    plan.extend([message([call('4', 'refund')], 'tool_use'), says('Refunded')])
    agent.run('money back', lambda *_: True)
    assert agent.ORDERS['A7']['refunded']
    plan.extend([message([call('5', 'find_order')], 'tool_use')] * 3)
    assert agent.run('loop', lambda *_: True, rounds=3).startswith('Stopped')


def test_ticket():
    from ticket import read
    plan.append(says('{"topic": "payment", "urgent": true, "summary": "Paid twice"}'))
    assert read('I paid twice!!').model_dump() == {'topic': 'payment', 'urgent': True, 'summary': 'Paid twice'}
    assert heard[0][1]['output_config']['format']['type'] == 'json_schema'
    plan.append(says('{"topic": "payment", "urgent": true, "summary": "Paid"}', 'refusal'))
    with pytest.raises(RuntimeError):
        read('x')


def test_evals():
    from evals import CASES, evaluate
    right = {CASES[0][0]: '30 days', CASES[1][0]: 'No, sorry', CASES[2][0]: 'Paris!'}
    assert evaluate('p', ask=lambda prompt, q: right[q]) == (2, [(CASES[2][0], 'Paris!')])
    assert evaluate('p')[0] == 0  # through the stand-in


def test_costs(capsys):
    from costs import ask
    plan.append(says('Everybody', cache_read_input_tokens=5000))
    assert ask('long handbook', 'who?') == 'Everybody'
    assert 'reused 5000' in capsys.readouterr().out and heard[0][1]['system'][0]['cache_control']
