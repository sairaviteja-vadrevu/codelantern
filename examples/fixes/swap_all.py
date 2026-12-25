import asyncio


async def swap_all(boxes, swaps):
    locks = [asyncio.Lock() for _ in range(boxes)]
    done = 0

    async def swap(a, b):
        nonlocal done
        first, second = sorted((a, b))  # the smaller number first, for everybody
        async with locks[first]:
            await asyncio.sleep(0.02)  # walk to the other box
            async with locks[second]:
                done += 1

    await asyncio.gather(*(swap(a, b) for a, b in swaps))
    return done
