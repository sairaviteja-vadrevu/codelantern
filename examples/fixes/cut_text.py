def cut_text(words, size, shared):
    parts, start = [], 0
    while start < len(words):
        parts.append(words[start:start + size])
        if start + size >= len(words):
            break
        start += size - shared
    return parts
