"""Runs the short Python lines that stand beside the pictures. They arrive as JSON: {slug: {scene: code}}"""
import ast
import json
import subprocess
import sys
import textwrap
from types import SimpleNamespace as Obj

data = json.load(sys.stdin)
row = lambda slug, scene: data['rows'][slug][str(scene)]
pad = lambda code, by=4: textwrap.indent(code, ' ' * by)


def build(code, **names):
    exec(code, names)
    return names


# Everything must at least be Python. Some are the inside of a function.
for slug, rows in data['rows'].items():
    for scene, code in rows.items():
        if '[Service]' not in code and 'Traceback' not in code:
            ast.parse('def f():\n    while True:\n' + pad(textwrap.dedent(code) if code[0] == ' ' else code, 8))

two = build(f"def go(gems):\n{pad(row('two-pointers', 0))}\n    while left < right:\n{pad(row('two-pointers', 1), 8)}\n{pad(row('two-pointers', 3), 8)}\n{pad(row('two-pointers', 4), 8)}")['go']
assert two([1, 2, 4, 6, 7]) == [2, 3]

low, high, middle = row('binary-search', 0).split('\n')
find = build(f"def go(pages, wanted):\n    {low}\n    {high}\n    while low <= high:\n        {middle}\n{pad(row('binary-search', 1), 8)}\n{pad(row('binary-search', 2), 8)}\n        if pages[middle] == wanted:\n            return middle\n    return -1")['go']
pages = [2, 4, 5, 7, 9, 11, 14]
assert [find(pages, p) for p in pages] == list(range(7)) and find(pages, 8) == -1

assert build(row('sliding-window', 0) + '\n' + row('sliding-window', 1), row=[2, 1, 4, 3, 5, 1])['best'] == 12
assert build('\n'.join(row('graphs', i) for i in (1, 2, 3)))['far'] == {'kitchen': 0, 'stairs': 1, 'hall': 1, 'attic': 2, 'cellar': 2, 'post': 3}
assert build(row('heaps', 1) + '\n' + row('heaps', 2))['oldest'] == 2
assert build('\n'.join(row('dynamic-programming', i) for i in (0, 1, 3)))['total'] == [3, 1, 5, 2, 7]
assert build(f"{row('backtracking', 0)}\ndef find(place):\n{pad(row('backtracking', 2))}\n{pad(row('backtracking', 3))}\nfind(maze)")['way'] == ['second']
assert build(row('hash-maps', 2), cloaks=[{'name': 'Juno'}, {'name': 'Tobin'}])['mine'] == {'name': 'Tobin'}
assert build(row('hash-maps', 3))['hook']('Tobin') == 5
assert build(row('hash-maps', 4))['cloaks'] == {'Mira': 'the blue cloak'}

leaf = lambda v: Obj(value=v, left=None, right=None)
tree = Obj(value=8, left=Obj(value=4, left=leaf(2), right=leaf(6)), right=leaf(12))
assert build(row('trees', 1), node=tree, wanted=6)['node'].value == 6
seen = []
build(row('trees', 4), print=seen.append)['visit'](tree)
assert seen == [2, 4, 6, 8, 12]
assert list(build(row('stacks-queues', 0))['line']) == ['Tobin']
assert build(row('stacks-queues', 2))['pile'] == [1, 2]
assert build(row('logins', 1), password='letters')['dust'].startswith('$argon2id$')
assert build(row('rate-limiting', 4).replace('return 429', 'raise SystemExit(1)'), tokens=0, seconds=3, per_second=1, size=2)['tokens'] == 1
assert build(row('solid', 2))['pay']['voucher'](5) == 'voucher: 5'
assert build(row('solid', 5))['welcome']('Mira', str.upper) == 'WELCOME, MIRA!'
assert build(row('solid', 4))['greet_name']('Mira') == 'Hello Mira'

for command, answer in data['commands']:
    out = subprocess.run(command.replace('python3', sys.executable), shell=True, capture_output=True, text=True)
    assert answer in out.stdout, (command, out)
print('all fine')
