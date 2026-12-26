import hashlib
import os
import secrets
import threading
import time

import jwt

SECRET = os.environ['JWT_SECRET']  # long and random, and never in Git
US, API = 'moonwell', 'moonwell-api'
QUARTER_HOUR, MONTH = 15 * 60, 30 * 24 * 60 * 60

# Use a database in a real app. We keep only a hash, so a stolen list is useless.
tickets = {}  # hash: who it is for, which login it belongs to, and if it was used
lock = threading.Lock()


def make_access(user):
    now = int(time.time())
    facts = {'sub': user['name'], 'role': user['role'], 'iss': US, 'aud': API, 'iat': now, 'exp': now + QUARTER_HOUR}
    return jwt.encode(facts, SECRET, algorithm='HS256')


def read_access(token):
    # We say which algorithm is allowed. Never let the token decide that.
    return jwt.decode(token, SECRET, algorithms=['HS256'], issuer=US, audience=API, options={'require': ['exp', 'sub']})


def dust(ticket):
    return hashlib.sha256(ticket.encode()).hexdigest()


def new_ticket(user, login=None):
    ticket = secrets.token_urlsafe(32)
    tickets[dust(ticket)] = {'user': user, 'login': login or secrets.token_hex(8), 'until': time.time() + MONTH, 'used': False}
    return ticket


def end_login(login):
    for key in [k for k, t in tickets.items() if t['login'] == login]:
        del tickets[key]


def use_ticket(ticket):
    """A ticket works once. Gives back the user and the next ticket, or None."""
    with lock:
        found = tickets.get(dust(ticket))
        if not found or found['until'] < time.time():
            return None
        if found['used']:  # somebody has a copy, so nobody may go on
            end_login(found['login'])
            return None
        found['used'] = True
        return found['user'], new_ticket(found['user'], found['login'])


def log_out(ticket):
    with lock:
        found = tickets.get(dust(ticket))
        if found:
            end_login(found['login'])
