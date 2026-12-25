import worker
from db import pool
from test_documents import put, upload


def small_pdf(*texts):
    # The smallest PDF that works: a list of objects, and each page points to its text
    kids = ' '.join(f'{4 + 2 * n} 0 R' for n in range(len(texts)))
    objects = ['<< /Type /Catalog /Pages 2 0 R >>',
               f'<< /Type /Pages /Kids [{kids}] /Count {len(texts)} >>',
               '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
    for n, text in enumerate(texts):
        line = f'BT /F1 12 Tf 50 700 Td ({text}) Tj ET'
        objects += [f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents {5 + 2 * n} 0 R '
                    '/Resources << /Font << /F1 3 0 R >> >> >>',
                    f'<< /Length {len(line)} >>\nstream\n{line}\nendstream']
    pdf, places = '%PDF-1.4\n', []
    for n, body in enumerate(objects, 1):
        places.append(len(pdf))
        pdf += f'{n} 0 obj\n{body}\nendobj\n'
    table = ''.join(f'{place:010} 00000 n \n' for place in places)
    return (f'{pdf}xref\n0 {len(objects) + 1}\n0000000000 65535 f \n{table}'
            f'trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n'
            f'startxref\n{len(pdf)}\n%%EOF').encode()


def the_only_document(client):
    [doc] = client.get('/api/documents').json()
    return doc


def wait_is_over():
    with pool.connection() as db:
        db.execute('UPDATE documents SET try_after = now()')


def test_a_pdf_remembers_its_pages(client):
    put(client, 'rules.pdf', small_pdf('Pupils may keep lanterns.', 'Dragons sleep outside.'))
    best = client.get('/api/search', params={'q': 'Where do dragons sleep?'}).json()[0]
    assert (best['file'], best['page'], best['text']) == ('rules.pdf', 2, 'Dragons sleep outside.')


def test_files_that_cannot_be_read(client):
    for name, data, error in [('broken.pdf', b'not a pdf', 'This PDF cannot be opened'),
                              ('scan.pdf', small_pdf(''), 'There is no text in this file'),
                              ('photo.txt', b'\xff\xfe\x00', 'This is not a text file')]:
        doc = put(client, name, data)
        seen = the_only_document(client)
        assert (seen['status'], seen['error']) == ('failed', error)
        client.delete(f'/api/documents/{doc["id"]}')


def test_a_short_problem_is_tried_again(client, monkeypatch):
    def down(texts):
        raise ConnectionError('Ollama is not running')
    with monkeypatch.context() as patch:
        patch.setattr(worker, 'embed', down)
        put(client, 'hours.md', 'We open at nine.')
    assert the_only_document(client)['status'] == 'waiting'
    assert not worker.work()  # not at once, but a little later
    wait_is_over()
    assert worker.work()
    assert the_only_document(client)['status'] == 'ready'
    assert the_only_document(client)['error'] is None


def test_after_three_tries_it_gives_up(client, monkeypatch):
    def down(texts):
        raise ConnectionError('Ollama is not running')
    monkeypatch.setattr(worker, 'embed', down)
    put(client, 'hours.md', 'We open at nine.')
    for _ in range(5):
        wait_is_over()
        worker.work()
    assert the_only_document(client)['status'] == 'failed'


def test_two_workers_never_take_the_same_one(client):
    upload(client, 'a.md', 'A')
    upload(client, 'b.md', 'B')
    assert {worker.take()['name'], worker.take()['name']} == {'a.md', 'b.md'}
    assert worker.take() is None


def test_the_same_document_twice_or_removed(client):
    upload(client, 'hours.md', 'We open at nine.')
    doc = worker.take()
    worker.prepare(doc)
    worker.prepare(doc)  # the slow worker comes back after ten minutes
    assert the_only_document(client)['parts'] == 1

    upload(client, 'gone.md', 'Remove me.')
    doc = worker.take()
    client.delete(f'/api/documents/{doc["id"]}')
    worker.prepare(doc)  # nothing to save, and no error
    assert len(client.get('/api/documents').json()) == 1
