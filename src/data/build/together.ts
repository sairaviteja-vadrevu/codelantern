/** Code and questions for the group “Many things at once”. All in Python, because that is where its threads, processes and async differ most. */
import kettles from '../../../examples/concurrency/kettles.py?raw'
import blocking from '../../../examples/concurrency/main.py?raw'
import sizes from '../../../examples/threads/sizes.py?raw'
import primes from '../../../examples/threads/primes.py?raw'
import workers from '../../../examples/threads/workers.py?raw'
import seats from '../../../examples/race-conditions/seats.py?raw'
import tickets from '../../../examples/race-conditions/tickets.py?raw'
import ticketsSql from '../../../examples/race-conditions/tickets.sql?raw'
import onceEach from '../../../examples/race-conditions/once_each.py?raw'
import boxes from '../../../examples/deadlocks/boxes.py?raw'
import retry from '../../../examples/deadlocks/retry.py?raw'
import tidy from '../../../examples/deadlocks/tidy.py?raw'
import fetchPy from '../../../examples/async-python/fetch.py?raw'
import asyncMain from '../../../examples/async-python/main.py?raw'
import limited from '../../../examples/async-python/limited.py?raw'
import type { Extra } from './types'

const nothing = 'Tested with Python 3.14. It needs no packages.'
const run = (file: string, does: string) => ({ cmd: `python3 ${file}`, does })
const venv = { cmd: 'python3 -m venv .venv && source .venv/bin/activate', does: 'Give this project its own packages' }
const api = [venv, { cmd: 'pip install fastapi uvicorn', does: 'Add FastAPI and the server that runs it' }, { cmd: 'uvicorn main:app --reload', does: 'Start it, then open localhost:8000/docs' }]
const only = 'py' as const

