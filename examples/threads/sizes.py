from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen


def size(url):
    # While it waits for the network, a thread lets go of the GIL
    with urlopen(url, timeout=5) as page:
        return len(page.read())


def sizes(urls, workers=8):
    # Eight threads share the work. `map` keeps the order.
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(size, urls))


if __name__ == '__main__':
    print(sizes(['https://example.com', 'https://www.python.org']))
