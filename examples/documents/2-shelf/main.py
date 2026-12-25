import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import library
import model
from db import create_tables, pool

RULES = '''Answer only from the page, in one to three sentences.
If the page does not answer the question, say: "I did not find that."'''
MOST = 2_000_000  # bytes


@asynccontextmanager
async def lifespan(app):
    pool.open()
    create_tables()
    yield  # the app runs here
    pool.close()


app = FastAPI(lifespan=lifespan)


# The reason is for you, in the log. The visitor gets a calm sentence.
@app.exception_handler(model.NoAnswer)
def no_answer(request, err):
    logging.error('No answer: %s', err)
    return JSONResponse({'detail': 'The helper cannot answer right now'}, 503)


@app.post('/api/documents', status_code=201)
def upload(file: UploadFile):
    data = file.file.read(MOST + 1)
    if len(data) > MOST:
        raise HTTPException(413, 'This file is too big')
    try:
        text = data.decode()
    except UnicodeDecodeError:
        raise HTTPException(415, 'Only text files, please')
    if not text.strip() or '\0' in text:
        raise HTTPException(422, 'There is no text in this file')
    return library.add(file.filename, text)


@app.get('/api/documents')
def documents():
    return library.everything()


@app.delete('/api/documents/{doc_id}', status_code=204)
def remove(doc_id: int):
    if not library.remove(doc_id):
        raise HTTPException(404, 'You have no such document')


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    document: int


@app.post('/api/ask')
def ask(new: Question):
    page = library.read(new.document)
    if not page:
        raise HTTPException(404, 'You have no such document')
    return {'answer': model.ask(RULES, f'<page>\n{page}\n</page>\n\n{new.question}')}
