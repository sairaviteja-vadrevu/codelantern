from fastapi import HTTPException

from db import pool

# Every question costs money. This is the most you can lose in a day.
EACH, TOGETHER, DOCUMENTS = 50, 500, 50


def count_question(user_id):
    with pool.connection() as db:
        # One at a time here. Otherwise two questions could both be number 50.
        db.execute('SELECT pg_advisory_xact_lock(2)')
        asked = db.execute(
            '''SELECT count(*) AS together, count(*) FILTER (WHERE user_id = %s) AS mine
               FROM questions WHERE asked_at > now() - interval '1 day' ''', (user_id,)).fetchone()
        if asked['mine'] >= EACH or asked['together'] >= TOGETHER:
            raise HTTPException(429, 'No more questions today. Please come back tomorrow.')
        db.execute('INSERT INTO questions (user_id) VALUES (%s)', (user_id,))


def check_space(user_id):
    with pool.connection() as db:
        have = db.execute(
            'SELECT count(*) AS n FROM documents WHERE owner_id = %s', (user_id,)).fetchone()
    if have['n'] >= DOCUMENTS:
        raise HTTPException(409, 'Your shelf is full. Remove a document first.')
