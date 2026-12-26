import os
import sqlite3
from contextlib import closing
from html import escape
from typing import Annotated

from fastapi import FastAPI, Form
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse

SITE = os.environ.get('SITE', 'http://localhost:8000')
FILE = os.environ.get('NOTES_DB', 'notes.db')


def ask(sql, values=()):
    with closing(sqlite3.connect(FILE)) as db, db:
        return db.execute(sql, values).fetchall()


ask('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, author TEXT, text TEXT)')
app = FastAPI()


@app.middleware('http')
async def guard(request, call_next):
    # CSRF: a form on another website sends its own address as Origin
    if request.method not in ('GET', 'HEAD', 'OPTIONS') and request.headers.get('origin') != SITE:
        return JSONResponse({'error': 'This did not come from our own page'}, 403)
    answer = await call_next(request)
    # XSS: even if a bad script gets into the page, the browser will not run it
    answer.headers['Content-Security-Policy'] = "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
    answer.headers['X-Content-Type-Options'] = 'nosniff'
    return answer


@app.get('/', response_class=HTMLResponse)
def page(author: str = ''):
    # SQL injection: the name goes in as a value, never into the text of the query
    if author:
        notes = ask('SELECT author, text FROM notes WHERE author = ? ORDER BY id', (author,))
    else:
        notes = ask('SELECT author, text FROM notes ORDER BY id')
    # XSS: `escape` turns < into &lt; so the browser shows it and does not obey it
    items = ''.join(f'<li><b>{escape(a)}</b>: {escape(t)}</li>' for a, t in notes)
    return f'''<!doctype html><title>Notes</title><ul>{items}</ul>
<form method="post" action="/notes"><input name="author" required maxlength="40"><input name="text" required maxlength="500"><button>Pin it</button></form>'''


@app.post('/notes')
def pin(author: Annotated[str, Form(max_length=40)], text: Annotated[str, Form(max_length=500)]):
    ask('INSERT INTO notes (author, text) VALUES (?, ?)', (author, text))
    return RedirectResponse('/', 303)
