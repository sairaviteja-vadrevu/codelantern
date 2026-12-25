# Asks the same questions after every change. Run it with: python exam.py
import asyncio
import json
import re
import sys
from pathlib import Path

import answers
import library
import worker
from db import create_tables, pool

LEAST = 6  # fewer right answers than this, and the change is not good


# An empty shelf with the exam documents. Nobody can log in with a space in the name.
def fill_shelf(documents):
    with pool.connection() as db:
        db.execute("DELETE FROM users WHERE name = 'the exam'")
        owner = db.execute(
            "INSERT INTO users (name, password) VALUES ('the exam', '') RETURNING id").fetchone()['id']
        # A worker that is already running would do the same work
        docs = [db.execute(
            '''INSERT INTO documents (owner_id, name, file, status, try_after)
               VALUES (%s, %s, %s, 'waiting', now() + interval '1 hour')
               RETURNING id, name, file''', (owner, name, text.encode())).fetchone()
            for name, text in documents.items()]
    for doc in docs:
        worker.prepare(doc)
    return owner


async def ask(question, sources):
    messages = [m async for m in answers.write(question, sources)]
    text = ''.join(m.get('text', '') for m in messages)
    return text, [s['file'] for s in messages[-1].get('sources', [])]


def has(text, words):
    return any(re.search(rf'\b{re.escape(word)}\b', text, re.IGNORECASE) for word in words)


# Two marks, because two things can go wrong: the search and the answer
def check(item, owner):
    sources = library.search(owner, item['question'])
    text, named = asyncio.run(ask(item['question'], sources))
    return {
        'question': item['question'], 'answer': text,
        'found': item['file'] is None or item['file'] in [s['file'] for s in sources],
        'right': has(text, item['must']) and (item['file'] is None or item['file'] in named),
    }


def run(exam):
    owner = fill_shelf(exam['documents'])
    return [check(item, owner) for item in exam['questions']]


if __name__ == '__main__':
    pool.open()
    create_tables()
    marks = run(json.loads(Path(__file__).with_name('exam.json').read_text()))
    pool.close()
    for m in marks:
        print('right' if m['right'] else 'WRONG', '|', m['question'])
        if not m['right']:
            print('      The search', 'found the page.' if m['found'] else 'missed the page.', m['answer'])
    right = sum(m['right'] for m in marks)
    print(f'{right} of {len(marks)} right')
    sys.exit(right < LEAST)
