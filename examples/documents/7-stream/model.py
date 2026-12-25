# The only file that knows which model answers
import json
import os

import anthropic
import httpx

# Set LOCAL_MODEL=qwen3 to use a free model on your own computer
LOCAL = os.environ.get('LOCAL_MODEL')
OLLAMA = os.environ.get('OLLAMA_URL', 'http://localhost:11434')


class NoAnswer(Exception):
    pass


# Gives the answer piece by piece, while the model is still writing
async def stream(rules, question):
    pieces = stream_local(rules, question) if LOCAL else stream_claude(rules, question)
    try:
        async for piece in pieces:
            yield piece
    # TypeError is how the package says that it found no key
    except (anthropic.AnthropicError, httpx.HTTPError, TypeError) as err:
        raise NoAnswer(str(err)) from err


async def stream_claude(rules, question):
    async with anthropic.AsyncAnthropic(timeout=60) as client, client.messages.stream(
        model='claude-opus-5-6',
        max_tokens=8000,
        output_config={'effort': 'low'},  # reading a page is not hard, so think less
        system=rules,
        messages=[{'role': 'user', 'content': question}],
    ) as reply:
        async for piece in reply.text_stream:
            yield piece
        end = await reply.get_final_message()
    if end.stop_reason != 'end_turn':  # cut off, or it did not want to answer
        raise NoAnswer(end.stop_reason)


async def stream_local(rules, question):
    body = {
        'model': LOCAL, 'think': False,
        'messages': [{'role': 'system', 'content': rules},
                     {'role': 'user', 'content': question}],
    }
    async with httpx.AsyncClient(timeout=120) as client:
        async with client.stream('POST', f'{OLLAMA}/api/chat', json=body) as reply:
            reply.raise_for_status()
            async for line in reply.aiter_lines():
                piece = json.loads(line)
                if 'error' in piece:
                    raise NoAnswer(piece['error'])
                yield piece['message']['content']
