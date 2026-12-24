import os
import secrets
import time
from typing import Annotated

from fastapi import Cookie, Depends, FastAPI, HTTPException, Response
from pydantic import BaseModel

from errors import tidy_errors
from passwords import hash_password, matches

HOUR = 60 * 60

# Use a database in a real app. These are empty again after a restart.
users = {
    'mira': {'role': 'pupil', 'password': hash_password('letters-with-wings')},
    'alder': {'role': 'teacher', 'password': hash_password('stars-over-moonwell')},
}
sessions = {}  # badge: who it belongs to, and until when
nobody = hash_password('nobody has this password')

app = FastAPI()
tidy_errors(app)


class LoginForm(BaseModel):
    name: str
    password: str


@app.post('/login')
def login(form: LoginForm, response: Response):
    user = users.get(form.name)
    # Check something even for an unknown name, so the time gives nothing away
    ok = matches(form.password, user['password'] if user else nobody)
    if not user or not ok:
        raise HTTPException(401, 'Wrong name or password')

    badge = secrets.token_urlsafe(32)  # a new badge, impossible to guess
    me = {'name': form.name, 'role': user['role']}
    sessions[badge] = {'user': me, 'until': time.time() + HOUR}
    response.set_cookie(
        'badge', badge, max_age=HOUR,
        httponly=True,  # scripts on the page cannot read the badge
        samesite='lax',
        secure=os.environ.get('APP_ENV') == 'production',  # HTTPS only
    )
    return me


@app.post('/logout', status_code=204)
def logout(response: Response, badge: Annotated[str | None, Cookie()] = None):
    sessions.pop(badge, None)  # the badge stops working
    response.delete_cookie('badge')


# Who are you?
def logged_in(badge: Annotated[str | None, Cookie()] = None):
    session = sessions.get(badge)
    if not session or session['until'] < time.time():
        raise HTTPException(401, 'Log in first')
    return session['user']


# Are you allowed?
def teacher(user: Annotated[dict, Depends(logged_in)]):
    if user['role'] != 'teacher':
        raise HTTPException(403, 'Not for you')
    return user


@app.get('/me')
def me(user: Annotated[dict, Depends(logged_in)]):
    return user


@app.get('/tower')
def tower(user: Annotated[dict, Depends(teacher)]):
    return {'spell': 'shine'}
