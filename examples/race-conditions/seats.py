import threading
import time


class Show:
    def __init__(self, seats):
        self.left = seats
        self.lock = threading.Lock()

    def buy_badly(self):
        if self.left > 0:         # two buyers can both read 1 here
            time.sleep(0.001)     # the payment
            self.left -= 1
            return True
        return False

    def buy(self):
        with self.lock:           # one buyer at a time
            if self.left == 0:
                return False
            self.left -= 1        # keep the seat first
        time.sleep(0.001)         # the slow payment, outside the lock
        return True


def rush(buy, buyers):
    """Everybody buys at the same moment. Returns how many got a seat."""
    got = []
    threads = [threading.Thread(target=lambda: got.append(buy())) for _ in range(buyers)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()
    return sum(got)


if __name__ == '__main__':
    print('Without a lock:', rush(Show(5).buy_badly, 50), 'tickets for 5 seats')
    print('With a lock:', rush(Show(5).buy, 50), 'tickets for 5 seats')
