import base64
import hashlib
import hmac
import time


def code_at(secret: str, step: int) -> str:
    """The six digits that an app such as Google Authenticator shows."""
    key = base64.b32decode(secret)
    digest = hmac.new(key, step.to_bytes(8, 'big'), hashlib.sha1).digest()
    start = digest[-1] & 15
    number = int.from_bytes(digest[start:start + 4], 'big') & 0x7FFFFFFF
    return f'{number % 1_000_000:06}'


def check(secret: str, typed: str, last_step: int = 0, now: float | None = None) -> int | None:
    """The step that fits, or None. Save it, so nobody can use the same code again."""
    current = int((now or time.time()) // 30)
    for step in (current - 1, current, current + 1):  # clocks are never quite right
        if step > last_step and hmac.compare_digest(code_at(secret, step).encode(), typed.encode()):
            return step
    return None
