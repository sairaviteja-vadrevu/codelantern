/** The Python side of a backend example. Whatever is missing here stays the same as in the Node version. */
import apisMain from '../../../examples/apis/main.py?raw'
import apisErrors from '../../../examples/apis/errors.py?raw'
import apisTest from '../../../examples/apis/test_main.py?raw'
import loginsMain from '../../../examples/logins/main.py?raw'
import loginsPasswords from '../../../examples/logins/passwords.py?raw'
import jwtMain from '../../../examples/jwt/main.py?raw'
import jwtTokens from '../../../examples/jwt/tokens.py?raw'
import oauthMain from '../../../examples/oauth/main.py?raw'
import oauthProvider from '../../../examples/oauth/provider.py?raw'
import attacksMain from '../../../examples/web-attacks/main.py?raw'
import bank from '../../../examples/data/bank.py?raw'
import schema from '../../../examples/data/schema.sql?raw'
import orders from '../../../examples/data/Orders.jsx?raw'
import cacheMain from '../../../examples/cache/main.py?raw'
import cacheDb from '../../../examples/cache/db.py?raw'
import jobs from '../../../examples/message-queues/jobs.py?raw'
import worker from '../../../examples/message-queues/worker.py?raw'
import jobsSql from '../../../examples/message-queues/jobs.sql?raw'
import requestMain from '../../../examples/request/main.py?raw'
import chatPy from '../../../examples/network/chat_server.py?raw'
import tcpPy from '../../../examples/network/tcp_server.py?raw'
import namesMain from '../../../examples/names-and-locks/main.py?raw'
import checkPy from '../../../examples/names-and-locks/check.py?raw'
import healthPy from '../../../examples/vps/health.py?raw'
import functionPy from '../../../examples/vps/function.py?raw'
import runPy from '../../../examples/ssh/run.py?raw'
import liveMain from '../../../examples/go-live/main.py?raw'
import nginx from '../../../examples/go-live/shop.conf?raw'
import livePyService from '../../../examples/go-live/myapp-python.service?raw'
import liveReqs from '../../../examples/go-live/requirements.txt?raw'
import livePyDocker from '../../../examples/go-live/Dockerfile.python?raw'
import livePyIgnore from '../../../examples/go-live/dockerignore-python?raw'
import livePyDeploy from '../../../examples/go-live/deploy-python.yml?raw'
import livePyTest from '../../../examples/go-live/test_main.py?raw'
import basketPy from '../../../examples/scale/basket.py?raw'
import bucketPy from '../../../examples/scale/bucket.py?raw'
import linksMain from '../../../examples/shortener/7-limits/main.py?raw'
import linksClicks from '../../../examples/shortener/6-clicks/clicks.py?raw'
import linksCache from '../../../examples/shortener/5-cache/cache.py?raw'
import watchPy from '../../../examples/design/watch.py?raw'
import base62Py from '../../../examples/design/base62.py?raw'
import headersPy from '../../../examples/cache/headers.py?raw'
import lruPy from '../../../examples/cache/lru.py?raw'
import limitMain from '../../../examples/rate-limiting/main.py?raw'
import windowPy from '../../../examples/rate-limiting/window.py?raw'
import sharedPy from '../../../examples/rate-limiting/shared.py?raw'
import ordersPy from '../../../examples/microservices/orders.py?raw'
import stockPy from '../../../examples/microservices/stock.py?raw'
import breakerPy from '../../../examples/microservices/breaker.py?raw'
import checkoutPy from '../../../examples/solid/checkout.py?raw'
import patternsPy from '../../../examples/solid/patterns.py?raw'
import emitterPy from '../../../examples/solid/emitter.py?raw'
import oncePy from '../../../examples/message-queues/once.py?raw'
import joinPy from '../../../examples/hash-maps/join.py?raw'
import hashMapPy from '../../../examples/hash-maps/hash_map.py?raw'
import twoNumbersPy from '../../../examples/hash-maps/two_numbers.py?raw'
import sizePy from '../../../examples/trees/size.py?raw'
import treePy from '../../../examples/trees/tree.py?raw'
import isSearchTreePy from '../../../examples/trees/is_search_tree.py?raw'
import bracketsPy from '../../../examples/stacks-queues/brackets.py?raw'
import slowJobs from '../../../examples/stacks-queues/jobs.py?raw'
import slowMain from '../../../examples/stacks-queues/main.py?raw'
import askLoans from '../../../examples/sql-joins/loans.py?raw'
import school from '../../../examples/sql-joins/school.sql?raw'
import askReport from '../../../examples/sql-grouping/report.py?raw'
import askUsers from '../../../examples/sql-indexes/users.py?raw'
import usersSql from '../../../examples/sql-indexes/users.sql?raw'
import mongoPupils from '../../../examples/mongodb/pupils.py?raw'
import mongoReport from '../../../examples/mongodb-aggregation/report.py?raw'
import type { Example, Interview } from './types'

