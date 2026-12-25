import asyncio


async def send_letters(letters, most):
    flying = highest = 0
    room = asyncio.Semaphore(most)

    async def send(letter):
        nonlocal flying, highest
        async with room:
            flying += 1
            highest = max(highest, flying)
            await asyncio.sleep(0.02)  # the letter is in the air
            flying -= 1
        return letter.upper()

    answers = await asyncio.gather(*(send(x) for x in letters))
    return [answers, highest]
