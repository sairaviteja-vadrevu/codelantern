import logging
import time

from redis import RedisError, ResponseError

from cache import redis
from db import pool

NEW, SAVING = 'clicks:new', 'clicks:saving'


# Adds one in Redis. That takes less than a millisecond.
def count(code):
    try:
        redis.hincrby(NEW, code, 1)
    except RedisError as err:
        # Losing a click is fine. Losing a visitor is not.
        logging.warning('Click not counted: %s', err)


# Moves all the counts into the database, in one go
def save():
    # Put them aside first, so new clicks start a fresh list.
    # If the last try failed, its list is still here. Then finish that one.
    if not redis.exists(SAVING):
        try:
            redis.rename(NEW, SAVING)
        except ResponseError:
            return 0  # no clicks since last time
    counts = redis.hgetall(SAVING)
    with pool.connection() as db:
        db.cursor().executemany(
            'UPDATE links SET clicks = clicks + %s WHERE code = %s',
            [(int(n), code) for code, n in counts.items()],
        )
    redis.delete(SAVING)
    return len(counts)


# Run it with: python clicks.py
if __name__ == '__main__':
    pool.open()
    while True:
        try:
            save()
        except Exception:
            logging.exception('Clicks not saved, trying again')
        time.sleep(1)