export const together: Record<string, Extra> = {
  concurrency: {
    examples: [
      {
        id: 'kettles', tab: 'Waiting', title: 'Three waits in the time of one',
        when: 'Use this when your program mostly waits: for other servers, for a database, for files.',
        packages: [], only, check: nothing, setup: [run('kettles.py', 'See both ways, with their times')], files: [{ name: 'kettles.py', code: kettles }],
        notes: ['One by one takes three seconds. Together takes one.', 'There is still only one worker. It is not faster at working, it is better at waiting.', '`gather` gives the answers back in the order you asked, not in the order they came.'],
        mistake: 'Writing `await` in a loop, and thinking that it runs at the same time. Each `await` in a loop waits for the one before it.',
      },
      {
        id: 'api', tab: 'Backend', title: 'One line that stops everybody',
        when: 'Know this before you write your first `async def` in FastAPI. It is the most common reason why an API stands still.',
        packages: ['fastapi', 'uvicorn'], only, setup: api, files: [{ name: 'main.py', code: blocking }],
        notes: ['Five visitors at `/stuck` wait in line: 1.5 seconds for the last one. At `/thread` and `/wait`, all five are done after about 0.3 seconds.', 'If your code uses normal, waiting packages, write `def`. If everything in it can be awaited, write `async def`.', 'The threads for `def` are limited too, to 40 by default. Very slow work belongs in a queue.'],
        mistake: 'Adding `async` to every function because it sounds faster. With normal, waiting code inside, it makes your API slower.',
        more: { to: '/story/async-python', label: 'See Async Python' },
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between concurrency and parallelism?', answer: ['Concurrency means that many things are **going on**, and I switch between them. One cook with three pots does that.', 'Parallelism means that many things happen **at the very same moment**. That needs several workers, such as several cores. A program can have one without the other.'], checking: 'That you can say it simply, with your own example.', trap: 'Using both words for the same thing.', next: 'Does JavaScript in the browser have either? Concurrency yes, with the event loop. Parallelism only with web workers.' },
      { kind: 'Backend', q: 'A page asks five other services, one after the other, and takes two seconds. What do you do?', answer: ['First I check if the calls need each other’s answers. Those that do not can run at the same time, with `asyncio.gather`. Then the page takes as long as the slowest call.', 'Next I give every call a timeout, and decide what the page shows when one is missing. If one call is still slow, I look at caching it.'], checking: 'That you look for what depends on what, before you change the code.', trap: 'Adding more servers. Each visitor would still wait two seconds.', next: 'What if the third call needs the answer of the first? Then those two stay in a row, and the rest runs beside them.' },
      { kind: 'Backend', q: 'How do you know if a slow program is waiting or working?', answer: ['I look at the processor while it runs. If it is nearly idle, the program is **waiting**, for a database or a network. Then async or threads help.', 'If one core is at 100%, it is **working**. Then I need a better algorithm first, and after that more processes.'], checking: 'That you measure before you choose a tool.', trap: 'Starting with threads because they sound fast.', next: 'Which tool shows you the slow line? A profiler, such as `cProfile` or py-spy.' },
      { kind: 'Design', q: 'You double the number of workers, and it gets only 20% faster. Why?', answer: ['Some part cannot be shared. All workers wait for the same thing, such as one lock, one table or one slow disk. **Amdahl’s law** says that this part sets the limit.', 'So I look for what they share. More workers can even make it slower, because they spend more time on waiting and switching.'], checking: 'That you look for the shared thing.', trap: 'Answering with even more workers.', next: 'If 10% cannot be shared, how fast can it get? At most ten times as fast, however many workers there are.' },
    ],
  },
  threads: {
    examples: [
      {
        id: 'waiting', tab: 'Threads', title: 'Many downloads with a few threads',
        when: 'Use threads when you wait a lot, and your packages know nothing about `async`.',
        packages: [], only, check: 'Tested with Python 3.14, against a small server on the same computer. It needs no packages.', setup: [run('sizes.py', 'See how big two pages are')], files: [{ name: 'sizes.py', code: sizes }],
        notes: ['While a thread waits for the network, it lets go of the GIL. So the others can work.', 'A pool keeps a few threads and uses them again. A new thread for every address costs memory.', '`map` keeps the order, and raises the first error when you read the answers.'],
        mistake: 'Starting a thousand threads for a thousand addresses. The other side thinks that you attack it, and shuts you out.',
      },
      {
        id: 'working', tab: 'Processes', title: 'Hard sums on all your cores',
        when: 'Use processes when your program is busy with its own Python code: big sums, pictures, long texts.',
        packages: [], only, check: nothing, setup: [run('primes.py', 'Count the same primes with threads, then with processes')], files: [{ name: 'primes.py', code: primes }],
        notes: ['Four threads are about as slow as one, because of the GIL. Four processes really work side by side.', 'Everything you send to a process is copied. So send a few big pieces, not a million tiny ones.', 'Packages such as NumPy often let go of the GIL while they work. Then threads can be enough.'],
        mistake: 'Leaving out `if __name__ == \'__main__\':`. Each new process reads your file again, and would try to start processes too.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between a thread and a process?', answer: ['Threads live **inside one program** and share its memory. That makes them cheap, and it lets them step on each other’s toes.', 'A process is a **program of its own**, with its own memory. It is slower to start, and things must be copied across. But if one crashes, the others live on.'], checking: 'That you name shared memory first.', trap: 'Only saying that threads are “lighter”.', next: 'Which one do web servers use? Often both: a few processes, one for each core, and threads or async inside.' },
      { kind: 'Backend', q: 'What is the GIL, and when does it matter?', answer: ['It is one lock in normal Python. Only the thread that holds it can run Python code. It keeps Python’s own memory safe.', 'For programs that **wait**, it hardly matters, because a waiting thread lets go of it. For programs that **calculate**, threads do not help, and I use processes.'], checking: 'That you know both cases, and do not just say “Python cannot do threads”.', trap: 'Believing that the GIL protects your own data. It can still switch between reading and writing a number.', next: 'Is it going away? There is a version of Python without it, officially supported since 3.14. You have to choose it, and some packages are not ready.' },
      { kind: 'Coding', q: 'Write a pool of workers that take jobs from a queue. One bad job must not stop them.', answer: ['All workers take from one `Queue`, which is made for threads. Each works until it gets `None`, my sign for “go home”. I put in one `None` for each worker.', 'The `try` stands around a single job. So a job that fails is written down, and the worker takes the next one. The queue has a maximum size, so a fast producer cannot fill the memory.'], code: { name: 'workers.py', code: workers }, checking: 'That the program ends, and that errors are not lost.', trap: 'Putting in only one `None`. One worker goes home, and the others wait for ever.', next: 'When would you not write this yourself? Nearly always: `ThreadPoolExecutor` does it. In an app, a real job queue also survives a restart.' },
      { kind: 'Backend', q: 'You have to resize 10,000 pictures. Threads, processes or async?', answer: ['It is mostly calculating, so I start with **processes**, one for each core, and give each a pile of pictures. I send the file names, not the pictures, so that little is copied.', 'Then I measure. Many picture packages let go of the GIL while they work, so threads may be just as fast and simpler. Async does not help here, because there is almost nothing to wait for.'], checking: 'That you choose by the kind of work.', trap: 'Choosing async because it is the newest.', next: 'And if visitors upload them on a website? Then not in the request. The upload puts a job in a queue, and a worker does it.' },
    ],
  },
  'race-conditions': {
    examples: [
      {
        id: 'lock', tab: 'Threads', title: 'Sell five seats to fifty people',
        when: 'Use a lock when several threads of one program change the same thing.',
        packages: [], only, check: nothing, setup: [run('seats.py', 'See how many tickets it sells, with and without the lock')], files: [{ name: 'seats.py', code: seats }],
        notes: ['Without the lock, it sells about 50 tickets for 5 seats. Everybody saw a free seat before anybody took one.', 'Looking and taking stand in one `with`. That is the whole trick.', 'The slow payment is outside the lock, so nobody waits for the bank of somebody else.'],
        mistake: 'Locking only the line that writes. The old number was read before the lock, so it is still wrong.',
      },
      {
        id: 'database', tab: 'Backend', title: 'Let the database count',
        when: 'Use this in every app with more than one server. A lock in Python only works inside one process.',
        packages: ['psycopg', 'psycopg-pool'], only, check: 'Tested on PGlite, a small version of real PostgreSQL. It allows one connection, so two buyers at the very same moment were not tested.',
        setup: [venv, { cmd: 'pip install "psycopg[binary]" psycopg-pool', does: 'Add the PostgreSQL client' }, { cmd: 'docker run -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres', does: 'Start PostgreSQL on your machine' }, { cmd: 'export DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres', does: 'In a second terminal, say where it is' }, { cmd: 'psql "$DATABASE_URL" -f tickets.sql', does: 'Make the tables, with one show' }],
        files: [{ name: 'tickets.py', code: tickets }, { name: 'tickets.sql', code: ticketsSql }],
        notes: ['Checking and taking are one `UPDATE`. The second buyer waits for the first, and then sees the new number.', '`rowcount` tells you if there was a seat. You do not have to ask before.', 'The `CHECK` in the table is your safety net. Even a mistake somewhere else cannot sell seat number six.'],
        mistake: 'Reading the number with `SELECT`, looking at it in Python, and writing it back. Two servers can both read 1.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is a race condition? Give an example.', answer: ['The result depends on **who comes first**. Two requests both read “1 seat left”, both say yes, and I have sold one seat twice.', 'The pattern is nearly always the same: read, think, write. In between, somebody else has changed it. So I make the three steps one, with a lock or in the database.'], checking: 'A real example, not only the definition.', trap: 'Saying that it is just bad luck, and that it hardly ever happens. With enough visitors, it happens every day.', next: 'How do you test for it? Put a small sleep between reading and writing, and start fifty at once.' },
      { kind: 'Backend', q: 'Your app runs on four servers. Does a lock in Python still help?', answer: ['No. Each server has its own memory, so there would be four locks. I need something that all of them share.', 'Usually that is the **database**: one `UPDATE` with a condition, a unique rule, or `SELECT ... FOR UPDATE`. For work outside the database, I would use a lock in Redis that ends by itself.'], checking: 'That you see where a lock lives.', trap: 'Going straight to a lock in Redis when one line of SQL is enough.', next: 'What if the server crashes while it holds the lock in Redis? That is why it must end by itself. And the work should be safe to run twice.' },
      { kind: 'Coding', q: 'Many threads want the same slow thing. Load it once, and let the others wait.', answer: ['I keep one lock **for each key**. The first thread loads the value, and the others wait at that lock. When they get in, they look again, and it is there.', 'Threads that want another key do not wait. A second, very short lock protects the dictionary with the locks.'], code: { name: 'once_each.py', code: onceEach }, checking: 'That you look again after you got the lock.', trap: 'One big lock for everything. It is right, but now all threads wait for the slowest key.', next: 'What is this problem called? A cache stampede. It hits you when a popular entry runs out.' },
      { kind: 'Backend', q: 'What are optimistic and pessimistic locking?', answer: ['**Pessimistic** means: I lock first, because I expect trouble. `SELECT ... FOR UPDATE` does that, and the others wait.', '**Optimistic** means: I do not lock. The row has a version number, and I write only if it is still the one I read. If not, I start again. It is good when people rarely change the same thing.'], checking: 'That you choose by how often they meet.', trap: 'Optimistic without checking if a row was changed. Then you lose changes in silence.', next: 'What does the visitor see? “Somebody else changed this. Here is the new version.”' },
    ],
  },
  deadlocks: {
    examples: [
      {
        id: 'order', tab: 'Threads', title: 'Two locks, always in the same order',
        when: 'Use this whenever one step needs two locks, such as moving coins from one box to another.',
        packages: [], only, check: nothing, setup: [{ cmd: 'python3 -c "from boxes import Box, move; a, b = Box(1, 5), Box(2, 0); move(a, b, 3); print(a.coins, b.coins)"', does: 'Move three coins, in the folder with boxes.py' }], files: [{ name: 'boxes.py', code: boxes }],
        notes: ['It sorts the two boxes by number. So “1 to 2” and “2 to 1” both start with box 1.', 'The second way does not wait for ever. It gives up, lets go of everything, and says `False`.', '`with` and `finally` open the lock again, also after an error. A lock that stays closed stops everybody too.'],
        mistake: 'Calling a slow server while you hold a lock. If it does not answer, everybody behind you waits.',
      },
      {
        id: 'database', tab: 'Backend', title: 'When PostgreSQL ends your transaction',
        when: 'Use this for transactions that change several rows. Databases find deadlocks by themselves, and your code must be ready for it.',
        packages: ['psycopg'], only, check: 'Tested on PGlite, a small version of real PostgreSQL. It allows one connection, so the deadlock itself was played by a stand-in.',
        setup: [venv, { cmd: 'pip install "psycopg[binary]" psycopg-pool', does: 'Add the PostgreSQL client' }], files: [{ name: 'retry.py', code: retry }],
        notes: ['PostgreSQL notices the circle after about a second, and ends one of the two. The other goes on.', '`ORDER BY id FOR UPDATE` locks the rows in one order, so it rarely comes to that.', 'The whole transaction runs again, not only the last line. So everything in it must be safe to repeat.'],
        mistake: 'Sending an email inside the transaction. When it runs again, the email goes out twice.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is a deadlock, and how do you prevent it?', answer: ['Two workers each hold something, and wait for what the other one holds. Neither can go on.', 'The best way out is **one order**: everybody takes the locks in the same order, so there can be no circle. I also hold locks for a short time only, and use a timeout where I cannot choose the order.'], checking: 'That you can prevent it, not only define it.', trap: 'Saying “just use more locks”.', next: 'How is it different from a race condition? A race gives a wrong answer. A deadlock gives no answer at all.' },
      { kind: 'Coding', q: 'This class sometimes stops for ever, with only one thread. Find out why.', answer: ['A method that holds the lock calls another method, and that one asks for the **same lock**. A normal `Lock` does not know that it is already mine, so I wait for myself.', 'I move the real work into a method without a lock, `_add`, and both others call it while they hold the lock. An `RLock` also works, because the same thread may take it twice. But it hides who locks what.'], code: { name: 'tidy.py', code: tidy }, checking: 'That you know one thread is enough.', trap: 'Looking for a second thread that does not exist.', next: 'What does `RLock` cost? A little time, and it makes the code harder to follow.' },
      { kind: 'Backend', q: 'An app has stopped answering. The processor is idle, and there are no errors. What do you check?', answer: ['Idle and silent means that everybody is **waiting**. So I ask what for. For a Python process, `py-spy dump` shows where each thread stands. In PostgreSQL, `pg_stat_activity` shows who waits for a lock.', 'It is often not a real deadlock. All connections of the pool may be taken, or a call has no timeout. I would add timeouts everywhere, so that it ends in an error I can see.'], checking: 'That you have a way to look, instead of guessing.', trap: 'Restarting at once. It helps for an hour, and all the traces are gone.', next: 'How can a pool of connections deadlock? A request holds one connection and needs a second. When all do that, nobody gets one.' },
      { kind: 'Backend', q: 'What four things must be true for a deadlock?', answer: ['Only one can hold a thing. They hold one and wait for another. Nobody can take it away from them. And they wait in a **circle**.', 'If I break one of the four, it cannot happen. The circle is the easiest: one order for all. Or I break the second: take everything at once, or nothing.'], checking: 'That you use the list to find a way out.', trap: 'Learning the four names by heart, without saying which one you would break.', next: 'Which one does a timeout break? The third. After a while, the thing is given back.' },
    ],
  },
  'async-python': {
    examples: [
      {
        id: 'fetch', tab: 'Many calls', title: 'Ask ten addresses, five at a time',
        when: 'Use this when you need many answers from other servers, for example for a report or an import.',
        packages: ['httpx'], only, check: 'Tested against a small stand-in, not against the address in the code.', setup: [venv, { cmd: 'pip install httpx', does: 'Add an HTTP client that knows await' }, run('fetch.py', 'Ask for ten users')], files: [{ name: 'fetch.py', code: fetchPy }],
        notes: ['The semaphore lets five in. The sixth waits until one comes out.', 'Each answer is either data or an error. So one bad address does not cost you the other nine.', 'One client for all calls keeps its connections open. A new client each time is much slower.'],
        mistake: 'Using `requests` inside `async def`. It knows nothing of `await`, so everybody waits. Use httpx.',
      },
      {
        id: 'api', tab: 'Backend', title: 'Keep the API answering',
        when: 'Use `to_thread` for normal code that takes a moment, and `timeout` around everything that others answer.',
        packages: ['fastapi', 'uvicorn'], only, setup: api, files: [{ name: 'main.py', code: asyncMain }],
        notes: ['While one request makes its slow hash, others get their price. Without `to_thread`, they would wait.', 'This hash lets go of the GIL while it works. For slow code in pure Python, use a process or a queue.', 'After half a second, the visitor gets a clear 504, and not a page that loads for ever.'],
        mistake: 'Starting work with `create_task` and not keeping the task. Python may throw it away before it is done, and you never see its errors.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What does await really do?', answer: ['It says: I have to wait here, so let somebody else go on. The **event loop** then runs another task, and comes back to me when my answer is there.', 'Between two `await`s, nobody interrupts me. So one long sum without any `await` holds up everything.'], checking: 'That you know it is one thread.', trap: 'Saying that `await` starts a new thread.', next: 'I know this from JavaScript. What is different? In Python, calling an async function starts nothing. It only runs when you await it, or make a task of it.' },
      { kind: 'Backend', q: 'Threads or asyncio for an API?', answer: ['Both are good at waiting. **asyncio** can hold thousands of open connections with little memory, so it suits chats and many slow calls. But every package in it must know `await`.', 'With **threads**, normal packages just work, and the code is easier to read. For a usual app with a database, plain `def` in FastAPI is a fine start.'], checking: 'That you know the price of both.', trap: 'Saying that async makes your code run faster.', next: 'What limits you first? Usually the database. A thousand requests do not help if the pool has ten connections.' },
      { kind: 'Coding', q: 'Run a list of jobs, at most N at a time, and keep the order of the answers.', answer: ['I start N workers that take from **one shared list**. Each takes the next job as soon as it is free, and writes the answer to the right place.', 'With a semaphore it is shorter, but it makes one task for each job at once. For a million jobs, workers need far less memory. The `TaskGroup` waits for all, and stops the others when one fails.'], code: { name: 'limited.py', code: limited }, checking: 'That you do not work in groups of N. There, everybody waits for the slowest of each group.', trap: 'Adding the answers to a list as they come. Then the order is lost.', next: 'What if one job hangs? Put `asyncio.timeout` around it.' },
      { kind: 'Backend', q: 'Can you have a race condition with asyncio, with only one thread?', answer: ['Yes. At every `await`, others may go on, and they can change what I have just read. “Look into the cache, `await` the database, write to the cache” can load the same thing ten times.', 'If there is no `await` between reading and writing, it is safe inside one process. If there is one, I use an `asyncio.Lock`, or save the task itself.'], checking: 'That you know where the switching happens.', trap: 'Using `threading.Lock` in async code. It can stop the whole loop.', next: 'And with several processes? Then no lock in Python helps. Use the database.' },
    ],
  },
}
