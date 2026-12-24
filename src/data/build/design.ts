import server from '../../../examples/design/server.js?raw'
import store from '../../../examples/design/store.js?raw'
import shorten from '../../../examples/design/Shorten.jsx?raw'
import watch from '../../../examples/design/watch.js?raw'
import base62 from '../../../examples/design/base62.js?raw'
import type { Extra } from './types'

export const design: Extra = {
  examples: [
    {
      id: 'backend', tab: 'Backend', title: 'The link shortener, for real',
      when: 'This is the system from the lab. It makes short links, follows them, and saves clicks in batches so nobody waits.',
      packages: ['express', 'nanoid'],
      setup: [
        { cmd: 'npm install express nanoid', does: 'Add the packages' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'node server.js', does: 'Start it on port 3000' },
      ],
      files: [{ name: 'server.js', code: server }, { name: 'store.js', code: store }],
      notes: [
        'A thousand clicks on one link become one write. Watch the terminal while you follow a link a few times.',
        'Only `http` and `https` are allowed. A short link that starts with `javascript:` could be used to attack people.',
        'The code is random. Counting up 1, 2, 3 would let anyone walk through everybody’s links.',
      ],
      mistake: 'Trusting memory with things you cannot lose. If this server stops, up to a second of clicks is gone. That is fine for clicks, and not for payments. Use a real queue there.',
    },
    {
      id: 'frontend', tab: 'Frontend', title: 'A form that says what happened',
      when: 'Use it for any form that sends something to a server. React keeps track of waiting, success and failure for you.',
      packages: ['react'],
      setup: [{ cmd: 'npm create vite@latest -- --template react', does: 'Start a React app. useActionState is part of React 19' }],
      files: [{ name: 'Shorten.jsx', code: shorten }],
      notes: [
        '`type="url"` lets the browser catch typing mistakes. The server still checks, because anyone can skip the page.',
        'The button is off while it works, so one press makes one link.',
        '`role="alert"` makes screen readers say the error out loud.',
      ],
      mistake: 'Showing “Something went wrong” for everything. Say whether to fix the link or try again later.',
    },
    {
      id: 'watch', tab: 'Monitoring', title: 'See it running',
      when: 'Use it before you have a problem. **Logs** say what happened to one request, **metrics** say how all of them are doing.',
      packages: ['express', 'pino', 'prom-client'],
      setup: [
        { cmd: 'npm install express pino prom-client', does: 'Add the packages' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'curl localhost:3000/metrics', does: 'Start watch.js, open /users/1 a few times, then look at the numbers' },
      ],
      files: [{ name: 'watch.js', code: watch }],
      notes: [
        'Each log line is JSON, so you can search it: show me every `500` in the last hour.',
        'The buckets count how many requests took less than 0.1 seconds, less than 0.3 and so on. From those you can see how slow the slowest few are.',
        'Prometheus reads this page every few seconds, and Grafana draws the graphs.',
      ],
      mistake: 'Using the full address or a user id as a label. Every new value starts a new set of numbers, until the monitor runs out of memory.',
    },
  ],
  interview: [
    {
      kind: 'System design', q: 'Design a link shortener.',
      answer: [
        'First, questions. What must it do? Make a link, follow a link, count clicks. How big? Say a million people following ten links a day. That is about 116 a second, and perhaps 580 when busy. Reading matters far more than writing.',
        'Then the simplest thing that works: one app and one database table with the code as its key. Making a link stores a random code of about eight characters. Following one looks it up and sends a redirect.',
        'Then the weak points. Popular links go in a cache, so most requests never reach the database. Clicks go in a queue and are saved in batches. Two or more app servers behind a balancer mean one can fail.',
        'Last, what it costs. Click counts arrive a few seconds late, and a deleted link may keep working until its cached copy runs out. For this product I think both are fine.',
      ],
      checking: 'That you ask first, start simple, and add each part for a reason you can say out loud.',
      trap: 'Drawing ten boxes in the first minute. Every box is something you will be asked to defend.',
      next: '301 or 302 for the redirect? A 301 is remembered by the browser, so it is quicker but hides later clicks. I would use 302, because we count them.',
    },
    {
      kind: 'Backend', q: 'A queue delivers the same job twice. Is that a bug?',
      answer: [
        'Usually not. Most queues promise **at least once**. If a worker finishes but crashes before saying so, the queue cannot know, so it hands out the job again.',
        'So the job itself has to be safe to repeat. I give each one an id and record it in the same transaction as the work. If the id is already there, I skip it.',
      ],
      checking: 'That you plan for repeats, and do not hope they never happen.',
      trap: 'Looking for a setting called “exactly once” and trusting it for everything. It rarely covers work outside the queue, such as sending an email.',
      next: 'What about a job that always fails? After a few tries, move it to a separate **dead letter queue** and tell a person.',
    },
    {
      kind: 'System design', q: 'Explain the CAP theorem with an example.',
      answer: [
        'Data is copied to two places, and the link between them breaks. Somebody asks one side for an answer. It can reply with what it has, which may be old, or refuse until the link is back.',
        'For a shop’s product page I would reply, because an old description hurts nobody. For a bank transfer I would refuse, because a wrong answer is worse than none.',
        'So it is a choice about what happens when the network breaks, and different parts of one product can choose differently.',
      ],
      checking: 'That you can apply it to a product.',
      trap: 'Saying “pick two of three”. Networks do break, so the real choice is between the other two.',
      next: 'And when nothing is broken? There is still a choice: wait for every copy to agree, or answer sooner.',
    },
    {
      kind: 'System design', q: 'What would you watch, and when should somebody be woken up?',
      answer: [
        'Four numbers cover most of it: how many requests arrive, how many fail, how long they take, and how full the machines are.',
        'For time, I look at the slowest one percent as well as the middle. An average hides the people having a bad day.',
        'I wake somebody only when visitors are affected and a person can do something about it. Everything else can wait for the morning.',
      ],
      checking: 'That your alarms are about people, not about machines.',
      trap: 'An alarm for “CPU over 80%”. A busy machine can be perfectly healthy, and people learn to ignore the noise.',
      next: 'How do you find the slow part when ten services are involved? With **traces**: every request carries an id, and each service records how long it took.',
    },
    {
      kind: 'Coding', q: 'Turn a number into a short code, and back again.',
      answer: [
        'I would use **base 62**: the ten digits plus the capital and small letters. It works like ordinary counting, but with 62 symbols in place of ten.',
        'To encode, I take the remainder after dividing by 62, write that symbol on the left, and carry on with what is left. Six symbols already cover about 56 billion links.',
      ],
      code: { name: 'base62.js', code: base62 },
      checking: 'That zero works, and that you test going there and back.',
      trap: 'Using it to hide things. Anyone can turn the code back into a number and try the next one.',
      next: 'How large can the number get? In Python, as large as you like. JavaScript is exact up to about 9 quadrillion, and needs `BigInt` beyond that.',
    },
  ],
}
