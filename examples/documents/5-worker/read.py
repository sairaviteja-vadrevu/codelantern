# Takes the text out of a file, page by page
from io import BytesIO

from pypdf import PdfReader


class Unreadable(Exception):
    pass


def pages(name, data):
    if name.lower().endswith('.pdf'):
        found = from_pdf(data)
    else:
        try:
            found = [(None, data.decode())]
        except UnicodeDecodeError:
            raise Unreadable('This is not a text file')
    # PostgreSQL cannot keep the sign \0, and some files have it
    found = [(page, text.replace('\0', '')) for page, text in found]
    found = [(page, text) for page, text in found if text.strip()]
    if not found:
        raise Unreadable('There is no text in this file')  # a scan is only a picture
    return found


def from_pdf(data):
    try:
        reader = PdfReader(BytesIO(data))
        return [(n, page.extract_text()) for n, page in enumerate(reader.pages, 1)]
    except Exception as err:  # broken files fail in many ways
        raise Unreadable('This PDF cannot be opened') from err
