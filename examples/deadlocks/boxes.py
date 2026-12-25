import threading


class Box:
    def __init__(self, number, coins):
        self.number = number
        self.coins = coins
        self.lock = threading.Lock()


def move(a, b, coins):
    if a is b:
        return  # the same lock twice would wait for itself
    # Everybody locks the smaller number first, whichever way the coins go
    first, second = sorted((a, b), key=lambda box: box.number)
    with first.lock, second.lock:
        if a.coins < coins:
            raise ValueError('Not enough coins')
        a.coins -= coins
        b.coins += coins


def move_or_give_up(a, b, coins, seconds=1):
    """When you cannot choose the order: do not wait for ever."""
    if not a.lock.acquire(timeout=seconds):
        return False
    try:
        if not b.lock.acquire(timeout=seconds):
            return False  # `finally` lets go of the first lock
        try:
            a.coins -= coins
            b.coins += coins
            return True
        finally:
            b.lock.release()
    finally:
        a.lock.release()
