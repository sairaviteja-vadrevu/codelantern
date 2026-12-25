import asyncio


async def sell_seats(seats, buyers):
    left, sold = seats, 0
    lock = asyncio.Lock()

    async def buy():
        nonlocal left, sold
        async with lock:
            if left > 0:
                await asyncio.sleep(0)  # the payment
                left -= 1
                sold += 1

    await asyncio.gather(*(buy() for _ in range(buyers)))
    return [sold, left]
