import time
from collections import defaultdict, deque


# At most `limit` requests in any `seconds`, for each caller
class SlidingLimit:
    def __init__(self, limit, seconds):
        self.limit, self.seconds = limit, seconds
        self.times = defaultdict(deque)

    def allow(self, caller, now=None):
        now = time.time() if now is None else now
        times = self.times[caller]
        # Drop the requests that have left the window
        while times and times[0] <= now - self.seconds:
            times.popleft()
        if len(times) >= self.limit:
            return False
        times.append(now)
        return True
