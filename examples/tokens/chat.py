"""A chat that remembers, but not for ever."""
import anthropic

client = anthropic.Anthropic()


class Chat:
    def __init__(self, limit=20_000):
        self.limit, self.messages = limit, []

    def say(self, text):
        # The model remembers nothing, so we send the whole talk each time
        self.messages.append({'role': 'user', 'content': text})
        reply = client.messages.create(
            model='claude-opus-5-6', max_tokens=16000, messages=self.messages,
        )
        answer = ''.join(b.text for b in reply.content if b.type == 'text')
        self.messages.append({'role': 'assistant', 'content': answer or '...'})
        if reply.usage.input_tokens > self.limit:
            del self.messages[:2]  # the oldest question and its answer
        return answer


if __name__ == '__main__':
    chat = Chat()
    while text := input('You: '):
        print('Claude:', chat.say(text))
