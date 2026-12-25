"""Your server asks Claude, so the key never reaches the browser."""
import anthropic
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()
client = anthropic.AsyncAnthropic(timeout=60)


class Question(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


async def answer(text):
    try:
        async with client.messages.stream(
            model='claude-opus-5-6',
            max_tokens=2000,
            system='You answer questions about our shop, and nothing else.',
            messages=[{'role': 'user', 'content': text}],
        ) as stream:
            async for piece in stream.text_stream:
                yield piece
    except anthropic.APIError as error:
        print('Claude failed:', error)  # for you, not for the visitor
        yield '\nSorry, the helper is not available right now.'


@app.post('/ask')
async def ask(question: Question):
    return StreamingResponse(answer(question.text), media_type='text/plain')
