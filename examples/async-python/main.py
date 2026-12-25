import asyncio
import hashlib

from fastapi import FastAPI, HTTPException

app = FastAPI()


def slow_hash(text: str) -> str:
    """Normal code that takes a moment, and knows nothing of `await`."""
    return hashlib.pbkdf2_hmac('sha256', text.encode(), b'salt', 1_000_000).hex()


@app.get('/hash/{text}')
async def make_hash(text: str):
    # Another thread does it, and this one goes on answering people
    return {'hash': await asyncio.to_thread(slow_hash, text)}


async def ask_partner(seconds: float):
    await asyncio.sleep(seconds)
    return {'price': 20}


@app.get('/price')
async def price(seconds: float = 0.1):
    try:
        async with asyncio.timeout(0.5):  # never wait for ever
            return await ask_partner(seconds)
    except TimeoutError:
        raise HTTPException(504, 'Our partner is too slow right now')
