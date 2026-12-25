from chunks import cut
from db import pool


def add(name, text):
    parts = list(cut(text))
    # Both tables or neither. `with` ends the transaction.
    with pool.connection() as db:
        doc = db.execute(
            'INSERT INTO documents (name) VALUES (%s) RETURNING id, name', (name,)).fetchone()
        db.cursor().executemany(
            'INSERT INTO parts (document_id, place, text) VALUES (%s, %s, %s)',
            [(doc['id'], place, part) for place, part in enumerate(parts)],
        )
    return {**doc, 'parts': len(parts)}


def everything():
    with pool.connection() as db:
        return db.execute(
            '''SELECT id, name, created_at,
                      (SELECT count(*) FROM parts WHERE document_id = d.id) AS parts
               FROM documents d ORDER BY id DESC LIMIT 100''').fetchall()


def remove(doc_id):
    with pool.connection() as db:
        return db.execute('DELETE FROM documents WHERE id = %s', (doc_id,)).rowcount


def read(doc_id):
    with pool.connection() as db:
        rows = db.execute(
            'SELECT text FROM parts WHERE document_id = %s ORDER BY place', (doc_id,)).fetchall()
    return '\n\n'.join(row['text'] for row in rows)
