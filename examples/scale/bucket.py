import time


# Each caller has a bucket of tokens. A request costs one,
# and the bucket slowly fills up again.
class RateLimiter:
    def __init__(self, size, per_second, now=time.monotonic):
        self.size, self.per_second, self.now = size, per_second, now
        self.buckets = {}  # caller: (tokens, time)

    def allow(self, caller):
        now = self.now()
        tokens, before = self.buckets.get(caller, (self.size, now))

        # Add what has dripped in since last time, but never overfill
        tokens = min(self.size, tokens + (now - before) * self.per_second)
        ok = tokens >= 1
        self.buckets[caller] = (tokens - 1 if ok else tokens, now)
        return ok
