import os
import secrets
import time
from typing import Annotated

from fastapi import Cookie, FastAPI, HTTPException
from fastapi.responses import RedirectResponse

from errors import tidy_errors
from provider import begin, finish

safe = {'httponly': True, 'samesite': 'lax', 'secure': os.environ.get('APP_ENV') == 'production'}
# Use a database in a real app, and Redis for the two others
users, waiting, sessions = {}, {}, {}

app = FastAPI()
tidy_errors(app)


@app.get('/login')
def login():
    url, saved = begin()
    key = secrets.token_urlsafe(32)
    waiting[key] = {**saved, 'until': time.time() + 600}
    answer = RedirectResponse(url, 302)
    answer.set_cookie('waiting', key, max_age=600, **safe)  # ties this login to this browser
    return answer


@app.get('/callback')
def callback(code: str = '', state: str = '', waiting_key: Annotated[str, Cookie(alias='waiting')] = ''):
    saved = waiting.pop(waiting_key, None)  # works once
    if not saved or saved['until'] < time.time() or not code:
        raise HTTPException(400, 'Please start the login again')
    try:
        who = finish(code, state, saved)
    except ValueError as err:
        raise HTTPException(400, str(err))

    # `sub` never changes. An email address can, and can even go to somebody else.
    user = users.setdefault(who['sub'], {'id': len(users) + 1})
    user.update(name=who.get('name'), email=who.get('email'))

    badge = secrets.token_urlsafe(32)  # from here on, it is a normal session
    sessions[badge] = {'user': user, 'until': time.time() + 3600}
    answer = RedirectResponse('/me', 303)
    answer.set_cookie('badge', badge, max_age=3600, **safe)
    answer.delete_cookie('waiting')
    return answer


@app.get('/me')
def me(badge: Annotated[str, Cookie()] = ''):
    session = sessions.get(badge)
    if not session or session['until'] < time.time():
        raise HTTPException(401, 'Log in first')
    return session['user']
