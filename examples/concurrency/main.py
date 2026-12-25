import asyncio
import time

from fastapi import FastAPI

app = FastAPI()


# Wrong: one thread serves every `async def`, and time.sleep holds it.
# Nobody else gets an answer until this one is done.
@app.get('/stuck')
async def stuck():
    time.sleep(0.3)
    return {'ok': True}


# Right: FastAPI runs a plain `def` on another thread
@app.get('/thread')
def thread():
    time.sleep(0.3)
    return {'ok': True}


# Right: `await` lets others go on while this one waits
@app.get('/wait')
async def wait():
    await asyncio.sleep(0.3)
    return {'ok': True}
