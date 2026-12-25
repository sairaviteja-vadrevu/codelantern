"""Asks the same questions after every change, and counts the right answers."""
from concurrent.futures import ThreadPoolExecutor

import anthropic

client = anthropic.Anthropic()

CASES = [
    # a question, and what a right answer must contain
    ('How many days do I have to send something back?', '30'),
    ('Do you deliver on Sundays?', 'no'),
    ('What is the capital of France?', 'only help with our shop'),
]
PROMPT = '''You answer for a shop. Returns: 30 days. Delivery: Monday to Saturday.
To anything else, say "I can only help with our shop."'''


def ask(prompt, question):
    reply = client.messages.create(
        model='claude-opus-5-6', max_tokens=16000, system=prompt,
        messages=[{'role': 'user', 'content': question}],
    )
    return ''.join(b.text for b in reply.content if b.type == 'text')


def evaluate(prompt, cases=CASES, ask=ask):
    with ThreadPoolExecutor(max_workers=4) as pool:
        answers = list(pool.map(lambda case: ask(prompt, case[0]), cases))
    wrong = [(question, answer) for (question, must), answer in zip(cases, answers)
             if must.lower() not in answer.lower()]
    return len(cases) - len(wrong), wrong


if __name__ == '__main__':
    right, wrong = evaluate(PROMPT)
    print(f'{right} of {len(CASES)} right')
    for question, answer in wrong:
        print(f'\n{question}\n  {answer}')
