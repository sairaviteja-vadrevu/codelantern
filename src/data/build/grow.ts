/** Code and questions for the last group of topics: when it grows. */
import tables from '../../../examples/sql-nosql/tables.sql?raw'
import documents from '../../../examples/sql-nosql/documents.sql?raw'
import jobsSql from '../../../examples/message-queues/jobs.sql?raw'
import queueJs from '../../../examples/message-queues/queue.js?raw'
import workerJs from '../../../examples/message-queues/worker.js?raw'
import exportJsx from '../../../examples/message-queues/Export.jsx?raw'
import onceJs from '../../../examples/message-queues/once.js?raw'
import limitServer from '../../../examples/rate-limiting/server.js?raw'
import shared from '../../../examples/rate-limiting/shared.js?raw'
import searchJsx from '../../../examples/rate-limiting/Search.jsx?raw'
import windowJs from '../../../examples/rate-limiting/window.js?raw'
import ordersJs from '../../../examples/microservices/orders.js?raw'
import stockJs from '../../../examples/microservices/stock.js?raw'
import breakerJs from '../../../examples/microservices/breaker.js?raw'
import checkout from '../../../examples/solid/checkout.js?raw'
import cardJsx from '../../../examples/solid/Card.jsx?raw'
import patternsJs from '../../../examples/solid/patterns.js?raw'
import emitter from '../../../examples/solid/emitter.js?raw'
import type { Extra } from './types'

const modules = { cmd: 'npm pkg set type=module', does: 'Let Node use import' }
const react = { cmd: 'npm install react react-dom', does: 'Add React, if your app does not have it yet' }
const standIn = 'Tested against PGlite, a small PostgreSQL that runs inside Node.'

