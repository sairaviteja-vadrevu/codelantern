from collections import OrderedDict


# An OrderedDict remembers the order things were added.
# So the first key is always the one used longest ago.
class LRUCache:
    def __init__(self, limit):
        self.limit = limit
        self.items = OrderedDict()

    def get(self, key):
        if key not in self.items:
            return None
        self.items.move_to_end(key)  # now it is the newest
        return self.items[key]

    def set(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.limit:
            self.items.popitem(last=False)  # drop the oldest
