import asyncio
import time


async def boil(name, seconds):
    # The sleep stands for any waiting: a request, a query, a file
    await asyncio.sleep(seconds)
    return f'{name} is ready'


async def one_by_one(jobs):
    return [await boil(name, seconds) for name, seconds in jobs]


async def together(jobs):
    return await asyncio.gather(*(boil(name, seconds) for name, seconds in jobs))


if __name__ == '__main__':
    jobs = [('Soup', 1), ('Tea', 1), ('Rice', 1)]
    for way in (one_by_one, together):
        began = time.perf_counter()
        done = asyncio.run(way(jobs))
        print(f'{way.__name__}: {time.perf_counter() - began:.1f} seconds', done)
