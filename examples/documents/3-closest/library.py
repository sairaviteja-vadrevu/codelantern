from chunks import cut
from db import pool
from embeddings import embed


def add(name, text):
    parts = list(cut(text))
    meanings = embed(parts)  # slow, so before we take a connection
    # Both tables or neither. `with` ends the transaction.
    with pool.connection() as db:
        doc = db.execute(
            'INSERT INTO documents (name) VALUES (%s) RETURNING id, name', (name,)).fetchone()
        db.cursor().executemany(
            'INSERT INTO parts (document_id, place, text, meaning) VALUES (%s, %s, %s, %s)',
            [(doc['id'], place, part, str(meaning))
             for place, (part, meaning) in enumerate(zip(parts, meanings))],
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


# The parts whose meaning is closest to the question
def search(question, most=5):
    meaning = str(embed([question])[0])
    with pool.connection() as db:
        return db.execute(
            '''SELECT d.name AS file, p.text,
                      round((1 - (p.meaning <=> %s::vector))::numeric, 2)::float AS closeness
               FROM parts p JOIN documents d ON d.id = p.document_id
               WHERE p.meaning IS NOT NULL
               ORDER BY p.meaning <=> %s::vector
               LIMIT %s''',
            (meaning, meaning, most),
        ).fetchall()
