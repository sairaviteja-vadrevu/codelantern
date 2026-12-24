import secrets
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, HttpUrl

import clicks
import logins
from cache import forget, remember
from db import create_tables, pool
from limits import limit
from logins import User


@asynccontextmanager
async def lifespan(app):
    pool.open()
    create_tables()
    yield  # the app runs here
    pool.close()


app = FastAPI(lifespan=lifespan)
app.include_router(logins.router)


class NewLink(BaseModel):
    url: HttpUrl  # only http and https, and only if it looks right


@app.post('/api/links', status_code=201)
def make_link(new: NewLink, user: User):
    limit('links', user['id'], most=30, seconds=60)
    with pool.connection() as db:
        while True:
            code = secrets.token_urlsafe(6)  # 8 random letters
            made = db.execute(
                '''INSERT INTO links (code, url, owner_id) VALUES (%s, %s, %s)
                   ON CONFLICT DO NOTHING''',
                (code, str(new.url), user['id']),
            )
            if made.rowcount:  # 0 means the code was taken, so try another
                return {'code': code, 'url': str(new.url)}


@app.get('/api/links')
def my_links(user: User):
    with pool.connection() as db:
        return db.execute(
            '''SELECT code, url, clicks, created_at FROM links WHERE owner_id = %s
               ORDER BY created_at DESC LIMIT 50''',
            (user['id'],),
        ).fetchall()


@app.delete('/api/links/{code}', status_code=204)
def remove_link(code: str, user: User):
    with pool.connection() as db:
        # The owner is part of the question, so nobody can remove your links
        gone = db.execute(
            'DELETE FROM links WHERE code = %s AND owner_id = %s', (code, user['id']))
    if not gone.rowcount:
        raise HTTPException(404, 'You have no such link')
    forget(code)  # after the database, never before


def find_url(code):
    with pool.connection() as db:
        link = db.execute('SELECT url FROM links WHERE code = %s', (code,)).fetchone()
    return link and link['url']


# Docker asks this every few seconds
@app.get('/health')
def health():
    with pool.connection(timeout=2) as db:
        db.execute('SELECT 1')
    return {'ok': True}


# Keep this one last. It matches every address.
@app.get('/{code}')
def follow(code: str):
    url = remember(code, find_url)
    if not url:
        raise HTTPException(404, 'No such link')
    clicks.count(code)
    return RedirectResponse(url, 302)  # not 301: browsers would skip us next time
