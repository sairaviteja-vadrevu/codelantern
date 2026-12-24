from db import pool

LINK = {'url': 'https://example.com/a'}


def test_strangers_cannot_make_links(client):
    assert client.post('/api/links', json=LINK).status_code == 401


def test_wrong_password_and_unknown_name_look_the_same(client, login):
    login('mira')
    wrong = [client.post('/api/login', json={'name': name, 'password': 'not the password'})
             for name in ('mira', 'nobody')]
    assert [w.status_code for w in wrong] == [401, 401]
    assert wrong[0].json() == wrong[1].json()


def test_a_name_is_taken_only_once(client, login):
    login('mira')
    again = client.post('/api/signup', json={'name': 'mira', 'password': 'another password'})
    assert again.status_code == 409


def test_you_see_and_remove_only_your_own_links(login):
    mira, rafe = login('mira'), login('rafe')
    code = mira.post('/api/links', json=LINK).json()['code']

    assert rafe.get('/api/links').json() == []
    assert rafe.delete(f'/api/links/{code}').status_code == 404

    assert [link['code'] for link in mira.get('/api/links').json()] == [code]
    assert mira.delete(f'/api/links/{code}').status_code == 204
    assert mira.get('/' + code).status_code == 404


def test_logging_out_ends_the_badge(login):
    mira = login('mira')
    badge = mira.cookies['badge']
    mira.post('/api/logout')
    assert mira.get('/api/links', headers={'Cookie': f'badge={badge}'}).status_code == 401


def test_the_database_never_holds_the_secrets(login):
    badge = login('mira').cookies['badge']
    with pool.connection() as db:
        rows = str(db.execute('SELECT * FROM users, sessions').fetchall())
    assert 'the mira password' not in rows
    assert badge not in rows
