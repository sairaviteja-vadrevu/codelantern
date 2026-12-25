import asyncio


async def ask(seconds):
    await asyncio.sleep(seconds)
    return 'answer'


async def wait_for_answers(seconds, patience):
    async def one(s):
        try:
            async with asyncio.timeout(patience):
                return await ask(s)
        except TimeoutError:
            return 'late'

    return await asyncio.gather(*(one(s) for s in seconds))
