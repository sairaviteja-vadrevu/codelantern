from db import pool
from embeddings import embed


# Only puts the file on the pile. The worker does the slow part.
def add(name, data):
    with pool.connection() as db:
        return db.execute(
            '''INSERT INTO documents (name, file, status) VALUES (%s, %s, 'waiting')
               RETURNING id, name, status''', (name, data)).fetchone()


def everything():
    with pool.connection() as db:
        return db.execute(
            '''SELECT id, name, status, error, created_at,
                      (SELECT count(*) FROM parts WHERE document_id = d.id) AS parts
               FROM documents d ORDER BY id DESC LIMIT 100''').fetchall()


def remove(doc_id):
    with pool.connection() as db:
        return db.execute('DELETE FROM documents WHERE id = %s', (doc_id,)).rowcount


# The parts whose meaning is closest to the question
def search(question, most=5):
    meaning = str(embed([question])[0])
    with pool.connection() as db:
        return db.execute(
            '''SELECT d.name AS file, p.page, p.text,
                      round((1 - (p.meaning <=> %s::vector))::numeric, 2)::float AS closeness
               FROM parts p JOIN documents d ON d.id = p.document_id
               WHERE p.meaning IS NOT NULL
               ORDER BY p.meaning <=> %s::vector
               LIMIT %s''',
            (meaning, meaning, most),
        ).fetchall()
