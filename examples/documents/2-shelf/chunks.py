import re
import textwrap


# Cuts a long text into parts of a few paragraphs
def cut(text, most=800):
    part = ''
    for piece in pieces(text, most):
        if part and len(part) + 2 + len(piece) > most:
            yield part
            part = ''
        part = f'{part}\n\n{piece}'.strip()
    if part:
        yield part


# One paragraph at a time. A giant one is cut between two words.
def pieces(text, most):
    for paragraph in re.split(r'\n\s*\n', text):
        paragraph = paragraph.strip()
        if len(paragraph) > most:
            yield from textwrap.wrap(paragraph, most)
        elif paragraph:
            yield paragraph
