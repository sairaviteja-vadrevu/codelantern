# A tiny hash map, to see how the real one works. In your app, use dict.
class HashMap:
    def __init__(self):
        self.buckets = [[] for _ in range(8)]
        self.size = 0

    # Turn the name into a hook number
    def _hook(self, key):
        total = 0
        for letter in key:
            total = (total * 31 + ord(letter)) % 1_000_003
        return self.buckets[total % len(self.buckets)]

    def get(self, key):
        # Two names can share a hook, so check the name as well
        for name, value in self._hook(key):
            if name == key:
                return value
        return None

    def set(self, key, value):
        hook = self._hook(key)
        for i, (name, _) in enumerate(hook):
            if name == key:
                hook[i] = (key, value)
                return
        hook.append((key, value))
        self.size += 1
        if self.size > len(self.buckets):
            self._grow()

    # Too many cloaks for the hooks? Double the hooks and hang everything again.
    def _grow(self):
        entries = [entry for hook in self.buckets for entry in hook]
        self.buckets = [[] for _ in range(len(self.buckets) * 2)]
        for key, value in entries:
            self._hook(key).append((key, value))
