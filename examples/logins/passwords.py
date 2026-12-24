from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

# Slow on purpose, and it adds a salt by itself
hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return hasher.hash(password)


def matches(password: str, saved: str) -> bool:
    try:
        return hasher.verify(saved, password)
    except VerifyMismatchError:
        return False
