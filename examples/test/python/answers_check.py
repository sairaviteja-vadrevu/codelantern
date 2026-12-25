"""Reads {folder, runner, jobs} from stdin and runs every job through the page's own runner."""
import asyncio
import json
import sys
import time

data = json.load(sys.stdin)
space = {}
exec(compile(open(data['runner'], encoding='utf8').read(), 'runner.py', 'exec'), space)
out = []
for job in data['jobs']:
    replies = []
    began = time.perf_counter()
    asyncio.run(space['check'](job['code'], job['name'], json.dumps(job['cases']), lambda text: replies.append(json.loads(text))))
    out.append({'ms': (time.perf_counter() - began) * 1000, 'replies': replies})
print(json.dumps(out))
