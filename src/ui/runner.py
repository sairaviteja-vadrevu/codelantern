"""Runs a reader's Python answer against the examples. The browser loads this file into Pyodide."""
import asyncio
import builtins
import inspect
import json
import sys
import traceback


STUCK = 2  # seconds


def short(text):
    return text if len(text) <= 140 else text[:140] + '…'


class Printed:
    """Keeps the first lines a reader prints, and forgets the rest."""

    def __init__(self):
        self.text = ''

    def write(self, text):
        if len(self.text) < 4000:
            self.text += text
        return len(text)

    def flush(self):
        pass

    def lines(self):
        return [short(line) for line in self.text.splitlines()[:12]]


def explain(error):
    """One line a reader can act on: where it went wrong, and what Python said."""
    said = str(error).split('\n')[0]
    if isinstance(error, SyntaxError):
        line, said = error.lineno, error.msg
    else:
        own = [f.lineno for f in traceback.extract_tb(error.__traceback__) if f.filename == 'answer.py']
        line = own[-1] if own else None
    name = type(error).__name__
    if isinstance(error, RecursionError):
        said = 'the function called itself too many times. Does it always stop? If it does, try a list and a loop instead.'
    return (f'Line {line}. ' if line else '') + (f'{name}: {said}' if said else name)


async def check(code, name, cases, send):
    """Calls send(json) once for each example, then once with 'done'."""

    def reply(**message):
        send(json.dumps(message))

    printed, screen, i = Printed(), sys.stdout, -1
    sys.stdout = printed
    try:
        space = {'__name__': 'answer', '__builtins__': builtins}
        exec(compile(code, 'answer.py', 'exec'), space)
        solve = space.get(name)
        if not callable(solve):
            reply(type='error', i=i, message=f'There is no function called {name}. Keep that name so it can be tested.', logs=printed.lines())
            return
        for i, case in enumerate(json.loads(cases)):
            sys.stdout = printed = Printed()
            got = solve(*case['args'])
            if inspect.isawaitable(got):
                try:
                    async with asyncio.timeout(STUCK) as limit:
                        got = await got
                except TimeoutError:
                    if not limit.expired():
                        raise
                    reply(type='error', i=i, stuck=True, message=f'Still waiting after {STUCK} seconds. Does somebody wait for something that never comes?', logs=printed.lines())
                    return
            got = repr(got)
            reply(type='case', i=i, ok=got == repr(case['want']), got=short(got), logs=printed.lines())
    except BaseException as error:  # also exit() and the like
        reply(type='error', i=i, message=explain(error), logs=printed.lines())
    finally:
        sys.stdout = screen
        reply(type='done')
