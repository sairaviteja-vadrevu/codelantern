import json
import os
import secrets
from typing import Annotated

from fastapi import Cookie, FastAPI, Response
from pydantic import BaseModel
from redis import Redis

app = FastAPI()
redis = Redis.from_url(
    os.environ.get('REDIS_URL', 'redis://localhost:6379'),
    decode_responses=True,
)
DAY = 24 * 60 * 60

Session = Annotated[str | None, Cookie()]


class NewItem(BaseModel):
    item: str


# The basket lives in Redis, not in this server's memory
def read(session):
    saved = redis.get(f'basket:{session}') if session else None
    return json.loads(saved) if saved else []


@app.get('/basket')
def show(session: Session = None):
    return read(session)


@app.post('/basket')
def add(new: NewItem, response: Response, session: Session = None):
    basket = [*read(session), new.item]
    # Never use an id that we did not make ourselves
    if len(basket) == 1:
        session = secrets.token_urlsafe(32)
    redis.set(f'basket:{session}', json.dumps(basket), ex=DAY)
    response.set_cookie(
        'session', session, max_age=DAY, httponly=True, samesite='lax',
        secure=os.environ.get('APP_ENV') == 'production',
    )
    return basket
