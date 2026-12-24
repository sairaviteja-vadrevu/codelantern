import functools
import time

# Strategy: choose how to do something, and change it easily
sorters = {
    'cheapest': lambda item: item['price'],
    'name': lambda item: item['name'].lower(),
}


def show(items, by):
    return sorted(items, key=sorters[by])


# Adapter: a plug that makes somebody else's code fit yours.
# Their service has `dispatch_message(message)`. Your app says `send(to, text)`.
class MailAdapter:
    def __init__(self, theirs):
        self.theirs = theirs

    def send(self, to, text):
        self.theirs.dispatch_message({'to': to, 'body': text})


# Factory: one place that decides what to make
def make_storage(name):
    if name == 'memory':
        return {}
    raise ValueError(f'Unknown storage: {name}')


# Decorator: the same thing, with a little more around it.
# Python has a special sign for this one: @with_timer
def with_timer(fn):
    @functools.wraps(fn)
    def timed(*args, **kwargs):
        start = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            ms = (time.perf_counter() - start) * 1000
            print(f'{fn.__name__} took {ms:.0f} ms')
    return timed
