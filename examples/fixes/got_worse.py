def got_worse(before, after):
    return [i for i, (old, new) in enumerate(zip(before, after)) if old and not new]
