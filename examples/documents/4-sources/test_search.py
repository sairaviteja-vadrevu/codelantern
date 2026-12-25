import httpx
import library
from test_documents import put

SOUP = 'The kitchen cooks onion soup every Monday.'
CLOCK = 'The great clock is repaired in winter.'


def test_the_closest_part_comes_first(client):
    put(client, 'soup.md', SOUP)
    put(client, 'clock.md', CLOCK)
    found = client.get('/api/search', params={'q': 'Who repaired the clock?'}).json()
    assert [f['file'] for f in found] == ['clock.md', 'soup.md']
    assert found[0]['closeness'] > found[1]['closeness']


def test_only_a_few_parts_go_to_the_model(client, asked):
    put(client, 'long.md', '\n\n'.join(f'Page {n}. ' + 'filler ' * 100 for n in range(30)))
    put(client, 'clock.md', CLOCK)
    client.post('/api/ask', json={'question': 'When is the great clock repaired?'})
    assert CLOCK in asked[0]
    assert asked[0].count('<source ') == 5


def test_nothing_is_saved_when_the_embedding_fails(client, monkeypatch):
    def down(texts):
        raise httpx.ConnectError('Ollama is not running')
    monkeypatch.setattr(library, 'embed', down)
    assert put(client, 'soup.md', SOUP).status_code == 503
    assert client.get('/api/documents').json() == []
