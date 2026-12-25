import asyncio


async def boil(seconds):
    await asyncio.sleep(seconds)
    return seconds


async def boil_all(waits):
    return await asyncio.gather(*(boil(w) for w in waits))
