import logging
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

import answers
import library
import logins
import model
from db import create_tables, pool
from logins import User

MOST = 10_000_000  # bytes


@asynccontextmanager
async def lifespan(app):
    pool.open()
    create_tables()
    yield  # the app runs here
    pool.close()


app = FastAPI(lifespan=lifespan)
app.include_router(logins.router)


# The reason is for you, in the log. The visitor gets a calm sentence.
@app.exception_handler(model.NoAnswer)
def no_answer(request, err):
    logging.error('No answer: %s', err)
    return JSONResponse({'detail': 'The helper cannot answer right now'}, 503)


# The same calm words when the embedding model is not running
@app.exception_handler(httpx.HTTPError)
def no_embedding(request, err):
    return no_answer(request, err)


# 202 means: I have it, and the work is still to come
@app.post('/api/documents', status_code=202)
def upload(file: UploadFile, user: User):
    name = file.filename or ''
    if not name.lower().endswith(('.md', '.txt', '.pdf')):
        raise HTTPException(415, 'Only .md, .txt and .pdf files, please')
    data = file.file.read(MOST + 1)
    if len(data) > MOST:
        raise HTTPException(413, 'This file is too big')
    return library.add(user['id'], name, data)


@app.get('/api/documents')
def documents(user: User):
    return library.everything(user['id'])


@app.delete('/api/documents/{doc_id}', status_code=204)
def remove(doc_id: int, user: User):
    if not library.remove(user['id'], doc_id):
        raise HTTPException(404, 'You have no such document')


# Only for us, to see what the search finds
@app.get('/api/search')
def search(q: str, user: User):
    return library.search(user['id'], q)


class Question(BaseModel):
    question: str = Field(min_length=3, max_length=500)


@app.post('/api/ask')
def ask(new: Question, user: User):
    return answers.answer(new.question, library.search(user['id'], new.question))
