import os
from typing import Annotated

import jwt
from fastapi import Cookie, Depends, FastAPI, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel

from errors import tidy_errors
from passwords import hash_password, matches
from tokens import MONTH, log_out, make_access, new_ticket, read_access, use_ticket

users = {
    'mira': {'name': 'mira', 'role': 'pupil', 'password': hash_password('letters-with-wings')},
    'alder': {'name': 'alder', 'role': 'teacher', 'password': hash_password('stars-over-moonwell')},
}
nobody = hash_password('nobody has this password')

app = FastAPI()
tidy_errors(app)


class LoginForm(BaseModel):
    name: str
    password: str


def give(response: Response, user, ticket):
    response.set_cookie(
        'ticket', ticket, max_age=MONTH, path='/session',  # sent only to /session
        httponly=True, samesite='strict', secure=os.environ.get('APP_ENV') == 'production',
    )
    return {'access': make_access(user)}


@app.post('/session')
def login(form: LoginForm, response: Response):
    user = users.get(form.name)
    ok = matches(form.password, user['password'] if user else nobody)
    if not user or not ok:
        raise HTTPException(401, 'Wrong name or password')
    return give(response, user, new_ticket(user))


@app.post('/session/refresh')
def refresh(response: Response, ticket: Annotated[str, Cookie()] = ''):
    done = use_ticket(ticket)
    if not done:
        raise HTTPException(401, 'Log in again')
    return give(response, *done)


@app.delete('/session', status_code=204)
def logout(response: Response, ticket: Annotated[str, Cookie()] = ''):
    log_out(ticket)
    response.delete_cookie('ticket', path='/session')


# Any server that knows the secret can do this, without a database
def logged_in(sent: Annotated[HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))]):
    try:
        return read_access(sent.credentials if sent else '')
    except jwt.InvalidTokenError:
        raise HTTPException(401, 'Log in first', {'WWW-Authenticate': 'Bearer'})


@app.get('/tower')
def tower(me: Annotated[dict, Depends(logged_in)]):
    if me['role'] != 'teacher':
        raise HTTPException(403, 'Not for you')
    return {'spell': 'shine', 'for': me['sub']}
