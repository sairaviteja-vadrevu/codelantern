"""Cuts a long text into parts, and never in the middle of a paragraph."""


def chunks(text, most=1200):
    part = ''
    for paragraph in text.split('\n\n'):
        if part and len(part) + len(paragraph) > most:
            yield part
            part = ''
        part = f'{part}\n\n{paragraph}'.strip()
    if part:
        yield part
