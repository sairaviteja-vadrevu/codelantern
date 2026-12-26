import base64
import hashlib
import hmac
import json


def unpack(text):
    return base64.urlsafe_b64decode(text + '=' * (-len(text) % 4))


def read_badge(token, secret, now):
    head, body, seal = token.split('.')
    right = hmac.new(secret.encode(), f'{head}.{body}'.encode(), hashlib.sha256).digest()
    if not hmac.compare_digest(unpack(seal), right):
        return None
    facts = json.loads(unpack(body))
    return facts['sub'] if now < facts['exp'] else None
