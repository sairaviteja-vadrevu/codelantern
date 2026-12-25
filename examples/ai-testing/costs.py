"""Pay less for the part that is the same in every question."""
import sys
from pathlib import Path

import anthropic

client = anthropic.Anthropic()


def ask(handbook, question):
    reply = client.messages.create(
        model='claude-opus-5-6',
        max_tokens=16000,
        # The long, equal part comes first and is kept for five minutes
        system=[{'type': 'text', 'text': handbook,
                 'cache_control': {'type': 'ephemeral'}}],
        messages=[{'role': 'user', 'content': question}],
    )
    used = reply.usage
    print(f'new {used.input_tokens}, saved {used.cache_creation_input_tokens}, '
          f'reused {used.cache_read_input_tokens}, answer {used.output_tokens}')
    return ''.join(b.text for b in reply.content if b.type == 'text')


if __name__ == '__main__':
    handbook = Path(sys.argv[1]).read_text()
    for question in ['Who may take a day off?', 'How do I report a bug?']:
        print(ask(handbook, question))
