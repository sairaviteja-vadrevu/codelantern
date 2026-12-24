import logging
import os

from redis import Redis, RedisError
from redis.backoff import NoBackoff
from redis.retry import Retry

FIVE_MINUTES = 5 * 60


# A slow cache is no help. So give up quickly, and do not try again.
def connect(url):
    return Redis.from_url(
        url, decode_responses=True, retry=Retry(NoBackoff(), 0),
        socket_timeout=0.2, socket_connect_timeout=0.2,
    )


redis = connect(os.environ.get('REDIS_URL', 'redis://localhost:6379/0'))


# Look on the shelf first. If it is not there, ask `find` and leave a copy.
def remember(code, find):
    key = f'link:{code}'
    try:
        if copy := redis.get(key):
            return copy
    except RedisError as err:
        logging.warning('Redis is down, asking the database: %s', err)
        return find(code)

    url = find(code)
    if url:
        try:
            redis.set(key, url, ex=FIVE_MINUTES)
        except RedisError:
            pass  # no copy this time
    return url


def forget(code):
    try:
        redis.delete(f'link:{code}')
    except RedisError as err:
        logging.warning('Could not forget %s: %s', code, err)
