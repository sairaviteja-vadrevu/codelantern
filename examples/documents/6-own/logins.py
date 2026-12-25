import hashlib
import os
import secrets
from typing import Annotated

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from pydantic import BaseModel, Field

from db import pool

router = APIRouter(prefix='/api')
hasher = PasswordHasher()  # slow on purpose
NOBODY = hasher.hash('nobody has this password')
WEEK = 7 * 24 * 60 * 60

Badge = Annotated[str | None, Cookie()]


class Person(BaseModel):
    name: str = Field(min_length=2, max_length=40, pattern=r'^[a-z0-9_]+$')
    password: str = Field(min_length=10, max_length=200)


# The database keeps only a hash of the badge.
# Somebody who steals the table still cannot log in with it.
def badge_hash(badge: str) -> str:
    return hashlib.sha256(badge.encode()).hexdigest()


@router.post('/signup', status_code=201)
def sign_up(person: Person):
    with pool.connection() as db:
        made = db.execute(
            'INSERT INTO users (name, password) VALUES (%s, %s) ON CONFLICT DO NOTHING',
            (person.name, hasher.hash(person.password)),
        )
    if not made.rowcount:
        raise HTTPException(409, 'This name is taken')
    return {'name': person.name}


@router.post('/login')
def log_in(person: Person, response: Response):
    with pool.connection() as db:
        user = db.execute('SELECT * FROM users WHERE name = %s', (person.name,)).fetchone()
    try:
        # Check something even for an unknown name, so the time gives nothing away
        hasher.verify(user['password'] if user else NOBODY, person.password)
    except VerifyMismatchError:
        user = None
    if not user:
        raise HTTPException(401, 'Wrong name or password')

    badge = secrets.token_urlsafe(32)
    with pool.connection() as db:
        db.execute('DELETE FROM sessions WHERE ends_at < now()')  # tidy up old ones
        db.execute(
            '''INSERT INTO sessions (badge_hash, user_id, ends_at)
               VALUES (%s, %s, now() + interval '7 days')''',
            (badge_hash(badge), user['id']),
        )
    response.set_cookie(
        'badge', badge, max_age=WEEK, httponly=True, samesite='lax',
        secure=os.environ.get('APP_ENV') == 'production',
    )
    return {'name': user['name']}


@router.post('/logout', status_code=204)
def log_out(response: Response, badge: Badge = None):
    with pool.connection() as db:
        db.execute('DELETE FROM sessions WHERE badge_hash = %s', (badge_hash(badge or ''),))
    response.delete_cookie('badge')


# Put `user: User` in a function, and only people with a badge get in
def logged_in(badge: Badge = None):
    with pool.connection() as db:
        user = db.execute(
            '''SELECT u.id, u.name FROM sessions s JOIN users u ON u.id = s.user_id
               WHERE s.badge_hash = %s AND s.ends_at > now()''',
            (badge_hash(badge or ''),),
        ).fetchone()
    if not user:
        raise HTTPException(401, 'Log in first')
    return user


User = Annotated[dict, Depends(logged_in)]