const venv = { cmd: 'python3 -m venv .venv && source .venv/bin/activate', does: 'Make a private place for this project’s packages, and step into it' }
const start = { cmd: 'uvicorn main:app --reload', does: 'Start it. It starts again by itself when you save a file' }
const plain = (file: string) => ({ cmd: `python3 -i ${file}`, does: 'Open it, and try its functions by hand. It needs no packages' })
const errors = { name: 'errors.py', code: apisErrors }
const postgres = (file: string, does: string) => [
  venv,
  { cmd: 'pip install "psycopg[binary]" psycopg-pool', does: 'Add the PostgreSQL packages' },
  { cmd: 'docker run -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres', does: 'Start PostgreSQL on your machine' },
  { cmd: 'export DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres', does: 'In a second terminal, say where it is' },
  { cmd: `psql "$DATABASE_URL" -f ${file}`, does },
]
const mongo = [venv, { cmd: 'pip install pymongo', does: 'Add the MongoDB driver' }, { cmd: 'docker run -p 27017:27017 mongo', does: 'Start MongoDB on your machine' }]

/** Keyed by chapter slug, then example id */
export const python: Record<string, Record<string, Partial<Example>>> = {
  'sql-joins': { backend: { packages: ['psycopg', 'psycopg-pool'], setup: postgres('school.sql', 'Make the tables, with a few rows'), files: [{ name: 'loans.py', code: askLoans }, { name: 'school.sql', code: school }] } },
  'sql-grouping': { backend: { packages: ['psycopg', 'psycopg-pool'], setup: postgres('school.sql', 'Make the tables, with a few rows'), files: [{ name: 'report.py', code: askReport }, { name: 'school.sql', code: school }] } },
  'sql-indexes': { backend: { packages: ['psycopg', 'psycopg-pool'], setup: postgres('users.sql', 'Make the table and its index'), files: [{ name: 'users.py', code: askUsers }, { name: 'users.sql', code: usersSql }] } },
  mongodb: { backend: {
    packages: ['pymongo'], setup: mongo, files: [{ name: 'pupils.py', code: mongoPupils }], check: 'Tested against mongomock, a small stand-in for MongoDB, not against a real server.',
    notes: ['Nobody made a table first. But the unique index is still your job, or two pupils can have the same email.', '`$addToSet` changes the list inside the database. You do not read the document, change it and write it back.', 'In Python the names have an underscore, such as `update_one`. What stands between the brackets is the same as in the exercises, but every key needs quotes.'],
    mistake: 'Sending what a user typed straight into `find`. If they send `{"$ne": null}` and not a text, it matches everybody. Let Pydantic check that it is a `str` first.',
  } },
  'mongodb-aggregation': { backend: { packages: ['pymongo'], setup: mongo, files: [{ name: 'report.py', code: mongoReport }], check: 'Tested against mongomock, a small stand-in for MongoDB, not against a real server.' } },
  request: {
    backend: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, { cmd: 'uvicorn main:app --reload', does: 'Start it, then open localhost:8000/api/products/1' }],
      files: [{ name: 'main.py', code: requestMain }],
      notes: [
        'Codes starting with 4 mean the caller should change something. Codes starting with 5 mean you should.',
        '`raise HTTPException(404, …)` stops the function right there. You never forget a `return`.',
        '`product_id: int` makes FastAPI refuse `/api/products/mug`. It would answer 422. Our handler turns that into a 400 with a clear message.',
      ],
      mistake: 'Sending `str(err)` to the visitor. It can reveal table names, file paths or worse.',
    },
  },
  network: {
    backend: {
      packages: ['websockets'],
      setup: [venv, { cmd: 'pip install websockets', does: 'Add the package' }, { cmd: 'python chat_server.py', does: 'Start it on port 3000' }],
      files: [{ name: 'chat_server.py', code: chatPy }],
      notes: [
        '`server.connections` is everyone connected to this one server. With two servers, you need something between them, such as Redis, to pass messages across.',
        'Messages are cut to 500 letters. Never trust the size of what strangers send.',
        '`async for` waits for the next message, and lets the others talk in the meantime. That is how one thread serves a whole room.',
      ],
      mistake: 'Forgetting to check who is connecting. A real chat needs a login check before it accepts the line.',
      check: 'The file in the Frontend tab talks to this server too, without changing a line.',
    },
    tcp: {
      packages: [],
      setup: [{ cmd: 'python3 tcp_server.py', does: 'Start it on port 4000. Python has TCP built in' }, { cmd: 'nc localhost 4000', does: 'In a second terminal, connect and type a line' }],
      files: [{ name: 'tcp_server.py', code: tcpPy }],
      mistake: 'Thinking that one `read()` gives you one message. It works on your laptop and breaks on a real network.',
    },
  },
  'names-and-locks': {
    frontend: {
      setup: [
        { cmd: 'npm create vite@latest', does: 'Start a frontend project if you do not have one' },
        { cmd: 'echo "VITE_API_URL=http://localhost:8000" > .env.development', does: 'Say where the API is while you work' },
      ],
    },
    backend: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, start],
      files: [{ name: 'main.py', code: namesMain }],
      notes: [
        '`httponly` hides the cookie from scripts. If somebody sneaks a script into your page, it cannot read the cookie.',
        '**CORS** is a rule browsers follow. It decides which other sites may read your replies. It does not stop anyone calling your API from outside a browser.',
        '`Strict-Transport-Security` tells browsers to use HTTPS next time, even if somebody types `http://`.',
      ],
      mistake: 'Allowing every origin together with `allow_credentials=True`. Any website could then read your users’ data.',
    },
    check: {
      packages: ['dnspython'],
      setup: [venv, { cmd: 'pip install dnspython', does: 'Python can find an address by itself, but not how long it is good for' }, { cmd: 'python check.py example.com', does: 'Ask about any site' }],
      files: [{ name: 'check.py', code: checkPy }],
    },
  },
  vps: {
    backend: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, { cmd: 'uvicorn health:app', does: 'Start it' }, { cmd: 'curl localhost:8000/health', does: 'Ask it from the same machine' }],
      files: [{ name: 'health.py', code: healthPy }],
      notes: [
        'A `cpu` value near 1 means every core is busy. Well above 1 means programs are waiting for a turn.',
        '`503` means “not well right now”. Monitors and load balancers understand it without reading the text.',
        'Uvicorn listens on `127.0.0.1` unless you say otherwise, so this page stays private to the machine.',
      ],
    },
    serverless: {
      when: 'Use it for small jobs, or for traffic that comes and goes. The platform starts your code when a request arrives. This one is written for AWS Lambda.',
      setup: [
        { cmd: 'zip function.zip function.py', does: 'Pack the file' },
        { cmd: 'aws lambda create-function --function-name hello --runtime python3.14 --handler function.handler --zip-file fileb://function.zip --role YOUR_ROLE', does: 'Put it online. You need an AWS account, and a role that lets it run' },
        { cmd: 'aws lambda create-function-url-config --function-name hello --auth-type AWS_IAM', does: 'Give it an address that only your own AWS users can call' },
      ],
      files: [{ name: 'function.py', code: functionPy }],
      notes: [
        'There is no port and no server to start. You only say what to do with an event.',
        'An event is a normal Python `dict`. So you can test the function by calling it with one.',
        'Nothing you keep in a variable is sure to be there next time. Store it in a database.',
      ],
      check: 'Tested by calling it with events. We have not put it online.',
    },
  },
  ssh: {
    backend: {
      packages: ['paramiko'],
      setup: [venv, { cmd: 'pip install paramiko', does: 'Add the package' }, { cmd: 'ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub', does: 'Run this on the server to see its fingerprint, the part starting with SHA256' }],
      files: [{ name: 'run.py', code: runPy }],
    },
  },
  'go-live': {
    server: {
      when: 'Use it to put a Python app on your own VPS. Three small files do the work: your app, one for Nginx and one for systemd.',
      packages: ['fastapi', 'uvicorn'],
      setup: [
        { cmd: 'sudo apt install python3-venv nginx certbot python3-certbot-nginx', does: 'Add the web server and the certificate tool' },
        { cmd: 'cd /srv/myapp && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt', does: 'Put your app in /srv/myapp, and install its packages there' },
        { cmd: 'sudo systemctl enable --now myapp', does: 'Put the other files where their first line says. This starts the app, now and after every restart' },
        { cmd: 'sudo ln -s /etc/nginx/sites-available/shop.conf /etc/nginx/sites-enabled/', does: 'Switch the site on' },
        { cmd: 'sudo nginx -t && sudo systemctl reload nginx', does: 'Check the file, and use it only if it is fine' },
        { cmd: 'sudo certbot --nginx -d shop.example', does: 'Add HTTPS. Certbot edits the Nginx file for you and renews the certificate' },
      ],
      files: [{ name: 'main.py', code: liveMain }, { name: 'shop.conf', code: nginx }, { name: 'myapp.service', code: livePyService }, { name: 'requirements.txt', code: liveReqs }],
      notes: [
        'Uvicorn listens on `127.0.0.1`, so the only way in is through Nginx.',
        '`Restart=on-failure` brings the app back after a crash, two seconds later.',
        'When you stop it, Uvicorn first finishes the visitors who are halfway through. Then it runs the lines after `yield`.',
        'With `--workers 2`, one busy worker does not stop the other. They share no memory.',
      ],
    },
    docker: {
      files: [{ name: 'Dockerfile', code: livePyDocker }, { name: '.dockerignore', code: livePyIgnore }],
      notes: [
        'Each line is a layer, and Docker reuses layers that have not changed. That is why the package list is copied before the code.',
        '`--host 0.0.0.0` is needed here. Inside a container, `127.0.0.1` means the container itself, so nobody outside could reach the app.',
        '`.dockerignore` keeps your passwords and your own `.venv` out of the image.',
      ],
      check: 'We have not built this image as part of our tests. It uses the same main.py as the first tab.',
    },
    ci: {
      files: [{ name: 'deploy.yml', code: livePyDeploy }, { name: 'test_main.py', code: livePyTest }],
      notes: [
        'Steps run from top to bottom and stop at the first failure. That is what makes `pytest` a gate.',
        'Every package in `requirements.txt` has an exact version. Without it, the server may get something newer than you tested.',
        'The robot may restart one service and nothing else as root.',
      ],
    },
  },
  scale: {
    backend: {
      packages: ['fastapi', 'uvicorn', 'redis'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn redis', does: 'Add the packages' }, { cmd: 'docker run -p 6379:6379 redis', does: 'Start Redis on your machine' }, { cmd: 'uvicorn basket:app --port 3001', does: 'Run it, then run a second one on port 3002' }],
      files: [{ name: 'basket.py', code: basketPy }],
      notes: [
        'The cookie holds only an id. The basket itself sits in Redis under that id.',
        'The id is long and random, so nobody can guess somebody else’s.',
        '`ex=DAY` throws a basket away when nobody has touched it for a day.',
      ],
      mistake: 'Keeping baskets in a normal `dict`. Everything works with one server, then baskets vanish when you add the second.',
      check: 'Tested with two servers, stopping one halfway.',
    },
  },
  design: {
    backend: {
      when: 'This is the system from the lab, finished. It has a database, logins, a cache and limits, and it saves clicks in batches so nobody waits.',
      packages: ['fastapi', 'uvicorn', 'psycopg', 'redis'],
      setup: [{ cmd: 'uvicorn main:app --reload', does: 'These are three of its files. The project builds all of them with you, from an empty folder' }],
      files: [{ name: 'main.py', code: linksMain }, { name: 'clicks.py', code: linksClicks }, { name: 'cache.py', code: linksCache }],
      notes: [
        'A thousand clicks on one link become one write to the database.',
        'Only `http` and `https` are allowed. A short link that starts with `javascript:` could be used to attack people.',
        'The code is random. Counting up 1, 2, 3 would let anyone walk through everybody’s links.',
      ],
      mistake: 'Adding all of this on the first day. Each part is here because something hurt without it. The project adds them one at a time.',
      check: 'Tested against a real PostgreSQL and a real Redis.',
      more: { to: '/project', label: 'Build it, step by step' },
    },
    watch: {
      packages: ['fastapi', 'uvicorn', 'prometheus-client'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn prometheus-client', does: 'Add the packages' }, { cmd: 'uvicorn watch:app', does: 'Start it, and open /users/1 a few times' }, { cmd: 'curl localhost:8000/metrics/', does: 'Look at the numbers' }],
      files: [{ name: 'watch.py', code: watchPy }],
    },
  },
  'rate-limiting': {
    server: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, start],
      files: [{ name: 'main.py', code: limitMain }],
      notes: [
        '`Depends(polite)` runs before the function. Add it to any address you want to protect.',
        '`Retry-After` tells the caller how many seconds to wait. Good programs listen to it.',
        'At the login, only wrong tries count. People who type the right password are never stopped.',
        'Behind a load balancer, start Uvicorn with `--proxy-headers`, and use `--forwarded-allow-ips` to say which proxy you trust. Otherwise everybody looks like one caller.',
        'The counts live in memory, so each server counts for itself. The next tab solves that.',
      ],
      mistake: 'Trusting the `X-Forwarded-For` header from anybody. Then anyone can write a false address in it and escape the limit.',
    },
    shared: {
      packages: ['redis'], check: 'Tested against a real Redis.',
      setup: [venv, { cmd: 'pip install redis', does: 'Add the Redis client' }],
      files: [{ name: 'shared.py', code: sharedPy }],
    },
  },
  microservices: {
    two: {
      packages: ['fastapi', 'uvicorn', 'httpx'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn httpx', does: 'Add the packages' }, { cmd: 'uvicorn stock:app --port 3002', does: 'Start the first app' }, { cmd: 'uvicorn orders:app --port 3001', does: 'Start the second one in another terminal' }],
      files: [{ name: 'orders.py', code: ordersPy }, { name: 'stock.py', code: stockPy }, { name: 'breaker.py', code: breakerPy }],
      notes: [
        'Stop the stock app and open `localhost:3001/product/lantern`. The page still answers, with “unknown”.',
        '`timeout=0.5` matters most. Without it, one slow app makes every app before it slow too.',
        'The breaker stops asking after three failures, and tries again after ten seconds. `@Breaker` puts it around the function.',
        '“No such item” is an answer, not a failure, so it does not count.',
      ],
    },
  },
  solid: {
    checkout: {
      check: 'Tested with Python. It needs no packages.', setup: [plain('checkout.py')], files: [{ name: 'checkout.py', code: checkoutPy }],
      notes: [
        '`Checkout` never says “card” or “voucher”. That is the **strategy** pattern.',
        'A `Protocol` says what something must be able to do. `Card` does not even mention it. If it has the right `pay`, it fits.',
        'It gets `payment` and `send_mail` from outside. This is called **dependency injection**. In a test, you hand in a fake.',
        'All five rules are in this small file. See if you can find them.',
      ],
      mistake: 'Doing this for things that have only one way. A `Protocol` with one single version is just more to read.',
    },
    patterns: {
      check: 'Tested with Python. It needs no packages.', setup: [plain('patterns.py')], files: [{ name: 'patterns.py', code: patternsPy }],
      notes: [
        '**Strategy**: choose how. **Adapter**: make it fit. **Factory**: decide what to make. **Decorator**: add a little around it.',
        'You use the decorator all the time. `@app.get(…)` in FastAPI is one.',
        'In Python, a pattern is often just a function. It does not need a class.',
      ],
    },
  },
  'hash-maps': {
    join: {
      check: 'Tested with Python. It needs no packages.', setup: [plain('join.py')], files: [{ name: 'join.py', code: joinPy }],
      notes: [
        'A search inside a loop is a loop inside a loop. It feels fine with 20 rows and freezes with 20,000.',
        'Building the `dict` costs one walk through the list. After that, every look is one step.',
        '`Counter` works for “how many of each”, which is half of all reports.',
      ],
      mistake: 'Writing `if x in some_list` inside a loop. It looks harmless, and it walks through the whole list every time. Make it a `set` first.',
    },
    inside: {
      when: 'Do this once to understand it. In real work, always use the built-in `dict`.',
      check: 'Tested against a real dict with thousands of random keys.', setup: [plain('hash_map.py')], files: [{ name: 'hash_map.py', code: hashMapPy }],
    },
  },
  trees: {
    size: {
      check: 'Tested with a folder that has a link back to itself.', setup: [{ cmd: 'python3 size.py .', does: 'Measure the folder you are in. It needs no packages' }], files: [{ name: 'size.py', code: sizePy }],
    },
    inside: {
      setup: [plain('tree.py')], files: [{ name: 'tree.py', code: treePy }],
      notes: ['`has` never looks at the side it did not choose. That is why it is quick.', '`in_order` gives the values sorted, with no sorting step.', '`yield` hands out one value at a time. The tree is never copied into a list.'],
    },
  },
  'stacks-queues': {
    jobs: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, start],
      files: [{ name: 'jobs.py', code: slowJobs }, { name: 'main.py', code: slowMain }],
      notes: [
        'The server answers 202 at once. The person sees it immediately, and the email goes out a moment later.',
        '`queue.Queue` is safe to use from several threads. A normal list is not made for waiting.',
        'One failed job is written down, and the rest carry on.',
      ],
      mistake: 'Keeping important jobs only in memory. A restart loses them. Use a table in your database, or Celery with Redis.',
    },
  },
  apis: {
    server: {
      packages: ['fastapi', 'uvicorn', 'pytest', 'httpx'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn pytest httpx', does: 'Add the packages' }, start, { cmd: 'python -m pytest', does: 'Run the tests' }],
      files: [{ name: 'main.py', code: apisMain }, errors, { name: 'test_main.py', code: apisTest }],
      notes: [
        '`story_id: int` is not only a hint. FastAPI reads it, turns the text into a number, and refuses anything else.',
        '`NewStory` is a **Pydantic** model. It checks the body before your function runs, so you write no `if` for it.',
        'Open `localhost:8000/docs`. FastAPI made a page there where you can try every address.',
        'Anybody can delete here. Add a login before you use this for real.',
      ],
      mistake: 'Writing `async def` and then calling something slow inside it, such as a normal database driver. Everybody waits. With plain `def`, FastAPI runs it on a separate thread.',
      check: 'The frontend file in the other tab was tested against this server too, without changing a line.',
    },
  },
  jwt: {
    server: {
      packages: ['fastapi', 'uvicorn', 'pyjwt', 'argon2-cffi'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn pyjwt argon2-cffi', does: 'Add the packages' }, { cmd: 'export JWT_SECRET=$(openssl rand -hex 32)', does: 'Make your own secret, and keep it out of Git' }, start],
      files: [{ name: 'tokens.py', code: jwtTokens }, { name: 'main.py', code: jwtMain }, { name: 'passwords.py', code: loginsPasswords }, errors],
      notes: [
        'The access token lives for 15 minutes. The refresh token lives for 30 days, but works only once.',
        'If an old refresh token comes back, somebody has a copy. Then the whole login ends, for the thief too.',
        'After logging out, the access token still works until its 15 minutes are over. That is the price of not asking.',
        'The lock is there because FastAPI runs several requests at once. Without it, one ticket could be used twice.',
      ],
      mistake: 'Calling `jwt.decode` without `algorithms`, or with checking turned off “just for now”. Then anybody can write their own token.',
    },
  },
  oauth: {
    server: {
      packages: ['fastapi', 'uvicorn', 'httpx', 'pyjwt'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn httpx "pyjwt[crypto]"', does: 'Add the packages. The crypto part checks Google’s signature' }, { cmd: 'export CLIENT_ID=… CLIENT_SECRET=…', does: 'From the Google Cloud console. Allow http://localhost:8000/callback there' }, { cmd: 'uvicorn main:app --reload', does: 'Start it, then open localhost:8000/login' }],
      files: [{ name: 'provider.py', code: oauthProvider }, { name: 'main.py', code: oauthMain }, errors],
    },
  },
  'web-attacks': {
    server: {
      packages: ['fastapi', 'uvicorn', 'python-multipart'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn python-multipart', does: 'Add the packages. SQLite comes with Python' }, { cmd: 'uvicorn main:app --reload', does: 'Start it, then pin <script>alert(1)</script>' }],
      files: [{ name: 'main.py', code: attacksMain }],
      check: 'The tests send a script, a form from another site and two SQL tricks.',
    },
  },
  logins: {
    server: {
      packages: ['fastapi', 'uvicorn', 'argon2-cffi'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn argon2-cffi', does: 'Add the packages' }, start],
      files: [{ name: 'main.py', code: loginsMain }, { name: 'passwords.py', code: loginsPasswords }, errors],
      notes: [
        '`Depends(logged_in)` means: run this first, and give me its answer. `teacher` asks `logged_in` first, so the two checks stack up.',
        'Argon2 is slow on purpose, and puts the salt inside the text it returns. You store one string.',
        '“Wrong name or password” does not say which. Otherwise people could find out who has an account.',
        'Set `APP_ENV=production` on the real server, so the cookie travels only over HTTPS.',
        'It still needs a limit on guesses, and a shared place such as Redis for the sessions.',
      ],
      mistake: 'Starting more than one worker with sessions in a normal `dict`. Each worker has its own, so people seem to be logged out at random.',
    },
  },
  data: {
    backend: {
      packages: ['psycopg', 'psycopg-pool'],
      setup: [
        venv,
        { cmd: 'pip install "psycopg[binary]" psycopg-pool', does: 'Add the PostgreSQL packages' },
        { cmd: 'docker run -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres', does: 'Start PostgreSQL on your machine' },
        { cmd: 'export DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres', does: 'In a second terminal, say where it is' },
        { cmd: 'psql "$DATABASE_URL" -f schema.sql', does: 'Create the tables' },
      ],
      files: [{ name: 'bank.py', code: bank }, { name: 'schema.sql', code: schema }],
      notes: [
        '`with pool.connection()` is the whole transaction. It saves at the end, and undoes everything if there is an error. Compare it with `BEGIN`, `COMMIT` and `ROLLBACK` in the Node version.',
        '`balance >= %s` is checked in the same step that takes the money. Two transfers at once cannot both spend the last coin.',
        '`%s` keeps values and SQL apart. This is what stops **SQL injection**.',
      ],
      mistake: 'Building the SQL with an f-string, such as `f"… WHERE id = {id}"`. It looks almost the same as `%s`, and it lets strangers run their own SQL.',
    },
    frontend: {
      files: [{ name: 'Orders.jsx', code: orders }, { name: 'bank.py', code: bank }],
      notes: [
        'The bookmark is the last id you saw. The database jumps straight there with its index. This is called **cursor paging**. The query is `orders_page` in `bank.py`.',
        'Skipping rows by number looks simpler, but page 5,000 makes the database walk past everything before it.',
        'Loading, error and empty are three different screens. People meet all of them.',
      ],
    },
  },
  cache: {
    backend: {
      packages: ['fastapi', 'uvicorn', 'redis'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn redis', does: 'Add the packages' }, { cmd: 'docker run -p 6379:6379 redis', does: 'Start Redis on your machine' }, start],
      files: [{ name: 'main.py', code: cacheMain }, { name: 'db.py', code: cacheDb }],
      notes: [
        'Ask for the same product twice and look at the `X-Cache` header. It says MISS, then HIT.',
        '`ex=60` is the expiry time. If you ever forget to clear a copy, it fixes itself within a minute.',
        '`redis.delete` runs after the database has saved. The other way round, a reader could put the old value straight back.',
        '`Field(gt=0)` refuses a price of zero or less, before your code runs.',
      ],
      mistake: 'Using `functools.lru_cache` for this. It has no expiry, and each worker keeps its own copy, so people see different prices.',
    },
    headers: {
      packages: ['fastapi', 'uvicorn'],
      setup: [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add the packages' }, { cmd: 'mkdir -p dist/assets', does: 'Your built frontend files go here' }, { cmd: 'uvicorn headers:app', does: 'Start it, and look at the headers in your browser’s developer tools' }],
      files: [{ name: 'headers.py', code: headersPy }],
    },
  },
  'message-queues': {
    queue: {
      packages: ['psycopg', 'psycopg-pool'],
      setup: [venv, { cmd: 'pip install "psycopg[binary]" psycopg-pool', does: 'Add the PostgreSQL packages' }, { cmd: 'psql "$DATABASE_URL" -f jobs.sql', does: 'Make the table for the jobs' }],
      files: [{ name: 'jobs.py', code: jobs }, { name: 'worker.py', code: worker }, { name: 'jobs.sql', code: jobsSql }],
      check: 'Tested on a real PostgreSQL, with six workers taking 300 jobs at the same moment.',
      notes: [
        '`SKIP LOCKED` lets many workers take jobs side by side, and each gets a different one.',
        'A crashed worker cannot say “I failed”. So every job comes back after a minute, unless it was marked as done.',
        'After five tries it stops, and the row stays with its error. Look at those rows every day.',
        'Big queues have the same ideas with other names. In Python you will often meet **Celery**, with Redis or RabbitMQ behind it.',
      ],
      mistake: 'Using FastAPI’s `BackgroundTasks` for work that must not get lost. Those jobs live in memory, and a restart forgets them.',
    },
  },
}

/** Coding answers in Python, by chapter slug and the name of the JavaScript file */
export const pythonAnswers: Record<string, Record<string, Partial<Interview>>> = {
  cache: { 'lru.js': {
    answer: [
      'This is an **LRU cache**. Both `get` and `set` should take the same time however full it is, so searching through a list is out.',
      'Python’s `OrderedDict` remembers the order and can move an item to the end in one step. So the first key is always the one used longest ago. Without it, I would join a hash map to a doubly linked list.',
    ],
    code: { name: 'lru.py', code: lruPy },
  } },
  design: { 'base62.js': { code: { name: 'base62.py', code: base62Py } } },
  scale: { 'bucket.js': { code: { name: 'bucket.py', code: bucketPy } } },
  'hash-maps': { 'two-numbers.js': { code: { name: 'two_numbers.py', code: twoNumbersPy } } },
  trees: { 'is-search-tree.js': { code: { name: 'is_search_tree.py', code: isSearchTreePy } } },
  'stacks-queues': { 'brackets.js': { code: { name: 'brackets.py', code: bracketsPy } } },
  'message-queues': { 'once.js': {
    answer: [
      'I give every job an id, and remember which ids are done. If the id is there already, I return the old answer.',
      'I save a `Future` before the work starts, so two calls at the same moment share one piece of work. If it fails, I forget the id, so it can be tried again. In a real app the list lives in the database, not in memory.',
    ],
    code: { name: 'once.py', code: oncePy },
  } },
  'rate-limiting': { 'window.js': { code: { name: 'window.py', code: windowPy } } },
  solid: { 'emitter.js': {
    answer: [
      'I keep a list of functions for each event name. `on` adds one and gives back a function that removes it again. `emit` calls them all.',
      'I go through a copy, because a listener may remove itself while I am calling them. Giving back a “stop” function also makes it hard to forget the cleaning up.',
    ],
    code: { name: 'emitter.py', code: emitterPy },
  } },
}
