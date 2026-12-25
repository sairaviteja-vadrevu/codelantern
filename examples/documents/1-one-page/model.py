# The only file that knows which model answers
import os

import anthropic
import httpx

# Set LOCAL_MODEL=qwen3 to use a free model on your own computer
LOCAL = os.environ.get('LOCAL_MODEL')
OLLAMA = os.environ.get('OLLAMA_URL', 'http://localhost:11434')


class NoAnswer(Exception):
    pass


def ask(rules, question):
    try:
        return ask_local(rules, question) if LOCAL else ask_claude(rules, question)
    # TypeError is how the package says that it found no key
    except (anthropic.AnthropicError, httpx.HTTPError, TypeError) as err:
        raise NoAnswer(str(err)) from err


def ask_claude(rules, question):
    reply = anthropic.Anthropic(timeout=60).messages.create(  # it finds your key by itself
        model='claude-opus-5-6',
        max_tokens=8000,
        output_config={'effort': 'low'},  # reading a page is not hard, so think less
        system=rules,
        messages=[{'role': 'user', 'content': question}],
    )
    if reply.stop_reason != 'end_turn':  # cut off, or it did not want to answer
        raise NoAnswer(reply.stop_reason)
    return ''.join(block.text for block in reply.content if block.type == 'text')


def ask_local(rules, question):
    reply = httpx.post(f'{OLLAMA}/api/chat', timeout=120, json={
        'model': LOCAL, 'stream': False, 'think': False,
        'messages': [{'role': 'system', 'content': rules},
                     {'role': 'user', 'content': question}],
    })
    reply.raise_for_status()
    return reply.json()['message']['content']
