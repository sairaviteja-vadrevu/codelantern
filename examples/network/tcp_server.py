import asyncio
import os


async def talk(reader, writer):
    # TCP delivers every letter in order, but it may cut the text anywhere.
    # `async for` collects the pieces until a whole line has arrived.
    async for line in reader:
        writer.write(b'You said: ' + line)
        await writer.drain()  # wait if the other side reads slowly
    writer.close()


async def main():
    port = int(os.environ.get('PORT', 4000))
    server = await asyncio.start_server(talk, '127.0.0.1', port)
    await server.serve_forever()


asyncio.run(main())
