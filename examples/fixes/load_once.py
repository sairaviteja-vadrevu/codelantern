import asyncio


async def load_once(names):
    saved, trips = {}, []

    async def load(name):
        trips.append(name)
        await asyncio.sleep(0.03)  # a slow walk to the cellar
        return name.upper()

    async def get(name):
        if name not in saved:
            # Save the walk itself. There is no `await` between looking and saving.
            saved[name] = asyncio.create_task(load(name))
        return await saved[name]

    got = await asyncio.gather(*(get(n) for n in names))
    return [got, len(trips)]
