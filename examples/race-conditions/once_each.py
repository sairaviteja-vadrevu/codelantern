import threading


class Cache:
    """Loads each key once, even when many threads ask at the same moment."""

    def __init__(self, load):
        self.load = load
        self.saved = {}
        self.locks = {}
        self.guard = threading.Lock()  # protects the list of locks

    def get(self, key):
        with self.guard:  # very short, so nobody waits long
            lock = self.locks.setdefault(key, threading.Lock())
        with lock:  # only those who want the same key wait
            if key not in self.saved:
                self.saved[key] = self.load(key)
            return self.saved[key]
