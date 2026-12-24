import api from '../../../examples/request/api.js?raw'
import server from '../../../examples/request/server.js?raw'
import timing from '../../../examples/request/timing.js?raw'
import pool from '../../../examples/request/pool.js?raw'
import type { Extra } from './types'

export const request: Extra = {
  examples: [
    {
      id: 'frontend', tab: 'Frontend', title: 'Ask, and plan for a bad answer',
      when: 'Use it every time your page asks a server for something. Most bugs here come from only handling the good case.',
      packages: [],
      setup: [{ cmd: 'npm create vite@latest', does: 'Start a frontend project if you do not have one. fetch is built into the browser, so there is nothing else to add' }],
      files: [{ name: 'api.js', code: api }],
      notes: [
        '`fetch` only fails when no answer arrives. A `404` or `500` still counts as an answer, so you have to check `res.ok`.',
        '`AbortSignal.timeout` gives up after a while. Without it, a stuck server can leave your page loading for minutes.',
        'Each problem gets its own message, so the page can say something useful.',
      ],
      mistake: 'Calling `res.json()` without checking `res.ok`. An error message then gets treated as a product.',
      check: 'Tested against the server in the Backend tab.',
    },
    {
      id: 'backend', tab: 'Backend', title: 'Answer with the right number',
      when: 'Use it for any API. The **status code** tells the caller whose problem it is before they read a word.',
      packages: ['express'],
      setup: [
        { cmd: 'npm install express', does: 'Add the package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'node server.js', does: 'Start it, then open localhost:3000/api/products/1' },
      ],
      files: [{ name: 'server.js', code: server }],
      notes: [
        'Codes starting with 4 mean the caller should change something. Codes starting with 5 mean you should.',
        'Express 5 passes errors from `async` handlers to the error handler by itself. In Express 4 you had to do that by hand.',
        'The error handler takes four arguments. That is how Express recognises it, so keep `next` even though it is not used.',
      ],
      mistake: 'Sending `err.message` to the visitor. It can reveal table names, file paths or worse.',
    },
    {
      id: 'timing', tab: 'Browser', title: 'See where the time went',
      when: 'Use it when somebody says a page is slow. Measure first, then decide what to fix.',
      packages: [],
      setup: [{ cmd: "performance.getEntriesByType('navigation')[0]", does: 'Open any site, open the developer tools and try this in the console. No install needed' }],
      files: [{ name: 'timing.js', code: timing }],
      notes: [
        'These are the same bars as in “Try it, step by step”, in milliseconds.',
        'A long “Wait for the server” points at your code or database. A long “Say hello” points at distance.',
        'Zeros are normal. The browser had already looked up the address or still had a connection open.',
      ],
      mistake: 'Testing only on your own fast laptop and wifi. The Network tab can pretend to be a slow phone.',
      check: 'Tested in a Chromium browser.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What happens when you type an address and press Enter?',
      answer: [
        'The browser looks up the name with DNS to get an IP address. It opens a connection to that address and agrees on encryption with TLS. Then it sends an HTTP request.',
        'The server runs some code, often asks a database, and sends back a status code and HTML. The browser reads the HTML, fetches the styles, scripts and images it mentions, and draws the page.',
        'Any of these steps may be skipped if there is a recent copy: the address, the connection or the page itself.',
      ],
      checking: 'That you can tell a long story in order, and stop at the right level of detail.',
      trap: 'Spending five minutes on DNS and never reaching the server. Give the outline first, then ask which part they want more of.',
      next: 'Which step is usually slowest? It depends on distance and on the database, so say how you would measure it.',
    },
    {
      kind: 'Backend', q: 'What is the difference between 401, 403 and 404?',
      answer: [
        '`401` means “I do not know who you are”, so log in. `403` means “I know who you are, and you may not do this”. `404` means “there is nothing here”.',
        'Sometimes I would send `404` where `403` is more exact. If somebody asks for another person’s private order, a `403` confirms that the order exists.',
      ],
      checking: 'That you think about what an answer gives away, not only what the codes mean.',
      trap: 'Using `401` for both. Its official name is “Unauthorized”, which misleads a lot of people.',
      next: 'And if the request itself is badly formed? That is `400`, or `422` when the format is fine but the values are not.',
    },
    {
      kind: 'Backend', q: 'A customer presses Pay twice. How do you stop a double charge?',
      answer: [
        'I would make the request **idempotent**: sending it again has the same effect as sending it once.',
        'The page creates a random key when the checkout opens and sends it with the payment. The server saves the key with a unique rule in the database. If the same key arrives again, it returns the first result and charges nothing.',
        'I would also disable the button, but only as a courtesy. The network can repeat a request even when the person does not.',
      ],
      checking: 'That you protect the server, and do not rely on the page behaving.',
      trap: 'Only disabling the button. A retry, a second tab or a lost reply gets around that.',
      next: 'Which methods should already be safe to repeat? GET, PUT and DELETE. POST is not, so it needs the key.',
    },
    {
      kind: 'Frontend', q: 'A page takes four seconds to load. Where do you start?',
      answer: [
        'I would measure before changing anything. The Network tab shows whether the time goes on waiting for the server, on downloading, or on requests that wait for each other.',
        'If the server is slow, I look at its logs and database queries. If the download is large, I shrink images and split the JavaScript. If requests run one after another without needing to, I run them together.',
        'Then I measure again, ideally with numbers from real visitors.',
      ],
      checking: 'That you find the cause first, and know more than one kind of cause.',
      trap: 'Naming a favourite fix, such as “add a CDN”, before knowing what is slow.',
      next: 'It is only slow for visitors far away. What now? Distance is the likely cause, so use a CDN, fewer round trips or a server closer to them.',
    },
    {
      kind: 'Coding', q: 'Run 100 requests, but never more than 5 at the same time.',
      answer: [
        'I start five workers. Each one takes the next job from a shared counter, waits for it, then takes another until none are left.',
        'Two workers cannot take the same job, because JavaScript does not switch between them in the middle of `next++`. Results go into the slot of their job, so the order is kept however long each one takes.',
      ],
      code: { name: 'pool.js', code: pool },
      checking: 'That you keep five running all the time, and that results come back in order.',
      trap: 'Cutting the list into groups of five. Each group then waits for its slowest member while four places sit empty.',
      next: 'What if one job fails? Here the whole thing fails, though jobs already running still finish. Catch errors inside the worker if you want the rest to count.',
    },
  ],
}
