import base64
import hashlib
import hmac
import json
import time


def pack(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()


def unpack(text: str) -> bytes:
    return base64.urlsafe_b64decode(text + '=' * (-len(text) % 4))


def seal(text: str, secret: str) -> bytes:
    return hmac.new(secret.encode(), text.encode(), hashlib.sha256).digest()


def sign(facts: dict, secret: str) -> str:
    head = pack(json.dumps({'alg': 'HS256', 'typ': 'JWT'}).encode())
    body = pack(json.dumps(facts).encode())
    return f'{head}.{body}.{pack(seal(f"{head}.{body}", secret))}'


def check(token: str, secret: str, now: float | None = None) -> dict | None:
    try:
        head, body, sent = token.split('.')
        if json.loads(unpack(head))['alg'] != 'HS256':
            return None
        if not hmac.compare_digest(unpack(sent), seal(f'{head}.{body}', secret)):
            return None
        facts = json.loads(unpack(body))
        return facts if facts['exp'] > (now or time.time()) else None
    except (ValueError, KeyError, TypeError):
        return None  # not even a token
