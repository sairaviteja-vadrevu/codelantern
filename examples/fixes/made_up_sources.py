import re


def made_up_sources(answer, given):
    named = {int(n) for n in re.findall(r'\[(\d+)\]', answer)}
    return sorted(named - set(range(1, given + 1)))
