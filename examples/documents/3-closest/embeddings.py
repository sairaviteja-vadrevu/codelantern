# Turns texts into numbers, with a small free model on your computer
import os

import httpx

OLLAMA = os.environ.get('OLLAMA_URL', 'http://localhost:11434')


def embed(texts):
    numbers = []
    for start in range(0, len(texts), 64):  # a long document goes in small loads
        reply = httpx.post(f'{OLLAMA}/api/embed', timeout=120, json={
            'model': 'all-minilm', 'input': texts[start:start + 64]})
        reply.raise_for_status()
        numbers += reply.json()['embeddings']
    return numbers  # 384 numbers for each text
