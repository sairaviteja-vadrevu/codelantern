from db import pool
from embeddings import embed


# Only puts the file on the pile. The worker does the slow part.
def add(owner, name, data):
    with pool.connection() as db:
        return db.execute(
            '''INSERT INTO documents (owner_id, name, file, status)
               VALUES (%s, %s, %s, 'waiting')
               RETURNING id, name, status''', (owner, name, data)).fetchone()


def everything(owner):
    with pool.connection() as db:
        return db.execute(
            '''SELECT id, name, status, error, created_at,
                      (SELECT count(*) FROM parts WHERE document_id = d.id) AS parts
               FROM documents d WHERE owner_id = %s ORDER BY id DESC LIMIT 100''',
            (owner,)).fetchall()


def remove(owner, doc_id):
    with pool.connection() as db:
        return db.execute('DELETE FROM documents WHERE id = %s AND owner_id = %s',
                          (doc_id, owner)).rowcount


# The owner is part of the question to the database. Nobody else's text
# ever reaches the model, so it can never slip into an answer.
def search(owner, question, most=5):
    meaning = str(embed([question])[0])
    with pool.connection() as db:
        return db.execute(
            '''SELECT d.name AS file, p.page, p.text,
                      round((1 - (p.meaning <=> %s::vector))::numeric, 2)::float AS closeness
               FROM parts p JOIN documents d ON d.id = p.document_id
               WHERE d.owner_id = %s AND p.meaning IS NOT NULL
               ORDER BY p.meaning <=> %s::vector
               LIMIT %s''',
            (meaning, owner, meaning, most),
        ).fetchall()
