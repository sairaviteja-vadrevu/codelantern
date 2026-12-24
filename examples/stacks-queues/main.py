import time

from fastapi import FastAPI
from pydantic import BaseModel, Field

from jobs import Jobs


def send_email(address):
    time.sleep(0.2)  # pretend that sending takes a while
    print('Sent to', address, flush=True)


app = FastAPI()
emails = Jobs(send_email)


class Welcome(BaseModel):
    email: str = Field(pattern=r'^\S+@\S+$')


@app.post('/welcome', status_code=202)  # 202: I have it, and I will do it soon
def welcome(new: Welcome):
    emails.add(new.email)
    return {'ok': True}
