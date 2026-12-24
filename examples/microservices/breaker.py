import time


# A circuit breaker. After a few failures in a row it stops asking
# for a while, so a sick service gets time to recover.
class Breaker:
    def __init__(self, call, failures=3, rest=10, now=time.monotonic):
        self.call, self.failures, self.rest, self.now = call, failures, rest, now
        self.failed = 0
        self.rest_until = 0

    def __call__(self, *args):
        if self.now() < self.rest_until:
            raise ConnectionError('Resting, not asking')
        try:
            result = self.call(*args)
        except Exception:
            self.failed += 1
            if self.failed >= self.failures:
                self.rest_until = self.now() + self.rest
            raise
        self.failed = 0  # healthy again
        return result
