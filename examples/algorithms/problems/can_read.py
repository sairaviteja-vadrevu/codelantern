def can_read(text, words):
    known = set(words)
    longest = max((len(w) for w in words), default=0)
    ok = [True]  # ok[5]: the first 5 letters can be read

    for end in range(1, len(text) + 1):
        starts = range(max(0, end - longest), end)
        ok.append(any(ok[start] and text[start:end] in known for start in starts))
    return ok[-1]
