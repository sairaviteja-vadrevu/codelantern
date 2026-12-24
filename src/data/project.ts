/** The guided project: a link shortener in Python. The code of each step is in /examples/shortener/<dir>.
    Keep this file free of imports that run, so the tests can load it. */
import type { Scene, Thing } from './stories'

export type Step = {
  slug: string
  /** folder in /examples/shortener */ dir: string
  name: string
  /** the picture; its `say` is the story line */ scene: Scene
  /** what hurts, and what fixes it */ why: string[]
  setup: { cmd: string; does: string }[]
  /** how you know that it works */ see: { say: string; cmd?: string; out?: string }
  notes: string[]
  own: { say: string; hint: string }
  ask: { q: string; a: string }
  /** topics that explain the ideas */ lessons: string[]
}

const at = (id: string, art: Thing['art'], x: number, s: number, more: Partial<Thing> = {}): Thing => ({ id, art, x, s, ...more })
const pic = (place: Scene['place'], time: Scene['time'], say: string, things: Thing[], talk?: Scene['talk']): Scene => ({ place, time, say, things, talk, do: '', tap: '' })
const run = { cmd: 'uvicorn main:app --reload', does: 'Start the app. It starts again by itself when you save a file' }
const test = { cmd: 'python -m pytest', does: 'Run the tests' }
const install = (what: string) => ({ cmd: 'pip install -r requirements.txt', does: what })

