from html import escape


def show_note(text):
    return '<p>' + escape(text) + '</p>'
