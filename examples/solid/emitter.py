from collections import defaultdict


# The observer pattern: "tell me when it happens"
class Emitter:
    def __init__(self):
        self.listeners = defaultdict(list)

    def on(self, event, fn):
        self.listeners[event].append(fn)
        return lambda: self.listeners[event].remove(fn)  # call this to stop

    def emit(self, event, *args):
        # A copy, so that a listener may remove itself while we go through them
        for fn in list(self.listeners[event]):
            fn(*args)
