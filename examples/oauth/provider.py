import base64
import hashlib
import hmac
import os
import secrets
from functools import cache
from urllib.parse import urlencode

import httpx
import jwt

ISSUER = os.environ.get('OIDC_ISSUER', 'https://accounts.google.com')
CLIENT_ID, CLIENT_SECRET = os.environ['CLIENT_ID'], os.environ['CLIENT_SECRET']
CALLBACK = os.environ.get('SITE', 'http://localhost:8000') + '/callback'


@cache
def about():
    """Google writes down all its addresses in one place. So do most others."""
    return httpx.get(f'{ISSUER}/.well-known/openid-configuration').raise_for_status().json()


@cache
def public_keys():
    return jwt.PyJWKClient(about()['jwks_uri'])


def begin():
    """Where to send the browser, and what we must remember until it comes back."""
    saved = {name: secrets.token_urlsafe(32) for name in ('state', 'nonce', 'verifier')}
    digest = hashlib.sha256(saved['verifier'].encode()).digest()
    query = urlencode({
        'client_id': CLIENT_ID, 'redirect_uri': CALLBACK, 'response_type': 'code',
        'scope': 'openid email profile',  # ask for no more than you need
        'state': saved['state'], 'nonce': saved['nonce'],
        'code_challenge': base64.urlsafe_b64encode(digest).rstrip(b'=').decode(), 'code_challenge_method': 'S256',
    })
    return f"{about()['authorization_endpoint']}?{query}", saved


def finish(code, state, saved):
    """Swaps the code for a signed note about the person. Raises ValueError if anything is odd."""
    if not hmac.compare_digest(state.encode(), saved['state'].encode()):
        raise ValueError('This answer belongs to another login')
    # From our server to theirs. The browser never sees the secret.
    reply = httpx.post(about()['token_endpoint'], data={
        'grant_type': 'authorization_code', 'code': code, 'redirect_uri': CALLBACK,
        'client_id': CLIENT_ID, 'client_secret': CLIENT_SECRET, 'code_verifier': saved['verifier'],
    })
    if reply.status_code != 200:
        raise ValueError('The code was not accepted')
    note = reply.json()['id_token']
    try:
        who = jwt.decode(
            note, public_keys().get_signing_key_from_jwt(note), algorithms=['RS256'],
            audience=CLIENT_ID, issuer=about()['issuer'], leeway=10, options={'require': ['exp', 'sub', 'nonce']},
        )
    except jwt.PyJWTError as err:
        raise ValueError('The note is not genuine') from err
    if not hmac.compare_digest(who['nonce'].encode(), saved['nonce'].encode()):
        raise ValueError('This note belongs to another login')
    return who
