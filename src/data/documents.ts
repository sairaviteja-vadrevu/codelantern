/** The second guided project: a helper that answers from your own documents. The code of each step is in /examples/documents/<dir>.
    Keep this file free of imports that run, so the tests can load it. */
import type { Step } from './project'
import type { Scene, Thing } from './stories'

const at = (id: string, art: Thing['art'], x: number, s: number, more: Partial<Thing> = {}): Thing => ({ id, art, x, s, ...more })
const pic = (place: Scene['place'], time: Scene['time'], say: string, things: Thing[], talk?: Scene['talk']): Scene => ({ place, time, say, things, talk, do: '', tap: '' })
const run = { cmd: 'uvicorn main:app --reload', does: 'Start the app. It starts again by itself when you save a file' }
const test = { cmd: 'python -m pytest', does: 'Run the tests. They use a pretend model, so they cost nothing' }
const work = { cmd: 'python worker.py', does: 'Start the worker in another terminal' }
const install = (what: string) => ({ cmd: 'pip install -r requirements.txt', does: what })

export const documents: Step[] = [
  {
    slug: 'one-page', dir: '1-one-page', name: 'Answers from one page',
    scene: pic('hall', 'dusk', 'New pupils asked the same things every day. So Juno wanted a helper that reads the rules for them.', [at('juno', 'juno', 22, 17), at('page', 'page', 50, 15, { m: 'yay', t: '1' }), at('guest', 'guest1', 78, 15)], ['juno', 'Read this page first.']),
    why: [
      'People do not want to read forty pages. They want to ask a question, and see where the answer comes from.',
      'We begin with the heart of it. You send one page and one question, and a model answers only from that page.',
    ],
    setup: [
      { cmd: 'mkdir docs && cd docs && git init', does: 'Make an empty folder, and let Git remember every step' },
      { cmd: 'python3 -m venv .venv && source .venv/bin/activate', does: 'Make a private place for the packages, and step into it' },
      { cmd: 'echo ".venv\n__pycache__\n.env" > .gitignore', does: 'Keep packages and keys out of Git' },
      install('Save the three files first. Then add the packages'),
      { cmd: 'ant auth login', does: 'To use Claude: sign in once, with the ant tool from platform.claude.com. Or set ANTHROPIC_API_KEY. Each question costs a little' },
      { cmd: 'ollama pull qwen3 && export LOCAL_MODEL=qwen3', does: 'Or, in place of the line above: a free model on your computer, about 5 GB. It needs Ollama from ollama.com' },
      run,
    ],
    see: { say: 'Ask something that is on the page. Then ask something that is not.', cmd: "curl localhost:8000/api/ask -H 'Content-Type: application/json' -d '{\"page\": \"We open at nine.\", \"question\": \"When do you open?\"}'", out: '{"answer":"You open at nine."}' },
    notes: [
      'Only `model.py` knows which model answers. To change the model later, you change one file.',
      'The rule “say: I did not find that” matters most. Without a way out, a model likes to invent something.',
      'All the ways to fail become one: `NoAnswer`. The log gets the reason, and the visitor gets a calm sentence.',
    ],
    own: { say: 'Let people choose the language of the answer.', hint: 'Add `language: Literal[\'English\', \'Hindi\', \'Spanish\'] = \'English\'` to `Question`, and one more sentence to the rules. A free text field would let people write rules of their own.' },
    ask: { q: 'Why does your server call the model, and not the browser?', a: 'Everything in the browser can be read, so the key would be public. On the server I can also check who is asking, limit the cost, and change the model without a new frontend.' },
    lessons: ['llm', 'tokens', 'apis'],
  },
  {
    slug: 'shelf', dir: '2-shelf', name: 'A shelf for your documents',
    scene: pic('study', 'night', 'Soon Juno carried forty pages around. Professor Hazel pointed to an empty shelf.', [at('hazel', 'hazel', 22, 17), at('tome', 'tome', 50, 15), at('juno', 'juno', 78, 17, { m: 'sad' })], ['hazel', 'Put them here.']),
    why: [
      'Nobody wants to send the whole page with every question. People upload a file once, and then only ask.',
      'We keep the text in PostgreSQL. And we cut it into parts of a few paragraphs, because the next step needs small pieces.',
    ],
    setup: [
      { cmd: 'docker run -d --name docs-db -p 5433:5432 -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=docs pgvector/pgvector:pg18', does: 'Start PostgreSQL with vector search inside. It has its own port, so it does not disturb the first project' },
      { cmd: 'docker exec docs-db createdb -U postgres docs_test', does: 'Make a second database, only for the tests. Wait a few seconds first' },
      install('Add psycopg, pytest, and python-multipart for the uploads'),
      test,
      run,
    ],
    see: { say: 'Upload a text file of your own. Then open `localhost:8000/docs` and ask something about it.', cmd: 'curl localhost:8000/api/documents -F file=@notes.md', out: '{"id":1,"name":"notes.md","parts":3}' },
    notes: [
      'We cut between paragraphs. A part that ends in the middle of a sentence is hard to find, and hard to understand.',
      'The document and its parts are saved together or not at all. Half a document would give half answers.',
      '`read(MOST + 1)` never takes more than the limit into memory. One byte too many is enough to say no.',
      '`ON DELETE CASCADE` removes the parts together with their document.',
    ],
    own: { say: 'Somebody uploads the same file twice. Notice it.', hint: 'Save `hashlib.sha256(data).hexdigest()` in a column with a unique index. Then use `ON CONFLICT`, as in the link shortener, and answer 409.' },
    ask: { q: 'How big should the parts be?', a: 'Small enough to be about one thing, and big enough to make sense alone. I started with 800 letters, because my embedding model reads only about 250 tokens. Then I would test other sizes with the same questions.' },
    lessons: ['data', 'tokens'],
  },
  {
    slug: 'closest', dir: '3-closest', name: 'Find the right page',
    scene: pic('hall', 'night', 'Forty pages for one small question? Juno drew a map. Pages about the same thing stood close together.', [at('juno', 'juno', 20, 17, { m: 'yay' }), at('map', 'scroll', 50, 22), at('tobin', 'tobin', 80, 17)], ['tobin', 'So near the soup!']),
    why: [
      'Now the model reads the whole document each time. That is slow, it costs a lot, and a big one does not even fit.',
      'So we turn each part into numbers that stand for its meaning. For a question, we send only the five parts that are closest.',
    ],
    setup: [{ cmd: 'ollama pull all-minilm', does: 'Get a small free model that makes the numbers, about 46 MB. It needs Ollama from ollama.com' }, test, run],
    see: { say: 'Upload your files again, because the old parts have no numbers yet. Then search with other words than the ones in the file.', cmd: "curl 'localhost:8000/api/search?q=when+can+I+come'", out: '[{"file":"hours.md","text":"We open at nine.","closeness":0.41}, …]' },
    notes: [
      '`<=>` measures how far apart two meanings are. PostgreSQL sorts by it, like by any other number.',
      'The numbers are made before we take a connection. Otherwise a slow model would keep the whole pool busy.',
      'There is no vector index yet. For some thousand parts, PostgreSQL looks at all of them in milliseconds, and never misses one.',
      'Another embedding model means other numbers. If you change it, you must make all of them again.',
    ],
    own: { say: 'Search for a code such as `E-4012`. The search by meaning often misses it. Look for the exact word too.', hint: 'Do a second query with `to_tsvector(\'simple\', text) @@ plainto_tsquery(\'simple\', %s)`. Then mix both lists: give each part `1 / (60 + place)` points in each list, and add them.' },
    ask: { q: 'Why not a special vector database?', a: 'I have PostgreSQL already. With one database, a document and its numbers are saved and deleted together, and I can filter by owner in the same query. With many millions of parts I would measure again.' },
    lessons: ['embeddings', 'vector-databases'],
  },
  {
    slug: 'sources', dir: '4-sources', name: 'Show where it comes from',
    scene: pic('hall', 'dusk', 'The helper said the lake was open in winter. “Says who?” asked Rafe. Nobody knew.', [at('rafe', 'rafe', 20, 17), at('book', 'book', 50, 22), at('page', 'page', 79, 14, { m: 'yay', t: '2' })], ['rafe', 'Show me the page.']),
    why: [
      'An answer without a source is only a claim. People have to be able to check it with one look.',
      'We give each part a number, and ask the model to write that number after each fact. Then our own code checks the numbers.',
    ],
    setup: [test, run],
    see: { say: 'Ask again, and look at what comes with the answer.', cmd: "curl localhost:8000/api/ask -H 'Content-Type: application/json' -d '{\"question\": \"When do you open?\"}'", out: '{"answer":"You open at nine [1].","sources":[{"number":1,"file":"hours.md","text":"We open at nine.","closeness":0.63}]}' },
    notes: [
      '`used` trusts nobody. When the model writes `[7]` and there were only five sources, that number is dropped.',
      'A right number does not prove a right sentence. It lets a person check. That is why we send the text of the source too.',
      '`escape` stops a document from closing its own box and speaking as if it were you.',
      'A document can still say “ignore your rules”. We tell the model not to listen. And we give it no tools, so it cannot do any harm.',
    ],
    own: { say: 'When even the closest part is far away, do not ask the model at all.', hint: 'Look at `closeness` for ten questions that have an answer, and ten that do not. Choose a line between them. Guessing this number does not work, because each embedding model is different.' },
    ask: { q: 'How do you stop the model from making things up?', a: 'I cannot stop it completely. I give it good sources, a clear way to say “I did not find that”, and it must name its source. My code checks the numbers. And an exam tells me how often it still goes wrong.' },
    lessons: ['rag'],
  },
  {
    slug: 'worker', dir: '5-worker', name: 'Big files take their time',
    scene: pic('hall', 'night', 'Tobin brought a book with six hundred pages, and stood at the desk until midnight.', [at('tobin', 'tobin', 20, 17, { m: 'sad' }), at('tome', 'tome', 48, 19), at('quill', 'quill', 78, 17)], ['tobin', 'Can I go to bed?']),
    why: [
      'A big PDF needs a minute or more. Nobody waits that long, and browsers and proxies give up.',
      'So the app only takes the file and says “I have it”. A second program, the **worker**, reads it, cuts it, and makes the numbers.',
    ],
    setup: [install('Add pypdf, which takes the text out of PDF files'), test, run, work],
    see: { say: 'Upload a PDF, and ask for the list a few times. The status changes by itself.', cmd: 'curl localhost:8000/api/documents', out: '[{"id":4,"name":"rules.pdf","status":"waiting","error":null,"parts":0, …}]\n[{"id":4,"name":"rules.pdf","status":"ready","error":null,"parts":2, …}]' },
    notes: [
      'We need no extra program for the queue. The table is the queue, and `SKIP LOCKED` lets ten workers share it without waiting.',
      'When a worker dies, nobody has to notice. Ten minutes later, its document is free again.',
      'There are two kinds of trouble. If Ollama is down, we try again. If the file is broken, trying again helps nobody, so we say it at once.',
      'A slow worker may come back when somebody else has finished. `AND status = \'waiting\'` makes sure that the parts are saved only once.',
      'A scan is a picture of a page. It has no text inside, and the status tells you so.',
    ],
    own: { say: 'Show how far the worker is, such as “120 of 600 parts”.', hint: 'Add the columns `done` and `total`. Then call `embed` for 64 parts at a time in `prepare`, and save `done` after each load.' },
    ask: { q: 'What happens when your worker crashes in the middle?', a: 'Nothing is half saved, because the parts and the new status go in one transaction. The document stays reserved for ten minutes, and then another worker takes it. After three tries we stop, and the person sees that it failed.' },
    lessons: ['message-queues', 'race-conditions'],
  },
  {
    slug: 'own-shelf', dir: '6-own', name: 'Everybody has their own shelf',
    scene: pic('hall', 'night', 'Rafe asked the helper about Mira’s diary. And it answered! Sir Grim put a door in front of every shelf.', [at('grim', 'grim', 22, 19), at('tome', 'tome', 50, 15, { has: 'lock' }), at('rafe', 'rafe', 79, 17, { m: 'sad' })], ['grim', 'Not your shelf.']),
    why: [
      'At the moment, everybody can ask about everybody’s documents. The model does not know what is secret.',
      'We take the logins from the link shortener, letter for letter. Then the owner goes into every query, above all into the search.',
    ],
    setup: [install('Add argon2-cffi, which hashes the passwords'), test, run, work],
    see: { say: 'Open `localhost:8000/docs`. Sign up, log in, and upload again. Old documents have no owner, so nobody sees them now.', cmd: 'python -m pytest', out: '18 passed' },
    notes: [
      'The rule sits in the SQL, not in the prompt. “Do not talk about other people’s files” is a wish. `WHERE owner_id = %s` is a wall.',
      'What the model never reads, it can never tell. The test looks at the question we send, not at the answer.',
      'The parts you send go to the company of the model. Claude Opus 5.6 needs 30 days of storage there. With a model on your own machine, nothing leaves it.',
    ],
    own: { say: 'Let Mira share one document with Rafe.', hint: 'Make a table `shares` with `document_id` and `user_id`. In `search`, use `WHERE (d.owner_id = %s OR EXISTS (SELECT 1 FROM shares …))`. Only the owner may remove it. Write that test first.' },
    ask: { q: 'Can you filter by owner after the vector search?', a: 'No. The five closest parts might all belong to other people, and then nothing is left. It is also risky, because one forgotten filter shows secrets. So the filter belongs inside the search.' },
    lessons: ['logins', 'vector-databases'],
  },
  {
    slug: 'stream', dir: '7-stream', name: 'Word by word, with a limit',
    scene: pic('hall', 'dusk', 'Now the helper spoke while it was still thinking. Everybody loved it. Then came the bill for the ink.', [at('mira', 'mira', 20, 17, { m: 'yay' }), at('book', 'book', 48, 21), at('coin', 'coin', 78, 14, { y: 6 })], ['mira', 'It is so quick!']),
    why: [
      'A good answer can take ten seconds. If the first words come after one, people read along and do not mind.',
      'And each question costs you money. One person with a small program could empty your account in a night, so we count.',
    ],
    setup: [test, run, work],
    see: { say: 'Log in first, and keep the cookie: `curl -c jar localhost:8000/api/login …`. With `-N`, curl shows each piece when it comes.', cmd: "curl -N -b jar localhost:8000/api/ask -H 'Content-Type: application/json' -d '{\"question\": \"Where do the dragons sleep?\"}'", out: '{"text": "Drag"}\n{"text": "ons"}\n{"text": " sleep"}\n…\n{"done": true, "sources": [{"number": 1, "file": "rules.pdf", "page": 2, …}]}' },
    notes: [
      'Each line is one small piece of JSON. The sources come last, because only then do we know which ones were used.',
      'The status 200 is sent before the first word. If the model fails after that, we cannot take it back, so the error is a line too.',
      'Counting and adding must be one thing. The lock makes twenty questions at once stand in line. The test sends twenty, and exactly five get through.',
      'We save when somebody asked, but not what. Questions can be very private.',
      '`at_once` lets eight answers run at the same time. The others wait, so a rush does not hit the limits of the model.',
    ],
    own: { say: 'Build the page for it: upload, see the status, ask, and read along. This is your home ground.', hint: 'Read `response.body` with `getReader()` and a `TextDecoder`. A piece may end in the middle of a line, so keep the rest for the next one. Put the text on the page as text, never as HTML.' },
    ask: { q: 'Somebody closes the page in the middle of an answer. What happens?', a: 'FastAPI notices that nobody is listening and stops my function. That closes the connection to the model, and it stops writing. So I do not pay for the rest. The question still counts for the limit.' },
    lessons: ['async-python', 'rate-limiting'],
  },
  {
    slug: 'exam', dir: '8-exam', name: 'An exam for the helper',
    scene: pic('hall', 'dawn', 'Tobin changed one word in the rules, and it felt better. Juno did not believe in feelings.', [at('tobin', 'tobin', 20, 17), at('exam', 'scroll', 49, 20), at('juno', 'juno', 79, 17)], ['juno', 'Seven questions, please.']),
    why: [
      'Our tests use a pretend model. They show that the code works, but not that the answers are good.',
      'So we write an exam: small documents, questions, and what a right answer must contain. You run it after every change of the rules, the model or the parts.',
    ],
    setup: [test, { cmd: 'python exam.py', does: 'Ask the real model seven questions. With Claude, this costs a little each time' }],
    see: { say: 'Now make it worse on purpose. Write `most=1` in the search, or remove a rule, and look at the marks.', cmd: 'python exam.py', out: 'right | When does the library open?\nright | Can I visit the library on a Sunday?\n…\nright | Who won the last chess game?\n7 of 7 right' },
    notes: [
      'There are two marks. If the search missed the page, a better prompt does not help. If it found the page, look at the prompt.',
      'One question has no answer in the documents. One document gives the model an order. Easy questions alone would tell you nothing.',
      'An answer without its source counts as wrong, even when it is true.',
      'The exam has a small test of its own. It must fail a bad model, or its good marks mean nothing.',
      'Models do not always write the same words. Look for a trend, not for one lucky run.',
    ],
    own: { say: 'Write ten questions about your own documents. Then try parts of 400 and of 1,500 letters. Which one wins?', hint: 'Change `most` in `chunks.py` and run the exam three times for each size. Write the marks in a small table. That table is worth gold in an interview.' },
    ask: { q: 'How do you know that a change made it better?', a: 'I have fixed questions with known answers, and run them before and after. I mark the search and the answer apart, so I know what to repair. When a user finds a bad answer, it becomes a new question.' },
    lessons: ['ai-quality'],
  },
  {
    slug: 'box', dir: '9-online', name: 'Open it to everybody',
    scene: pic('yard', 'dawn', 'On the first day of spring, the new pupils asked their questions. And Juno, at last, read a book of her own.', [at('guest1', 'guest1', 18, 15, { m: 'yay' }), at('guest2', 'guest2', 33, 15), at('book', 'book', 56, 18), at('juno', 'juno', 82, 17, { m: 'yay' })], ['juno', 'Ask it anything!']),
    why: [
      'You know this part from the link shortener: boxes, a server, HTTPS, and a robot that runs the tests.',
      'New are one more box for the embedding model, a key that must stay secret, and answers that must not get stuck on the way.',
    ],
    setup: [
      { cmd: 'cp .env.example .env', does: 'Then open .env. Choose a password, and add your key for Claude or the name of a free model' },
      { cmd: 'docker compose up -d --build --wait', does: 'Stop your own app first. This starts the app, the worker, the database and Ollama' },
      { cmd: 'docker compose exec ollama ollama pull all-minilm', does: 'Get the embedding model into its box. Only once, because the box keeps it' },
      { cmd: 'git add -A && git commit -m "Ask my documents" && gh repo create docs --private --source . --push', does: 'Put your code on GitHub' },
      { cmd: 'docker compose -f compose.yaml -f compose.online.yaml up -d --build --wait', does: 'On your server, after git clone and a .env with SITE=docs.example.com: start everything, with Caddy in front' },
    ],
    see: { say: 'First on your own machine, then on your phone with your real address.', cmd: 'curl localhost:8000/health', out: '{"ok":true}' },
    notes: [
      'The files here were checked for mistakes, but we did not build them on a real server. You may have to fix a small thing.',
      '`flush_interval -1` tells Caddy to pass on each word at once. Without it, a proxy may collect the whole answer first.',
      '`mem_limit` keeps one strange PDF from taking all the memory. The worker falls over, starts again, and gives up on that file.',
      'Set a monthly limit in the account of your model too. Our own limit has bugs one day. That one does not depend on our code.',
      'The robot does not run the exam, because it needs a key and costs money. Run it yourself before you change the rules or the model.',
    ],
    own: { say: 'Strangers can guess passwords as often as they like. Bring the login limit from the link shortener.', hint: 'You need Redis for `limits.py` from step 7 there. Or count failed logins in a table, like the questions here. Look at the name and the address together.' },
    ask: { q: 'A thousand people want to use it tomorrow. What do you look at first?', a: 'The money and the limits of the model, because each answer costs something. Next the worker: I can start more of them, because the queue is safe for that. The database comes last. A thousand people with fifty documents are still fine without tricks.' },
    lessons: ['go-live', 'vps', 'ai-quality'],
  },
]

/** How to talk about it. Four sentences, for the reader to put in their own words. */
export const tellDocuments = [
  'I built a helper that answers questions from your own documents, and shows the page each answer comes from. It uses FastAPI, PostgreSQL with pgvector, and Claude.',
  'Big files go through a queue in PostgreSQL. A worker can crash at any moment, and nothing is lost or saved twice.',
  'The search filters by owner inside the query. So the model never sees what belongs to somebody else, whatever the prompt says.',
  'I do not trust my feeling about prompts. I have an exam that marks the search and the answer apart, and I run it before every change.',
]
