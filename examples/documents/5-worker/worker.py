import logging
import time

from chunks import cut
from db import pool
from embeddings import embed
from read import Unreadable, pages

TRIES = 3


# Takes one document. For ten minutes, no other worker gets it.
# If this worker dies, the ten minutes end and another one tries.
def take():
    with pool.connection() as db:
        return db.execute(
            '''UPDATE documents
               SET tries = tries + 1, try_after = now() + interval '10 minutes'
               WHERE id = (SELECT id FROM documents
                           WHERE status = 'waiting' AND try_after <= now()
                           ORDER BY try_after LIMIT 1
                           FOR UPDATE SKIP LOCKED)
               RETURNING id, name, file, tries''').fetchone()


def prepare(doc):
    parts = [(page, part) for page, text in pages(doc['name'], doc['file']) for part in cut(text)]
    meanings = embed([part for _, part in parts])  # slow, and no connection is held
    with pool.connection() as db:
        mine = db.execute(
            '''UPDATE documents SET status = 'ready', file = NULL, error = NULL
               WHERE id = %s AND status = 'waiting' ''', (doc['id'],)).rowcount
        if mine:  # 0 means it was removed, or another worker finished it
            db.cursor().executemany(
                '''INSERT INTO parts (document_id, place, page, text, meaning)
                   VALUES (%s, %s, %s, %s, %s)''',
                [(doc['id'], place, page, part, str(meaning))
                 for place, ((page, part), meaning) in enumerate(zip(parts, meanings))])


def failed(doc, reason, final):
    with pool.connection() as db:
        db.execute(
            '''UPDATE documents
               SET error = %s, status = CASE WHEN %s THEN 'failed' ELSE 'waiting' END,
                   file = CASE WHEN %s THEN NULL ELSE file END,
                   try_after = now() + %s * interval '10 seconds'
               WHERE id = %s AND status = 'waiting' ''',
            (reason, final, final, doc['tries'], doc['id']))


# Does one document. Says False when nothing is waiting.
def work():
    doc = take()
    if not doc:
        return False
    try:
        if doc['tries'] > TRIES:  # it stopped the worker again and again
            raise Unreadable('We could not read this file')
        prepare(doc)
    except Unreadable as err:  # trying again will not help
        failed(doc, str(err), final=True)
    except Exception:
        logging.exception('Document %s, try %s', doc['id'], doc['tries'])
        failed(doc, 'Something went wrong on our side', final=doc['tries'] >= TRIES)
    return True


# Run it with: python worker.py
if __name__ == '__main__':
    pool.open()
    while True:
        try:
            busy = work()
        except Exception:
            logging.exception('The database does not answer')
            busy = False
        if not busy:
            time.sleep(1)
