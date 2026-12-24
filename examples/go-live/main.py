from contextlib import asynccontextmanager

from fastapi import FastAPI


# Everything before `yield` runs at the start, everything after it at the end
@asynccontextmanager
async def lifespan(app):
    print('Open the database here', flush=True)
    yield
    print('The last requests are done. Close it here', flush=True)


app = FastAPI(lifespan=lifespan)


@app.get('/')
def home():
    return 'Hello'


@app.get('/health')
def health():
    return {'ok': True}
