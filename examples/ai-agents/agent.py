"""An agent is a loop: the model asks for a tool, your code runs it."""
import json

import anthropic

client = anthropic.Anthropic()
ORDERS = {'A7': {'item': 'lantern', 'paid': 40, 'refunded': False}}


def find_order(number):
    return ORDERS[number]


def refund(number):
    ORDERS[number]['refunded'] = True
    return 'Refunded'


def tool(name, description):
    return {
        'name': name, 'description': description, 'strict': True,
        'input_schema': {
            'type': 'object', 'required': ['number'], 'additionalProperties': False,
            'properties': {'number': {'type': 'string', 'description': 'such as A7'}},
        },
    }


RUN = {'find_order': find_order, 'refund': refund}
TOOLS = [tool('find_order', 'Shows one order.'),
         tool('refund', 'Gives the money for one order back.')]
ASK_FIRST = {'refund'}  # these change something


def use(call, allowed):
    result = {'type': 'tool_result', 'tool_use_id': call.id}
    if call.name in ASK_FIRST and not allowed(call.name, call.input):
        return {**result, 'content': 'A person said no.', 'is_error': True}
    try:
        return {**result, 'content': json.dumps(RUN[call.name](**call.input))}
    except Exception as error:  # tell the model, so it can try something else
        return {**result, 'content': f'Error: {error!r}', 'is_error': True}


def run(question, allowed, rounds=10):
    messages = [{'role': 'user', 'content': question}]
    for _ in range(rounds):
        reply = client.messages.create(
            model='claude-opus-5-6', max_tokens=16000,
            tools=TOOLS, messages=messages,
        )
        if reply.stop_reason != 'tool_use':
            return ''.join(b.text for b in reply.content if b.type == 'text')
        calls = [b for b in reply.content if b.type == 'tool_use']
        messages.append({'role': 'assistant', 'content': reply.content})
        messages.append({'role': 'user', 'content': [use(c, allowed) for c in calls]})
    return 'Stopped: too many rounds.'


if __name__ == '__main__':
    yes = lambda name, given: input(f'{name} {given}? (y/n) ') == 'y'
    print(run('Order A7 arrived broken. I want my money back.', yes))
