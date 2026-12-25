"""Turns a messy message into an object that your code can use."""
from typing import Literal

import anthropic
from pydantic import BaseModel

client = anthropic.Anthropic()


class Ticket(BaseModel):
    topic: Literal['delivery', 'payment', 'account', 'other']
    urgent: bool
    summary: str


def read(message):
    reply = client.messages.parse(
        model='claude-opus-5-6',
        max_tokens=16000,
        messages=[{'role': 'user', 'content': f'Sort this message:\n\n{message}'}],
        output_format=Ticket,
    )
    if reply.stop_reason != 'end_turn':
        raise RuntimeError(f'No ticket: {reply.stop_reason}')
    return reply.parsed_output


if __name__ == '__main__':
    print(read('I paid twice!! Please help, my rent is due today.'))
