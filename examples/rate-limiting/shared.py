# With many servers, they must all count in one place. Here that is Redis.
import math
import time


def shared_limit(redis, limit, seconds):
    def check(caller, now=None):
        now = time.time() if now is None else now
        part = int(now // seconds)  # a new count every minute
        key = f'limit:{caller}:{part}'

        # Both commands go together, so a key never stays forever
        with redis.pipeline(transaction=True) as both:
            count, _ = both.incr(key).expire(key, seconds).execute()

        return {
            'ok': count <= limit,
            'left': max(0, limit - count),
            'retry_after': math.ceil((part + 1) * seconds - now),
        }
    return check
