"""What will this cost? Count before you send."""
import sys

import anthropic

MODEL = 'claude-opus-5-6'
# Dollars for a million tokens, in December 2026. Look up today's price
PRICE_IN, PRICE_OUT = 4.00, 20.00

client = anthropic.Anthropic()


def count(text):
    return client.messages.count_tokens(
        model=MODEL, messages=[{'role': 'user', 'content': text}],
    ).input_tokens


def price(tokens_in, tokens_out):
    return (tokens_in * PRICE_IN + tokens_out * PRICE_OUT) / 1_000_000


if __name__ == '__main__':
    tokens = count(open(sys.argv[1]).read())
    print(f'{tokens:,} tokens')
    print(f'With an answer of 500 tokens: ${price(tokens, 500):.4f}')
