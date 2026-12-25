import threading


class SafeBox:
    """A money box that many threads may use."""

    def __init__(self):
        self.coins = 0
        self.lock = threading.Lock()

    def add(self, coins):
        with self.lock:
            self._add(coins)

    def add_all(self, many):
        with self.lock:
            for coins in many:
                self._add(coins)  # not self.add: that would wait for our own lock

    def _add(self, coins):
        """Only call this while you hold the lock."""
        self.coins += coins
