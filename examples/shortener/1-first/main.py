import secrets

from fastapi import FastAPI, HTTPException
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

app = FastAPI()
links = {}  # short code: long address


class NewLink(BaseModel):
    url: str


@app.post('/api/links', status_code=201)
def make_link(new: NewLink):
    code = secrets.token_urlsafe(6)  # 8 random letters
    links[code] = new.url
    return {'code': code, 'url': new.url}


@app.get('/{code}')
def follow(code: str):
    if code not in links:
        raise HTTPException(404, 'No such link')
    return RedirectResponse(links[code], 302)
