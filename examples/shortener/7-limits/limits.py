import logging
import time

from fastapi import HTTPException, Request
from redis import RedisError

from cache import redis


# At most `most` times in each part of `seconds`, counted in Redis,
# so that all servers count together
def limit(what, who, most, seconds):
    now = time.time()
    key = f'limit:{what}:{who}:{int(now // seconds)}'
    try:
        with redis.pipeline(transaction=True) as both:
            count, _ = both.incr(key).expire(key, seconds).execute()
    except RedisError as err:
        logging.warning('Cannot count, letting them in: %s', err)
        return
    if count > most:
        wait = int(seconds - now % seconds) + 1
        raise HTTPException(
            429, 'Too many tries. Please wait a moment.', headers={'Retry-After': str(wait)})


def address(request: Request):
    return request.client.host
