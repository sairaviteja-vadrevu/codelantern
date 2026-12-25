"""Asks Claude a question, and shows the answer while it is written."""
import anthropic

client = anthropic.Anthropic()  # it finds your key by itself


def ask(question):
    with client.messages.stream(
        model='claude-opus-5-6',
        max_tokens=16000,
        system='You help developers. Answer in three short sentences.',
        messages=[{'role': 'user', 'content': question}],
    ) as stream:
        for piece in stream.text_stream:
            print(piece, end='', flush=True)
        print()
        return stream.get_final_message()


if __name__ == '__main__':
    try:
        answer = ask('What does a load balancer do?')
    except anthropic.AuthenticationError:
        print('The key is missing or wrong.')
    except anthropic.RateLimitError:
        print('Too many questions. Try again in a minute.')
    except anthropic.APIConnectionError:
        print('No connection.')
    else:
        if answer.stop_reason == 'max_tokens':
            print('(The answer was cut off.)')
        if answer.stop_reason == 'refusal':
            print('(Claude did not want to answer this.)')
