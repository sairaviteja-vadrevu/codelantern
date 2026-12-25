import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor


def count_primes(start, stop):
    """Slow on purpose: nothing but thinking, no waiting."""
    return sum(n > 1 and all(n % d for d in range(2, int(n**0.5) + 1)) for n in range(start, stop))


def count(top, workers, pool_type):
    # Small pieces, so that nobody gets all the hard numbers
    step = max(1, top // (workers * 4))
    starts = range(0, top, step)
    stops = [min(s + step, top) for s in starts]
    with pool_type(max_workers=workers) as pool:
        return sum(pool.map(count_primes, starts, stops))


# Each new process reads this file again. Without this line,
# it would start new processes too, and Python stops with an error.
if __name__ == '__main__':
    for pool_type in (ThreadPoolExecutor, ProcessPoolExecutor):
        began = time.perf_counter()
        found = count(2_000_000, 4, pool_type)
        print(f'{pool_type.__name__}: {found} primes in {time.perf_counter() - began:.1f} seconds')
