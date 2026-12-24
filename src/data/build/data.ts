import bank from '../../../examples/data/bank.js?raw'
import schema from '../../../examples/data/schema.sql?raw'
import orders from '../../../examples/data/Orders.jsx?raw'
import noOrders from '../../../examples/data/no-orders.sql?raw'
import type { Extra } from './types'

export const data: Extra = {
  examples: [
    {
      id: 'backend', tab: 'Backend', title: 'Move money without losing any',
      when: 'Use a **transaction** whenever two writes belong together: an order and its payment, a booking and its seat.',
      packages: ['pg'],
      setup: [
        { cmd: 'npm install pg', does: 'Add the PostgreSQL package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'docker run -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres', does: 'Start PostgreSQL on your machine' },
        { cmd: 'export DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres', does: 'In a second terminal, say where it is' },
        { cmd: 'psql "$DATABASE_URL" -f schema.sql', does: 'Create the tables' },
      ],
      files: [{ name: 'bank.js', code: bank }, { name: 'schema.sql', code: schema }],
      notes: [
        'All the steps use the same `db` connection. A transaction belongs to one connection, so `pool.query` in the middle would not be part of it.',
        '`balance >= $1` is checked in the same step that takes the money. Two transfers at once cannot both spend the last coin.',
        '`$1` keeps values and SQL apart. This is what stops **SQL injection**.',
      ],
      mistake: 'Reading the balance first, checking it in JavaScript, then writing. Another request can slip in between.',
      check: 'Tested on PGlite, a small version of real PostgreSQL.',
    },
    {
      id: 'frontend', tab: 'Frontend', title: 'Show long lists a page at a time',
      when: 'Use it for any list that keeps growing. The server sends twenty rows and a bookmark for the next twenty.',
      packages: ['@tanstack/react-query'],
      setup: [{ cmd: 'npm install @tanstack/react-query', does: 'Add the package to a React app, then wrap your app in its QueryClientProvider' }],
      files: [{ name: 'Orders.jsx', code: orders }, { name: 'bank.js', code: bank }],
      notes: [
        'The bookmark is the last id you saw. The database jumps straight there with its index. This is called **cursor paging**. The query is `ordersPage` in `bank.js`.',
        'Skipping rows by number looks simpler, but page 5,000 makes the database walk past everything before it.',
        'Loading, error and empty are three different screens. People meet all of them.',
      ],
      mistake: 'Using a number for the page while new orders arrive. Everything shifts by one, and people see the same row twice.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What does an index do, and why not index every column?',
      answer: [
        'An index keeps a column in sorted order with pointers to the rows. The database can jump to a value and does not have to read the whole table.',
        'Each index takes space, and every write has to update it. So I index the columns we search, join and sort by, and check with `EXPLAIN` that the index is used.',
      ],
      checking: 'That you know it speeds up reads and slows down writes.',
      trap: 'Expecting an index to help with everything. A search for “ends with” cannot use an ordinary one.',
      next: 'Does order matter in an index on two columns? Yes. An index on last name, then first name helps you find a last name, but not a first name alone. Think of a phone book.',
    },
    {
      kind: 'Backend', q: 'What is the N+1 problem?',
      answer: [
        'You load a list with one query, then run another query for every item in it. Fifty orders become fifty-one queries.',
        'Each one is quick, so it goes unnoticed until the list grows or the database moves further away. The trips add up.',
        'I would fetch everything in one query with a join, or in two: the orders, then all their customers at once. Counting queries per request in the logs makes it easy to spot.',
      ],
      checking: 'That you know it when you see it. It hides behind friendly code from an ORM.',
      trap: 'Adding a cache on top. The fifty queries are still there on the first visit.',
      next: 'How does an ORM cause it? It loads related data quietly when you touch it inside a loop. Ask for the related data up front.',
    },
    {
      kind: 'Backend', q: 'Two people buy the last ticket at the same moment. How do you sell it only once?',
      answer: [
        'I let the database decide in a single step: `UPDATE tickets SET sold = true WHERE id = 7 AND sold = false`. Then I look at how many rows changed. One person gets 1, the other gets 0 and sees “sold out”.',
        'If more has to happen in between, I lock the row inside a transaction with `SELECT … FOR UPDATE`, so the second person waits.',
      ],
      checking: 'That you spot the gap between checking and writing.',
      trap: 'Checking first and updating after. Both people pass the check before either one writes.',
      next: 'What if payment takes a minute? Do not hold a lock that long. Reserve the ticket with an expiry, and release it if the payment never comes.',
    },
    {
      kind: 'Backend', q: 'SQL or NoSQL for a new app?',
      answer: [
        'I would start with PostgreSQL. Most apps have users, orders and other things that belong together, and it keeps those connections correct. It can store loose JSON as well.',
        'I would choose something else for a clear reason: Redis for very quick short-lived data, or a store built for huge numbers of simple writes. Using both is common.',
      ],
      checking: 'That your choice follows from the data and how it is used.',
      trap: 'Saying “NoSQL because it scales”. PostgreSQL carries far more traffic than most products ever see.',
      next: 'What do you give up with a document store? Often joins and strict rules about shape, so your own code has to keep the data tidy.',
    },
    {
      kind: 'Coding', q: 'Write a query that finds everyone who has never ordered.',
      answer: [
        'I read it as “accounts where no order exists”, and SQL has almost those words: `NOT EXISTS`.',
        'The database can stop at the first order it finds for each person, and an index on `account_id` makes that quick. A `LEFT JOIN` that keeps the rows with no match works too.',
      ],
      code: { name: 'no-orders.sql', code: noOrders },
      checking: 'That you can turn a sentence into SQL, and say why it is quick.',
      trap: 'Using `NOT IN` with a column that can be empty. One `NULL` in the list, and the query returns nobody at all.',
      next: 'And people with no order in the last 30 days? Add the date to the inner `WHERE`. New people with no orders are included too, so ask if that is wanted.',
    },
  ],
}
