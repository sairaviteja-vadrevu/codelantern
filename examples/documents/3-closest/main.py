import logging
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import library
import model
from db import create_tables, pool

RULES = '''Answer only from the pages, in one to three sentences.
If they do not answer the question, say: "I did not find that."'''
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


# The same calm words when the embedding model is not running
@app.exception_handler(httpx.HTTPError)
def no_embedding(request, err):
    return no_answer(request, err)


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


# Only for us, to see what the search finds
@app.get('/api/search')
def search(q: str):
    return library.search(q)


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=500)


@app.post('/api/ask')
def ask(new: Question):
    pages = '\n'.join(f'<page>\n{part["text"]}\n</page>' for part in library.search(new.question))
    return {'answer': model.ask(RULES, f'{pages}\n\n{new.question}')}
