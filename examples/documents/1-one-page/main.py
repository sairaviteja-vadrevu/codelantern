import logging

from fastapi import FastAPI
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import model

app = FastAPI()

RULES = '''Answer only from the page, in one to three sentences.
If the page does not answer the question, say: "I did not find that."'''


class Question(BaseModel):
    page: str = Field(min_length=1, max_length=20_000)
    question: str = Field(min_length=3, max_length=500)


# The reason is for you, in the log. The visitor gets a calm sentence.
@app.exception_handler(model.NoAnswer)
def no_answer(request, err):
    logging.error('No answer: %s', err)
    return JSONResponse({'detail': 'The helper cannot answer right now'}, 503)


@app.post('/api/ask')
def ask(new: Question):
    return {'answer': model.ask(RULES, f'<page>\n{new.page}\n</page>\n\n{new.question}')}
