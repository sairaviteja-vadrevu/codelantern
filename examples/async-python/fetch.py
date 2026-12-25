import asyncio

import httpx


async def fetch_all(client, urls, most=5):
    room = asyncio.Semaphore(most)  # at most this many at the same time

    async def fetch(url):
        async with room:
            try:
                r = await client.get(url)
                r.raise_for_status()
                return {'url': url, 'data': r.json()}
            except (httpx.HTTPError, ValueError) as error:
                # One bad answer must not cost us the good ones
                return {'url': url, 'error': type(error).__name__}

    return await asyncio.gather(*(fetch(u) for u in urls))


async def main():
    urls = [f'https://jsonplaceholder.typicode.com/users/{n}' for n in range(1, 11)]
    # One client for all, so that connections are used again
    async with httpx.AsyncClient(timeout=5) as client:
        for row in await fetch_all(client, urls):
            print(row['url'], row.get('error', 'ok'))


if __name__ == '__main__':
    asyncio.run(main())
