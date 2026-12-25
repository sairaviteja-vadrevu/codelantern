"""The same idea with a free model on your own computer. No key, no bill."""
import json
import os

import httpx

URL = os.environ.get('OLLAMA_URL', 'http://localhost:11434')


def ask(question, model='qwen3'):
    body = {
        'model': model,
        'think': False,
        'messages': [{'role': 'user', 'content': question}],
    }
    with httpx.stream('POST', f'{URL}/api/chat', json=body, timeout=120) as r:
        r.raise_for_status()
        for line in r.iter_lines():
            yield json.loads(line)['message']['content']


if __name__ == '__main__':
    for piece in ask('What does a load balancer do? One sentence.'):
        print(piece, end='', flush=True)
    print()