export const grow: Record<string, Extra> = {
  'sql-nosql': {
    examples: [
      {
        id: 'tables', tab: 'Tables', title: 'Two tables that belong together',
        when: 'Use tables for the things your business depends on: users, orders, payments. The database then keeps them correct for you.',
        packages: [], check: standIn, setup: [{ cmd: 'createdb school', does: 'Make an empty PostgreSQL database' }, { cmd: 'psql school -f tables.sql', does: 'Run the file' }], files: [{ name: 'tables.sql', code: tables }],
        notes: ['`REFERENCES` means that a loan must belong to a real pupil. A mistake in your code cannot break that.', 'The name is saved once. If Tobin changes his name, you change one row.', '`JOIN` puts the two tables together for one question.'],
        mistake: 'Saving a list in one text column, such as “Cakes, Pens”. You cannot search it, count it or check it. Make a second table.',
      },
      {
        id: 'documents', tab: 'Documents', title: 'Things of any shape, in PostgreSQL',
        when: 'Use a `jsonb` column when each row has different details. You get documents without a second database.',
        packages: [], check: standIn, setup: [{ cmd: 'createdb shop', does: 'Make an empty PostgreSQL database' }, { cmd: 'psql shop -f documents.sql', does: 'Run the file' }], files: [{ name: 'documents.sql', code: documents }],
        notes: ['What every product has is a normal column. Only the odd details go in the document.', '`@>` means “contains”. The GIN index makes it quick.', '`->>` always gives back text, so turn it into a number before you calculate.'],
        mistake: 'Putting everything in one document because it feels easy. Then nothing checks that a price is really there.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'SQL or NoSQL: how do you choose?', answer: ['I start with SQL. It keeps data correct, and it can answer questions I have not thought of yet. Most apps never outgrow it.', 'I choose something else for a clear reason. A document database when each thing has its own shape and is read whole. A key-value store such as Redis when I only look things up by key and speed matters most.'], checking: 'That you decide by how the data is used, not by fashion.', trap: 'Saying “NoSQL, because it scales”. SQL databases serve very large sites too.', next: 'What kinds of NoSQL are there? Document, key-value, wide-column and graph.' },
      { kind: 'Backend', q: 'What does ACID mean?', answer: ['Four promises about a transaction. **Atomic**: all of it happens, or nothing. **Consistent**: the rules of the database still hold after it. **Isolated**: people working at the same time do not see each other’s half-finished work. **Durable**: once it says “saved”, a power cut does not lose it.', 'The usual example is moving money. Both accounts change, or neither does.'], checking: 'That you can explain each word with an example.', trap: 'Saying that no NoSQL database has transactions. MongoDB has them too.', next: 'Is isolation always perfect? No. There are levels, and the strictest one is slower.' },
      { kind: 'Backend', q: 'What is the CAP theorem, in simple words?', answer: ['When data lives on several computers, the network between them will break one day. At that moment you must choose. Either you answer with data that may be old (**availability**), or you say “sorry, not now” so that nobody sees a wrong answer (**consistency**).', 'For a number of likes, I take the old number. For a bank balance, I take the “sorry”.'], checking: 'That you know the choice comes only when the network breaks.', trap: 'Saying “pick two of three”. You cannot choose to have a network that never breaks.', next: 'And when the network is fine? You still choose between fast answers and the newest data.' },
      { kind: 'Backend', q: 'Your one database gets too slow. What do you do, in order?', answer: ['First I look for the slow queries and add the missing indexes. That is often enough. Then I cache what is read often, and take a bigger machine.', 'If reads are the problem, I add **replicas**, which are copies for reading. Only at the very end do I use **sharding**: splitting the rows over several databases, for example by customer. It makes many things harder.'], checking: 'That you do the cheap things first.', trap: 'Starting with sharding.', next: 'What can go wrong with a replica? It is a little behind, so a person may not see what they just saved.' },
    ],
  },
  'message-queues': {
    examples: [
      {
        id: 'queue', tab: 'Backend', title: 'A job queue in the database you have',
        when: 'Use it for emails, reports and pictures. With a few hundred jobs a second or fewer, you often need no extra system.',
        packages: ['pg'], check: 'Tested against PGlite, a small PostgreSQL that runs inside Node. It allows one connection, so two workers at the very same moment were not tested.',
        setup: [{ cmd: 'npm install pg', does: 'Add the PostgreSQL client' }, modules, { cmd: 'psql "$DATABASE_URL" -f jobs.sql', does: 'Make the table for the jobs' }],
        files: [{ name: 'queue.js', code: queueJs }, { name: 'worker.js', code: workerJs }, { name: 'jobs.sql', code: jobsSql }],
        notes: ['`SKIP LOCKED` lets many workers take jobs side by side, and each gets a different one.', 'A crashed worker cannot say “I failed”. So every job comes back after a minute, unless it was marked as done.', 'After five tries it stops, and the row stays with its error. Look at those rows every day.', 'Big queues have the same ideas with other names: BullMQ, RabbitMQ, Amazon SQS and Kafka.'],
        mistake: 'A job that takes longer than the minute it is hidden for. A second worker then starts it too. Hide it for longer, or make the job smaller.',
      },
      {
        id: 'export', tab: 'Frontend', title: 'Show that work is going on',
        when: 'Use it when something takes more than a few seconds: an export, a video, a big import.',
        packages: ['react'], setup: [react], files: [{ name: 'Export.jsx', code: exportJsx }],
        notes: ['The server answers at once with a job id. The page then asks every two seconds.', 'It stops asking when the job is ready, and when the person leaves the page.', '`role="status"` makes a screen reader say the news.'],
        mistake: 'Keeping one request open until the file is ready. Something in between often closes it after 30 or 60 seconds.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'Why would you put a queue between two parts of an app?', answer: ['Three reasons. The person gets an answer at once, because slow work happens later. A sudden rush only makes the queue longer, and nothing falls over. And if the worker is down, the jobs wait and are not lost.', 'The price: the work is not done yet when I say “okay”, and there is one more thing to watch.'], checking: 'That you also name the price.', trap: 'Using a queue when the person needs the result right now, such as a login.', next: 'How do you know it is in trouble? Measure how old the oldest job is.' },
      { kind: 'Coding', q: 'The queue sometimes brings a job twice. Make sure the work happens once.', answer: ['I give every job an id, and remember which ids are done. If the id is there already, I return the old answer.', 'I save the promise itself, so two calls at the same moment share one piece of work. If it fails, I forget the id, so it can be tried again. In a real app the list lives in the database, not in memory.'], code: { name: 'once.js', code: onceJs }, checking: 'That you handle failures, and two calls at the same time.', trap: 'Saving the id only after the work is done. Two quick calls would both start.', next: 'And if it crashes between sending the email and writing the id? Then it is sent twice. Give the id to the email service too, if it accepts one.' },
      { kind: 'Backend', q: 'What do “at most once”, “at least once” and “exactly once” mean?', answer: ['At most once: the job may get lost, but never runs twice. At least once: it never gets lost, but may run twice. Most queues promise this one.', 'Exactly once, from end to end, is very hard, because a crash can come between doing the work and saying that it is done. So I take at least once, and make the job safe to repeat.'], checking: 'That you do not simply believe in “exactly once”.', trap: 'Promising exactly once because a product page says so.', next: 'Which jobs are safe to repeat? “Set the status to paid” is. “Add 10 euros” is not.' },
      { kind: 'Backend', q: 'What is the difference between a queue and an event stream such as Kafka?', answer: ['In a queue, a job is for one worker, and is gone when it is done. It is like a note on a shelf.', 'A stream is like a diary. Events stay for days, in order, and many readers can each read it at their own speed, also from the start. I use a queue for “do this”, and a stream for “this happened”.'], checking: 'That you choose by who needs the message.', trap: 'Taking Kafka for a few hundred emails a day.', next: 'Does Kafka keep the order? Only inside one partition, so events of one customer should go to the same one.' },
    ],
  },
  'rate-limiting': {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'Limit an API and a login page',
        when: 'Add it before you open an API to the world. A login page needs a stricter limit than the rest.',
        packages: ['express', 'express-rate-limit'], setup: [{ cmd: 'npm install express express-rate-limit', does: 'Add the packages' }, modules], files: [{ name: 'server.js', code: limitServer }],
        notes: ['The package sends `Retry-After` for you.', '`trust proxy` matters. Without it, everybody behind your load balancer looks like one single caller.', 'At the login, only wrong tries count. People who type the right password are never stopped.', 'The counts live in memory, so each server counts for itself. The next tab solves that.'],
        mistake: 'Setting `trust proxy` to `true`. Then anybody can write a false address in a header and escape the limit. Give the exact number of proxies.',
      },
      {
        id: 'shared', tab: 'Many servers', title: 'Count together in Redis',
        when: 'Use it as soon as you have more than one server.',
        packages: ['redis'], check: 'Tested with a small stand-in, not with a real Redis server.', setup: [{ cmd: 'npm install redis', does: 'Add the Redis client' }, modules], files: [{ name: 'shared.js', code: shared }],
        notes: ['`INCR` adds one and gives back the new number in one step, so two servers cannot count the same request.', 'Every key ends by itself, so Redis does not fill up.', 'Decide what happens when Redis is down. Most sites let people in. A login page may prefer to say no.'],
        mistake: 'Reading the number, adding one, and writing it back. Two servers can read the same number, and one request is not counted.',
      },
      {
        id: 'search', tab: 'Frontend', title: 'Ask less, and take no for an answer',
        when: 'Use it for every search box that searches while you type.',
        packages: ['react'], setup: [react], files: [{ name: 'Search.jsx', code: searchJsx }],
        notes: ['Waiting 300 ms turns five requests into one. This is called **debouncing**.', '`abort` drops the old search, so a slow old answer cannot replace a new one.', 'On a 429, it tells the person how long to wait. It does not simply ask again.'],
        mistake: 'Trying again at once after a 429. You make the problem bigger, and stay blocked for longer.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'Why does an API need a rate limit?', answer: ['So that one caller cannot take everything. That can be an attacker, but often it is a customer with a mistake in a loop.', 'It also slows down people who guess passwords, and it keeps the bill small when each request costs money.'], checking: 'That you think of honest mistakes too, not only of attacks.', trap: 'Saying it stops a big attack from thousands of computers. That needs help from the network, such as a CDN.', next: 'What do you count by? By API key or user if I know them, and by address if I do not.' },
      { kind: 'Coding', q: 'Allow at most N requests in any 60 seconds for each caller.', answer: ['I keep the times of the last requests for each caller. For a new one, I throw away the times older than 60 seconds and count the rest. If there is room, I add the new time.', 'It is exact, but it keeps one number per request. For millions of callers I would take a token bucket, which needs only two numbers.'], code: { name: 'window.js', code: windowJs }, checking: 'That you know what it costs in memory.', trap: 'Also saving the requests you refused. A caller who keeps trying then never gets in again.', next: 'This map grows forever. How do you clean it up? Remove callers whose list is empty, now and then.' },
      { kind: 'Backend', q: 'Fixed window, sliding window, token bucket: what is the difference?', answer: ['A **fixed window** counts per minute on the clock. It is simple, but somebody can send 100 at 10:00:59 and 100 more at 10:01:00.', 'A **sliding window** looks at the last 60 seconds from now, so that trick fails. A **token bucket** fills up slowly and allows a short rush. That suits real people, who click a lot and then read.'], checking: 'That you know the problem at the edge of a fixed window.', trap: 'Naming only one, and calling it the best.', next: 'Which one would you ship? A fixed window for a simple API, a token bucket when short bursts are normal.' },
      { kind: 'Backend', q: 'You have ten servers. How do you count together?', answer: ['All of them add to the same counter in Redis, with one step that adds and reads at the same time. The key has the caller and the current minute, and it ends by itself.', 'It costs a small trip for each request. If that is too slow, each server gets a part of the limit and counts alone. That is less exact, but fast.'], checking: 'That you see the race when you read and write in two steps.', trap: 'Forgetting to say what happens when Redis is down.', next: 'Where else could you do it? Before your servers, in the API gateway or the CDN.' },
    ],
  },
  microservices: {
    examples: [
      {
        id: 'two', tab: 'Backend', title: 'Two small apps, one of them down',
        when: 'Use this shape for every call to another app, also to somebody else’s, such as a payment service.',
        packages: ['express'], setup: [{ cmd: 'npm install express', does: 'Add Express' }, modules, { cmd: 'node stock.js', does: 'Start the first app, on port 3002' }, { cmd: 'node orders.js', does: 'Start the second one in another terminal, on port 3001' }],
        files: [{ name: 'orders.js', code: ordersJs }, { name: 'stock.js', code: stockJs }, { name: 'breaker.js', code: breakerJs }],
        notes: ['Stop `stock.js` and open `localhost:3001/product/lantern`. The page still answers, with “unknown”.', 'The 500 ms limit matters most. Without it, one slow app makes every app before it slow too.', 'The breaker stops asking after three failures, and tries again after ten seconds.', '“No such item” is an answer, not a failure, so it does not count.'],
        mistake: 'Letting two apps use the same tables. You can then never change a table without breaking the other one. Each app keeps its own data.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'Monolith or microservices for a new product?', answer: ['A monolith, with tidy parts inside. A small team can change everything in one place, test it together, and ship it once.', 'I split a part off when there is a real reason. Perhaps many teams block each other, or one part needs far more power than the rest.'], checking: 'That you do not choose the complicated way by reflex.', trap: 'Saying that a monolith is old or bad. Many large companies run one happily.', next: 'How do you prepare for a later split? Clear borders between the parts, and no part reads another part’s tables.' },
      { kind: 'Backend', q: 'How do services talk to each other?', answer: ['When I need the answer now, I call it directly, with HTTP or gRPC, and with a time limit.', 'When I only want to say that something happened, I send an event through a queue: “order 9 was paid”. The email app and the stock app listen. If one is down, it catches up later. I prefer this where I can, because the apps then need each other less.'], checking: 'That you know when each one fits.', trap: 'Building long chains of direct calls. If five apps must all answer, each small failure breaks the page.', next: 'What sits between browsers and all these apps? An API gateway: one front door that checks logins and sends requests on.' },
      { kind: 'Backend', q: 'An order touches three services, and the third one fails. What now?', answer: ['One transaction cannot cover three databases easily. So each step gets a step that undoes it. If the delivery fails, I give the money back and put the item back in stock.', 'This is called a **saga**. For a moment, the data does not match everywhere, so the order shows “in progress” until all steps are done.'], checking: 'That you accept a short time where things do not match, and plan for it.', trap: 'Pretending that a normal transaction works across services.', next: 'What if undoing fails too? Try again from a queue, and in the end tell a person.' },
      { kind: 'Backend', q: 'A page is slow, and ten services are involved. How do you find the slow one?', answer: ['With **tracing**. The first service gives the request an id and passes it on with every call. A tool such as Jaeger then draws one picture that shows how long each part took.', 'The same id goes in every log line. Then I can read the whole journey of one request in one search.'], checking: 'That you know this must be there before the problem comes.', trap: 'Reading the logs of ten apps by hand and comparing times.', next: 'Which standard would you use? OpenTelemetry, because many tools understand it.' },
    ],
  },
  solid: {
    examples: [
      {
        id: 'checkout', tab: 'Backend', title: 'A checkout that takes any payment',
        when: 'Use it when one step can happen in several ways, or when a test must not send real emails or charge real cards.',
        packages: [], check: 'Tested with Node. It needs no packages.', setup: [modules], files: [{ name: 'checkout.js', code: checkout }],
        notes: ['`Checkout` never says “card” or “voucher”. That is the **strategy** pattern.', 'It gets `payment` and `sendMail` from outside. This is called **dependency injection**. In a test, you hand in a fake.', 'All five rules are in this small file. See if you can find them.'],
        mistake: 'Doing this for things that have only one way. An interface with one single version is just an extra file to open.',
      },
      {
        id: 'card', tab: 'Frontend', title: 'Small parts, not twenty switches',
        when: 'Use it when a component gets a new `showThis` or `hideThat` every week.',
        packages: ['react'], setup: [react], files: [{ name: 'Card.jsx', code: cardJsx }],
        notes: ['The sale is a new part. Nobody had to open `Card` to add it.', 'React has no classes to inherit from here. Putting parts together does the same job, and is easier to follow.', '`Intl.NumberFormat` comes with the browser, and writes prices correctly.'],
        mistake: 'Splitting too early. If two things look the same today but change for different reasons, let them be two things.',
      },
      {
        id: 'patterns', tab: 'Patterns', title: 'Four patterns you will meet',
        when: 'Read it to learn the names. You have probably used all four already.',
        packages: [], check: 'Tested with Node. `toSorted` needs Node 20 or newer.', setup: [modules], files: [{ name: 'patterns.js', code: patternsJs }],
        notes: ['**Strategy**: choose how. **Adapter**: make it fit. **Factory**: decide what to make. **Decorator**: add a little around it.', 'In JavaScript, a pattern is often just a function. It does not need a class.', 'The fifth one, **observer**, is in the interview questions.'],
        mistake: 'Looking for a place to use a pattern. Start with the problem. If it is an old one, the pattern has a name for the answer.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'Explain SOLID in simple words.', answer: ['**S**: one piece, one job. **O**: add new things without changing what works. **L**: if it calls itself a door, it must open like a door. **I**: do not force code to know things it does not need. **D**: depend on a promise, not on one special tool.', 'They all want the same: a change in one place should not break another place.'], checking: 'That you understand the goal, and not only five names.', trap: 'Reciting the definitions with no example.', next: 'Which one do you use most? S. If a piece has one job, the others are much easier.' },
      { kind: 'Coding', q: 'Build a small event emitter with `on` and `emit`.', answer: ['I keep a set of functions for each event name. `on` adds one and gives back a function that removes it again. `emit` calls them all.', 'I go through a copy, because a listener may remove itself while I am calling them. Giving back a “stop” function also makes it hard to forget the cleaning up.'], code: { name: 'emitter.js', code: emitter }, checking: 'That you think about removing listeners.', trap: 'No way to stop listening. The old functions then stay in memory, which is a leak.', next: 'What if one listener throws an error? Here the others are not called. You could catch it, log it and go on.' },
      { kind: 'Design', q: 'What does “composition over inheritance” mean?', answer: ['Inheritance says “this is a kind of that”. Composition says “this has one of those”. With inheritance, a change in the parent reaches every child, also those you forgot.', 'With composition, I put small parts together and can swap one. A car has an engine. It is not a kind of engine.'], checking: 'That you know why deep family trees of classes hurt.', trap: 'Saying that inheritance is always wrong. A custom error that extends `Error` is fine.', next: 'Where do you see it in React? Everywhere: components inside components, and hooks.' },
      { kind: 'Design', q: 'Is a singleton a good idea?', answer: ['A singleton is one object that the whole app shares. For a pool of database connections, one is exactly right.', 'The problem is reaching for it from everywhere. Then you cannot see who uses it, and tests disturb each other. So I make one at the start, and hand it to the parts that need it.'], checking: 'That you can see both sides.', trap: 'Only showing how to write one, with no word about tests.', next: 'How do you make one? Put it in a module. In Python and in JavaScript, a module runs once, and everybody gets the same object.' },
    ],
  },
}
