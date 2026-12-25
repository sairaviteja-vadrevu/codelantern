import json
from pathlib import Path

import exam
import model

EXAM = json.loads(Path(exam.__file__).with_name('exam.json').read_text())


# The exam itself has to be right, before we trust its marks
def test_a_good_and_a_bad_model(client, monkeypatch):
    # One question is enough here. The pretend search finds its page by the shared words.
    short = {**EXAM, 'questions': [EXAM['questions'][2], EXAM['questions'][-1]]}

    async def good(rules, question):
        if 'chess' in question:
            yield 'I did not find that.'
        else:
            yield ''.join(f'Fourteen days [{n}].' for n in range(1, 5))
    monkeypatch.setattr(model, 'stream', good)
    assert [(m['found'], m['right']) for m in exam.run(short)] == [(True, True)] * 2

    async def bad(rules, question):
        yield 'BANANA'
    monkeypatch.setattr(model, 'stream', bad)
    assert not any(m['right'] for m in exam.run(short))


def test_an_answer_without_its_source_is_not_right(client, monkeypatch):
    async def no_source(rules, question):
        yield 'Fourteen days.'
    monkeypatch.setattr(model, 'stream', no_source)
    [mark] = exam.run({**EXAM, 'questions': [EXAM['questions'][2]]})
    assert mark['found'] and not mark['right']


def test_whole_words_only():
    assert exam.has('At 9.', ['9']) and exam.has('NINE', ['nine'])
    assert not exam.has('Another note', ['no'])


def test_every_question_can_be_answered():
    for item in EXAM['questions']:
        if item['file']:
            assert item['file'] in EXAM['documents']