export const project: Step[] = [
  {
    slug: 'first', dir: '1-first', name: 'One link that works',
    scene: pic('hall', 'dusk', 'The way to the star tower took a whole page to write down. So Tobin gave it a short word.', [at('tobin', 'tobin', 22, 17, { m: 'yay' }), at('long', 'scroll', 50, 20, { y: 2 }), at('mira', 'mira', 78, 17)], ['tobin', 'Just say “owl7”.']),
    why: [
      'A link shortener does two things. It takes a long address and gives back a short code. Later it takes the code and sends you to the long address.',
      'That is all we build today: one file, and a `dict` to remember the links. Small things that work are easier to grow than big plans.',
    ],
    setup: [
      { cmd: 'mkdir links && cd links && git init', does: 'Make an empty folder, and let Git remember every step' },
      { cmd: 'python3 -m venv .venv && source .venv/bin/activate', does: 'Make a private place for the packages, and step into it' },
      { cmd: 'echo ".venv\n__pycache__\n.env" > .gitignore', does: 'Keep packages and passwords out of Git' },
      install('Save the two files first. Then add the packages'),
      run,
    ],
    see: { say: 'Ask for a short link in a second terminal. Then open `localhost:8000/` with your code behind it.', cmd: "curl -X POST localhost:8000/api/links -H 'Content-Type: application/json' -d '{\"url\": \"https://example.com\"}'", out: '{"code":"hMsdVHk_","url":"https://example.com"}' },
    notes: [
      '`secrets` makes codes that nobody can guess. With 1, 2, 3, anybody could walk through all the links.',
      '`302` means “go there, for now”. The browser follows it by itself.',
      'Open `localhost:8000/docs`. FastAPI made that page from your code, and you can try everything there.',
    ],
    own: { say: 'Add an address that shows all the links.', hint: 'It is a `@app.get(\'/api/links\')` that returns `links`. Put it above `/{code}`. FastAPI takes the first address that fits.' },
    ask: { q: 'What is the difference between 301 and 302?', a: '301 is for ever, so browsers remember it and may never ask you again. 302 is for now, so every visit comes through you. For counting clicks, I want 302.' },
    lessons: ['request', 'apis'],
  },
  {
    slug: 'tests', dir: '2-tests', name: 'Tests, and bad addresses',
    scene: pic('hall', 'night', 'Rafe tried to be funny. He made a short word for a place that does not exist.', [at('rafe', 'rafe', 22, 17, { m: 'yay' }), at('sign', 'sign', 50, 20, { t: '?' }), at('mira', 'mira', 78, 17, { m: 'sad' })], ['mira', 'We must check them first.']),
    why: [
      'Right now you can shorten the word “hello”. Worse, you can shorten `javascript:` addresses, which are used to attack people.',
      'So we check every address. And we write tests, because from now on every step changes code that already works.',
    ],
    setup: [install('Two new packages: pytest runs the tests, and httpx lets them talk to the app'), test],
    see: { say: 'All six should pass. Then break something on purpose, and see which test tells you.', cmd: 'python -m pytest', out: '6 passed' },
    notes: [
      '`HttpUrl` does all the checking. A bad address gets a `422`, and your function never runs.',
      '`TestClient` talks to the app without starting a server. That is why the tests are so quick.',
      '`parametrize` runs one test with many values. To test another bad address, add it to the list.',
    ],
    own: { say: 'What happens with an address of 3,000 letters? Write the test before you try it.', hint: '`\'https://example.com/\' + \'a\' * 3000`. `HttpUrl` stops at 2,083 letters, so the test should expect 422.' },
    ask: { q: 'What do you test first in an API?', a: 'The thing people come for, from start to end: make a link, then follow it. Next the ways it should say no. I leave out what the framework already tests.' },
    lessons: ['testing', 'apis'],
  },
  {
    slug: 'database', dir: '3-database', name: 'A database that remembers',
    scene: pic('study', 'night', 'In the morning, Tobin had forgotten every word. So Professor Hazel gave them a big book.', [at('hazel', 'hazel', 24, 17), at('book', 'book', 50, 19), at('tobin', 'tobin', 77, 17, { m: 'sad' })], ['hazel', 'Write it down.']),
    why: [
      'Stop the app and start it again. All your links are gone, because a `dict` lives only as long as the program.',
      'PostgreSQL writes them to disk. It also promises that a code is there only once, even if two people ask at the same moment.',
    ],
    setup: [
      { cmd: 'docker run -d --name links-db -p 5432:5432 -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=links postgres:18', does: 'Start PostgreSQL, with an empty database called links' },
      { cmd: 'docker exec links-db createdb -U postgres links_test', does: 'Make a second one, only for the tests. Wait a few seconds first' },
      install('Add psycopg, the PostgreSQL package, and its pool'),
      test,
      run,
    ],
    see: { say: 'Make a link. Stop the app with Ctrl+C, start it again, and follow the link. It still works.', cmd: 'docker exec links-db psql -U postgres links -c "SELECT code, url FROM links"', out: '   code   |         url\n----------+----------------------\n hMsdVHk_ | https://example.com/' },
    notes: [
      '`%s` keeps values and SQL apart, so nobody can sneak in their own SQL.',
      'Two links may get the same code by chance. `ON CONFLICT DO NOTHING` notices it, and the loop tries another one.',
      'Opening a connection is slow. The **pool** keeps some open, and `with` gives yours back at the end.',
      '`conftest.py` sends the tests to their own database. They empty the tables, so they must never touch the real one.',
    ],
    own: { say: 'Let people choose their own code, such as `my-shop`.', hint: 'Add `code: str | None = Field(default=None, pattern=r\'^[\\w-]{3,30}$\')` to `NewLink`. If the chosen code is taken, do not try another one. Answer 409.' },
    ask: { q: 'Why not look first if the code is free, and then save it?', a: 'Between looking and saving, somebody else can take it. The primary key is the only check that cannot be beaten. So I try to save, and handle the conflict.' },
    lessons: ['data', 'sql-nosql'],
  },
  {
    slug: 'logins', dir: '4-logins', name: 'Logins, and your own links',
    scene: pic('yard', 'night', 'Rafe crossed out Mira’s words, just for fun. The next day, the book had a guard.', [at('grim', 'grim', 26, 19), at('book', 'book', 50, 17), at('rafe', 'rafe', 78, 17, { m: 'sad' })], ['grim', 'Whose word is it?']),
    why: [
      'Anybody can make links now, and nobody can remove their own. We need to know who is asking.',
      'People sign up and log in, and get a badge in a cookie. Making, seeing and removing links needs the badge. Following a link stays open to everybody.',
    ],
    setup: [install('Add argon2-cffi, which hashes the passwords'), test, run],
    see: { say: 'Open `localhost:8000/docs`. Try to make a link, and get a 401. Then sign up, log in, and try again.', cmd: 'python -m pytest', out: '13 passed' },
    notes: [
      'The database never holds a password or a badge, only their hashes. Look at the last test: it proves it.',
      '`user: User` is all a function needs to be protected. FastAPI runs `logged_in` first.',
      '`WHERE code = %s AND owner_id = %s` is the permission check. Forgetting the second half is one of the most common holes in real apps.',
      'The table already has links in it, so `ALTER TABLE` adds the owner. Bigger projects use **Alembic** to keep such changes in order.',
    ],
    own: { say: 'Let people change their password. All their other badges must stop working.', hint: 'Ask for the old password too. Update `users`, then delete their rows in `sessions`, both in one `with pool.connection()`. Then give them a new badge.' },
    ask: { q: 'Somebody steals a copy of your sessions table. Can they log in?', a: 'No. The table only has a hash of each badge, and nobody can turn a hash back into the badge. The badge is long and random, so guessing does not help. I would still end all the sessions, to be safe.' },
    lessons: ['logins', 'names-and-locks'],
  },
  {
    slug: 'cache', dir: '5-cache', name: 'A cache for the busy links',
    scene: pic('study', 'dusk', 'Everybody asked for the same three words. So Mira wrote them on a card by the door.', [at('mira', 'mira', 20, 17, { m: 'yay' }), at('card', 'card', 46, 26, { t: 'owl7', y: 5 }), at('guest1', 'guest1', 71, 15), at('guest2', 'guest2', 88, 15)], ['guest1', 'Oh, that was quick!']),
    why: [
      'A few links get nearly all the visits. Each visit asks the database the same question and gets the same answer.',
      'So we keep a copy in Redis for five minutes. The database only hears about a busy link once in a while.',
    ],
    setup: [{ cmd: 'docker run -d --name links-redis -p 6379:6379 redis:8', does: 'Start Redis' }, install('Add the Redis client'), test, run],
    see: { say: 'Follow a link, then look at the copy. The number is how many seconds it has left.', cmd: 'docker exec links-redis redis-cli TTL link:hMsdVHk_', out: '(integer) 296' },
    notes: [
      'When you remove a link, the copy goes too, after the database. The other way round, a visitor could put the old copy back.',
      'Stop Redis and follow a link. It still works, only slower. A cache should never be able to stop your app.',
      '`socket_timeout=0.2` and no second try. The normal settings wait and try again several times, and every visitor would wait with them.',
    ],
    own: { say: 'Somebody asks a thousand times for a code that does not exist. Each time, you ask the database. Remember “nothing” too.', hint: 'Save an empty text for 30 seconds. Then check `is not None`, because an empty text counts as false. And when a link is made, forget its code.' },
    ask: { q: 'What can go wrong with a cache?', a: 'It can be old, so I decide how old is fine, and clear it after a change. It can be down, so the app must work without it. And when a busy copy runs out, many requests can hit the database at once.' },
    lessons: ['cache'],
  },
  {
    slug: 'clicks', dir: '6-clicks', name: 'Count clicks without slowing down',
    scene: pic('hall', 'dusk', 'Juno wanted to know which word was used most. She did not run to the big book each time.', [at('juno', 'juno', 24, 17), at('bowl', 'bowl', 50, 22, { t: '3' }), at('guest1', 'guest1', 77, 15, { m: 'yay' })], ['juno', 'One bean for each.']),
    why: [
      'People want to know how often their link was used. Writing to the database on every visit would undo everything the cache just gave us.',
      'So we count in Redis. A second program, the **worker**, moves the counts to the database once a second. A thousand clicks become one write.',
    ],
    setup: [test, run, { cmd: 'python clicks.py', does: 'Start the worker in another terminal' }],
    see: { say: 'Follow your link five times and wait a second. Then look at `GET /api/links` on the `/docs` page.', out: '"clicks": 5' },
    notes: [
      '`HINCRBY` adds one in a single step, so two servers can never lose a click between them.',
      '`RENAME` puts the counts aside in one step. New clicks begin a fresh list, and none fall in between.',
      'If the worker crashes after saving and before deleting, it adds the same clicks again. That is fine for clicks. For money, save a batch number in the same transaction.',
      'We stay with `302`. After a `301`, browsers go straight to the long address, and we would never see them again.',
    ],
    own: { say: 'Show the clicks for each day.', hint: 'Make a table with `code`, `day` and `clicks`, and a primary key on the first two. Put the day into the name of the count, and save with `ON CONFLICT … DO UPDATE SET clicks = days.clicks + EXCLUDED.clicks`.' },
    ask: { q: 'Can your counts be wrong?', a: 'Yes, a little. If Redis crashes, up to a second of clicks can be lost. If the worker crashes at a bad moment, some count twice. I chose that, because a fast link matters more here than a perfect number.' },
    lessons: ['message-queues', 'stacks-queues'],
  },
  {
    slug: 'limits', dir: '7-limits', name: 'Limits for people who overdo it',
    scene: pic('hall', 'night', 'One night, an enchanted quill made four hundred new words. The bell had enough.', [at('quill', 'quill', 24, 17), at('bell', 'bell', 50, 17), at('tobin', 'tobin', 78, 17, { m: 'sad' })], ['tobin', 'It will not stop!']),
    why: [
      'One small program can make a million links, or try a million passwords. It costs them nothing, and it costs you a lot.',
      'So we count again. Each person can make 30 links a minute, and try to log in 10 times in a quarter of an hour. One address can make 10 new accounts an hour.',
    ],
    setup: [test, run],
    see: { say: 'The tests make 31 links in a row. The last one gets a 429, and a minute later it works again.', cmd: 'python -m pytest', out: '22 passed' },
    notes: [
      '`INCR` and `EXPIRE` go together in one step. Without the second one, a count could stay for ever, and lock somebody out for ever.',
      'The login limit looks at the name and the address together. With only the name, a stranger could lock Mira out.',
      'When Redis is down, we let people in. That was a decision. For a bank, I would decide the other way.',
      'The tests hold the clock still. Otherwise one of them would fail now and then, at the turn of a minute.',
    ],
    own: { say: 'Somebody tries one password on a thousand names. Our limit does not see it. Stop them.', hint: 'Add a second limit that looks only at the address, with a bigger number: `limit(\'login-from\', address(request), most=50, seconds=HOUR)`. Whole offices can share one address, so do not make it too small.' },
    ask: { q: 'Your limit counts per minute on the clock. What is the weak point?', a: 'Somebody can use a full minute just before it ends, and another one just after. That is twice the limit in two seconds. If it matters, I take a sliding window or a token bucket.' },
    lessons: ['rate-limiting'],
  },
  {
    slug: 'docker', dir: '8-docker', name: 'Everything in one box',
    scene: pic('yard', 'dusk', 'Mira wanted to show it to the school in the next valley. So they packed everything into a chest.', [at('mira', 'mira', 20, 17), at('chest', 'chest', 50, 22), at('juno', 'juno', 79, 17, { m: 'yay' })], ['mira', 'Book, card, bell, all in.']),
    why: [
      'By now you start an app, a worker, PostgreSQL and Redis, each by hand. A new person would need an hour to get it running.',
      'A `Dockerfile` packs your app. `compose.yaml` says which boxes belong together. After that, one command starts everything.',
    ],
    setup: [
      { cmd: 'cp .env.example .env', does: 'Then open .env and choose a password' },
      { cmd: 'docker compose up -d --build --wait', does: 'Stop your own app first. This builds and starts all four, and waits until they are healthy' },
      { cmd: 'docker compose logs -f app worker', does: 'Watch what they say. Ctrl+C stops watching, not the app' },
    ],
    see: { say: 'Ask how it feels.', cmd: 'curl localhost:8000/health', out: '{"ok":true}' },
    notes: [
      'The app and the worker are the same image with a different command. One build, two jobs.',
      'Inside, the database is simply called `db`. Compose makes the service names work like addresses.',
      'Without `volumes`, a new container starts with an empty database. Try it once now, not later with real data.',
      '`127.0.0.1:8000:8000` opens the port for your own machine only. PostgreSQL and Redis open none.',
    ],
    own: { say: 'Build the image twice, and change one letter in `main.py` in between. Why is the second one so quick? Then make it slow.', hint: 'Packages are installed before your code is copied, so Docker can reuse that part. Move `COPY . .` above `RUN pip install`, and it has to install them every time.' },
    ask: { q: 'What is the difference between an image and a container?', a: 'An image is the packed app, and it does not change. A container is one running copy of it. I can start ten containers from one image, and when one is thrown away, everything written inside it goes too. So data goes in a volume.' },
    lessons: ['go-live', 'scale'],
  },
  {
    slug: 'online', dir: '9-online', name: 'Put it online',
    scene: pic('shore', 'dawn', 'The letters flew over the hills with the short words on them. And everywhere, doors opened.', [at('mira', 'mira', 17, 17, { m: 'yay' }), at('tobin', 'tobin', 34, 16, { m: 'yay' }), at('l1', 'letter', 56, 13, { y: 10 }), at('castle', 'castle', 82, 26)], ['mira', 'Go on, tell everybody!']),
    why: [
      'It runs on your machine. Now it goes on a server with a real name and a lock in the address bar.',
      'After that, a robot does it for you. Every push runs the tests, and goes online only if they pass.',
    ],
    setup: [
      { cmd: 'git add -A && git commit -m "Link shortener" && gh repo create links --private --source . --push', does: 'Put your code on GitHub' },
      { cmd: 'ssh deploy@203.0.113.7', does: 'Go to your server. The VPS and SSH topics show how to make one. Point your domain at it too' },
      { cmd: 'curl -fsSL https://get.docker.com | sudo sh && sudo usermod -aG docker $USER', does: 'On the server: install Docker. Then log out and in again' },
      { cmd: 'ssh-keygen -t ed25519 -N "" -f ~/.ssh/id_ed25519 && cat ~/.ssh/id_ed25519.pub', does: 'On the server: add this line to your repository on GitHub, under Settings, Deploy keys. Read access is enough' },
      { cmd: 'git clone git@github.com:YOU/links.git && cd links && cp .env.example .env && echo "SITE=links.example.com" >> .env', does: 'On the server: get the code. Then open .env, and set a long password and your own domain' },
      { cmd: 'docker compose -f compose.yaml -f compose.online.yaml up -d --build --wait', does: 'On the server: start everything, with Caddy in front' },
      { cmd: 'gh secret set SERVER -b "203.0.113.7" && ssh-keyscan 203.0.113.7 | gh secret set KNOWN_HOSTS && gh secret set SSH_KEY < deploy_key', does: 'Back on your machine: tell the robot where to go. Make deploy_key just for it, as in the Going live topic' },
    ],
    see: { say: 'Open your address on your phone. Then look at the headers.', cmd: 'curl -I https://links.example.com/health', out: 'HTTP/2 405' },
    notes: [
      '`405` is good news here. `curl -I` asks only for the headers, and our app answers only full questions on that address. The lock works, and the app is there.',
      'Caddy gets the HTTPS certificate by itself, and renews it. The ports 80 and 443 must be open.',
      '`APP_ENV: production` makes the login cookie travel only over HTTPS.',
      'Docker opens its ports past the `ufw` firewall. That is why only Caddy has ports here.',
      'Make a copy of the database every night: `docker compose exec -T db pg_dump -U postgres links > links.sql`. Keep it on another machine, and try once if you can restore it.',
    ],
    own: { say: 'Build the page for it: log in, make a link, see your links and their clicks. This is your home ground.', hint: 'Give it its own name, such as `app.links.example.com`. Then the API must allow that origin, with credentials. The Names and locks topic has both halves.' },
    ask: { q: 'A million people follow one link in an hour. What breaks first?', a: 'That is about 280 a second. The answer is in Redis, and one small server managed thousands a second in my test. So nothing breaks. After that I would start more app containers, because they keep nothing in memory. The next limit would be the one Redis.' },
    lessons: ['go-live', 'vps', 'ssh', 'design'],
  },
]

/** How to talk about it. Four sentences, for the reader to put in their own words. */
export const tell = [
  'I built a link shortener with FastAPI, PostgreSQL and Redis, and it runs on my own server with HTTPS.',
  'Following a link had to stay fast, so the busy links are cached. Clicks are counted in Redis, and a worker saves them in batches.',
  'I chose speed over perfect numbers: in a crash, a second of clicks can be lost or counted twice. For payments I would do it differently.',
  'Every push runs 23 tests against a real database, and goes online only if they pass.',
]
