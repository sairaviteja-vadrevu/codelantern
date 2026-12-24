import asyncio
import os

from websockets.asyncio.server import broadcast, serve


async def chat(socket):
    # This loop ends by itself when the visitor leaves
    async for message in socket:
        # Pass it on to everyone who is still connected
        broadcast(server.connections, str(message)[:500])


async def main():
    global server
    port = int(os.environ.get('PORT', 3000))
    async with serve(chat, '', port, max_size=10_000) as server:
        await server.serve_forever()


asyncio.run(main())
