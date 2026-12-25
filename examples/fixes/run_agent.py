def run_agent(replies, rounds):
    used = []
    for kind, text in replies[:rounds]:
        if kind == 'say':
            return [text, used]
        used.append(text)
    return ['Stopped', used]
