import clicks
import pytest

LINK = {'url': 'https://example.com/a'}


def total(browser):
    return browser.get('/api/links').json()[0]['clicks']


def test_clicks_are_saved_together(client, login):
    mira = login('mira')
    code = mira.post('/api/links', json=LINK).json()['code']
    for _ in range(3):
        client.get('/' + code)
    assert total(mira) == 0  # still waiting in Redis

    assert clicks.save() == 1  # three clicks, one write
    assert total(mira) == 3
    assert clicks.save() == 0  # nothing is counted twice
    assert total(mira) == 3


def test_no_clicks_are_lost_when_the_database_is_down(client, login, monkeypatch):
    mira = login('mira')
    code = mira.post('/api/links', json=LINK).json()['code']
    client.get('/' + code)

    def broken():
        raise ConnectionError('The database is down')
    with monkeypatch.context() as patch:
        patch.setattr(clicks.pool, 'connection', broken)
        with pytest.raises(ConnectionError):
            clicks.save()

    client.get('/' + code)  # somebody clicks in the meantime
    clicks.save()
    clicks.save()
    assert total(mira) == 2


def test_a_removed_link_does_not_stop_the_others(client, login):
    mira = login('mira')
    gone, kept = [mira.post('/api/links', json=LINK).json()['code'] for _ in range(2)]
    client.get('/' + gone), client.get('/' + kept)
    mira.delete(f'/api/links/{gone}')
    clicks.save()
    assert total(mira) == 1
