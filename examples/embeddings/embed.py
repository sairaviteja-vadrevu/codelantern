"""Turns texts into numbers, with a small free model on your computer."""
import os

import httpx

URL = os.environ.get('OLLAMA_URL', 'http://localhost:11434')


def embed(texts):
    r = httpx.post(f'{URL}/api/embed', timeout=60,
                   json={'model': 'all-minilm', 'input': texts})
    r.raise_for_status()
    return r.json()['embeddings']  # 384 numbers for each text
