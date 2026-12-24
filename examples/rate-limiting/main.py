import time

from fastapi import Depends, FastAPI, HTTPException, Request
from pydantic import BaseModel

app = FastAPI()


class Limit:
    """Counts per minute on the clock, in this server's memory."""

    def __init__(self, limit, seconds):
        self.limit, self.seconds = limit, seconds
        self.part, self.counts = None, {}

    def check(self, caller, add=1):
        now = time.time()
        if self.part != now // self.seconds:  # a new minute: start again
            self.part, self.counts = now // self.seconds, {}
        if self.counts.get(caller, 0) >= self.limit:
            wait = int(self.seconds - now % self.seconds) + 1
            raise HTTPException(
                429, 'Too many requests. Please wait a moment.',
                headers={'Retry-After': str(wait)},
            )
        self.counts[caller] = self.counts.get(caller, 0) + add


everybody = Limit(100, seconds=60)
wrong_logins = Limit(5, seconds=15 * 60)


# Everybody: 100 requests a minute.
# `async def` runs one at a time, so two requests cannot count at once.
async def polite(request: Request):
    everybody.check(request.client.host)


@app.get('/api/stars', dependencies=[Depends(polite)])
def stars():
    return ['Vega', 'Altair']


class LoginForm(BaseModel):
    name: str
    password: str


# Login: 5 wrong tries in 15 minutes, for each address and name together
@app.post('/login')
async def login(form: LoginForm, request: Request):
    caller = (request.client.host, form.name.lower())
    wrong_logins.check(caller, add=0)  # only look
    # Your real password check goes here
    if form.password != 'letters-with-wings':
        wrong_logins.check(caller)  # only wrong tries count
        raise HTTPException(401, 'Wrong name or password')
    return {'ok': True}
