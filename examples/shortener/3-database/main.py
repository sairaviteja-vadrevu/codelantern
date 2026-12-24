import secrets
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel, HttpUrl

from db import create_tables, pool


@asynccontextmanager
async def lifespan(app):
    pool.open()
    create_tables()
    yield  # the app runs here
    pool.close()


app = FastAPI(lifespan=lifespan)


class NewLink(BaseModel):
    url: HttpUrl  # only http and https, and only if it looks right


@app.post('/api/links', status_code=201)
def make_link(new: NewLink):
    with pool.connection() as db:
        while True:
            code = secrets.token_urlsafe(6)  # 8 random letters
            made = db.execute(
                'INSERT INTO links (code, url) VALUES (%s, %s) ON CONFLICT DO NOTHING',
                (code, str(new.url)),
            )
            if made.rowcount:  # 0 means the code was taken, so try another
                return {'code': code, 'url': str(new.url)}


@app.get('/{code}')
def follow(code: str):
    with pool.connection() as db:
        link = db.execute('SELECT url FROM links WHERE code = %s', (code,)).fetchone()
    if not link:
        raise HTTPException(404, 'No such link')
    return RedirectResponse(link['url'], 302)
