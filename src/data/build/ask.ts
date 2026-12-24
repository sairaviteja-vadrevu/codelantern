/** Code and questions for the group “Ask a database”. */
import school from '../../../examples/sql-joins/school.sql?raw'
import loans from '../../../examples/sql-joins/loans.js?raw'
import report from '../../../examples/sql-grouping/report.js?raw'
import second from '../../../examples/sql-grouping/second.sql?raw'
import usersSql from '../../../examples/sql-indexes/users.sql?raw'
import users from '../../../examples/sql-indexes/users.js?raw'
import slow from '../../../examples/sql-indexes/slow.sql?raw'
import duplicates from '../../../examples/sql-indexes/duplicates.sql?raw'
import pupils from '../../../examples/mongodb/pupils.js?raw'
import mongoReport from '../../../examples/mongodb-aggregation/report.js?raw'
import type { Extra } from './types'

const modules = { cmd: 'npm pkg set type=module', does: 'Let Node use import' }
const postgres = [
  { cmd: 'docker run -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres', does: 'Start PostgreSQL on your machine' },
  { cmd: 'export DATABASE_URL=postgres://postgres:dev@localhost:5432/postgres', does: 'In a second terminal, say where it is' },
]
const pg = { cmd: 'npm install pg', does: 'Add the PostgreSQL package' }
const mongo = { cmd: 'docker run -p 27017:27017 mongo', does: 'Start MongoDB on your machine' }
const onPglite = 'Tested on PGlite, a small version of real PostgreSQL.'
const onStandIn = 'Tested against a small stand-in for MongoDB, not against a real server.'

export const ask: Record<string, Extra> = {
  'sql-joins': {
    examples: [
      {
        id: 'backend', tab: 'Backend', title: 'Ask once, and get it all',
        when: 'Use a join whenever one page shows things from two tables, such as an order and the name of the customer.',
        packages: ['pg'], check: onPglite,
        setup: [pg, modules, ...postgres, { cmd: 'psql "$DATABASE_URL" -f school.sql', does: 'Make the tables, with a few rows' }],
        files: [{ name: 'loans.js', code: loans }, { name: 'school.sql', code: school }],
        notes: ['One query gives back names and titles together. You do not need a loop that asks for each name.', 'In `tower`, the rule `l.back IS NULL` stands in the `ON` part. In `WHERE` it would lose pupils who have no book.', 'The two indexes on `loans` help the joins. PostgreSQL does not make them for you.'],
        mistake: 'Joining two lists that both belong to one pupil, such as loans and prizes. You get every loan with every prize, and all your counts are too high.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between INNER JOIN and LEFT JOIN?', answer: ['An **inner** join keeps only rows that have a partner in both tables. A **left** join keeps every row of the first table, and fills the other side with `NULL` when there is no partner.', 'I use a left join when “nothing” is also an answer: customers with no orders, or books that nobody borrowed.'], checking: 'That you can give an example, and not only draw two circles.', trap: 'Adding a `WHERE` on the second table afterwards. It drops the `NULL` rows, and your left join is an inner join again.', next: 'And RIGHT and FULL JOIN? Right is left with the tables swapped. Full keeps the lonely rows of both sides.' },
      { kind: 'Backend', q: 'Your query has a join, and suddenly each order shows up three times. Why?', answer: ['One order matches three rows in the other table, for example three payments. A join makes one row for **each pair**, so that is correct, but not what I wanted.', 'I first ask what one row should stand for. Then I add up the payments per order in a subquery, and join that. If I only want to know whether there is one, I use `EXISTS`.'], checking: 'That you know where the extra rows come from.', trap: 'Putting `DISTINCT` on top. The page looks right, but sums are still wrong, and the database does more work.', next: 'How do you notice it early? Compare `count(*)` before and after you add the join.' },
      { kind: 'Backend', q: 'How do you store that pupils have many clubs, and clubs have many pupils?', answer: ['With a third table, `memberships`, with one row for each pair: `pupil_id` and `club_id`. Both are foreign keys, and together they are the primary key. So nobody can join the same club twice.', 'It is also the right place for facts about the pair, such as the day they joined.'], checking: 'That you know many-to-many, and can name the key.', trap: 'A column with “1,5,9” in it. No foreign key can check it, and searching it is slow.', next: 'Which extra index do you need? One that starts with `club_id`, for the question “who is in this club?”.' },
      { kind: 'Backend', q: 'What does NULL do in a comparison?', answer: ['`NULL` means “not known”. So `NULL = NULL` is not true, it is `NULL` again, and `WHERE` drops the row. I use `IS NULL`, or `IS DISTINCT FROM` to compare two columns that can be empty.', 'It has a famous trap. `id NOT IN (SELECT …)` finds nothing at all if the list holds one `NULL`. `NOT EXISTS` does what people expect.'], checking: 'That you have met this in real life.', trap: 'Treating it as zero or as an empty text.', next: 'How do you show something else instead? `coalesce(title, \'no book\')`.' },
    ],
  },
  'sql-grouping': {
    examples: [
      {
        id: 'backend', tab: 'Backend', title: 'The numbers for a chart',
        when: 'Use it for every dashboard: orders per month, new users per week, sales per country.',
        packages: ['pg'], check: onPglite,
        setup: [pg, modules, ...postgres, { cmd: 'psql "$DATABASE_URL" -f school.sql', does: 'Make the tables, with a few rows' }],
        files: [{ name: 'report.js', code: report }, { name: 'school.sql', code: school }],
        notes: ['`generate_series` makes a row for each month. So a month with no loans shows a 0, and your chart has no hole.', '`FILTER` counts only some rows of the group. You get two numbers in one go.', 'The database sends three small rows, not thousands of loans that your code then has to count.'],
        mistake: 'Fetching every row and counting in your code. It works with 100 rows on your laptop, and falls over with a million.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between WHERE and HAVING?', answer: ['`WHERE` chooses **rows**, before they are grouped. `HAVING` chooses **groups**, afterwards. So only `HAVING` can use `count(*)` or `sum(…)`.', 'If a rule works in `WHERE`, I put it there. Then the database has fewer rows to group.'], checking: 'That you know in which order a query runs.', trap: 'Putting everything in `HAVING`, because it also works sometimes.', next: 'What is the order? FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.' },
      { kind: 'Coding', q: 'Find the second highest pay in each team.', answer: ['I give each person a place within their team, with a window function. Then I keep place 2.', 'I use `dense_rank`, so two people who share first place do not hide the second pay. With `row_number`, one of the two would be “second”, which is wrong here. I would ask what they want in that case.'], code: { name: 'second.sql', code: second }, checking: 'That you think about ties, and ask.', trap: 'Ordering and taking `LIMIT 1 OFFSET 1`. That works for one team only.', next: 'What if a team has only one pay? Then it is not in the result. Ask if it should be.' },
      { kind: 'Backend', q: 'What is the difference between count(*), count(column) and count(DISTINCT column)?', answer: ['`count(*)` counts rows. `count(column)` counts the rows where that column is not `NULL`. `count(DISTINCT column)` counts how many different values there are.', 'After a left join it matters a lot. A customer with no orders is still one row, so `count(*)` says 1, and `count(orders.id)` says 0.'], checking: 'That you know the left join trap.', trap: 'Thinking that `count(1)` is faster than `count(*)`. It is the same.', next: 'Counting a huge table is slow in PostgreSQL. Would a rough number do? `pg_class.reltuples` has one.' },
      { kind: 'Design', q: 'The dashboard adds up millions of orders, and it is slow. What do you do?', answer: ['First I look at the plan, and make sure that it reads only the days on the screen. An index on the date may be enough.', 'If not, I save the sums. A **materialized view** or a small table holds the total per day, and a job brings it up to date. Old days do not change, so only today must be counted again.', 'I tell people how fresh the numbers are. “From 5 minutes ago” is fine for most dashboards.'], checking: 'That you go step by step, and talk about fresh or fast.', trap: 'Reaching for a new analytics database on day one.', next: 'And when it really gets big? Then a column database, such as ClickHouse or BigQuery, is made for this.' },
    ],
  },
  'sql-indexes': {
    examples: [
      {
        id: 'backend', tab: 'Backend', title: 'One account for each email',
        when: 'Use a **unique index** for everything that may exist only once: emails, usernames, order numbers.',
        packages: ['pg'], check: onPglite,
        setup: [pg, modules, ...postgres, { cmd: 'psql "$DATABASE_URL" -f users.sql', does: 'Make the table and its index' }],
        files: [{ name: 'users.js', code: users }, { name: 'users.sql', code: usersSql }],
        notes: ['The index does two jobs. It finds the account quickly, and it refuses a second one.', 'The index holds `lower(email)`. So the query must also ask for `lower(email)`.', 'The code does not look first. It tries, and turns the error into words that people understand.'],
        mistake: 'Asking “is this email free?” and then saving. Two people can ask at the same moment, and both hear yes.',
      },
      {
        id: 'slow', tab: 'A slow query', title: 'Find it, mend it, look again',
        when: 'Use these steps each time a page gets slow, and you think that it is the database.',
        packages: [], check: onPglite,
        setup: [{ cmd: 'psql "$DATABASE_URL"', does: 'Open your own database, and put in the names of your own table' }],
        files: [{ name: 'slow.sql', code: slow }],
        notes: ['`EXPLAIN` guesses. `EXPLAIN ANALYZE` really runs it, so be careful with `UPDATE` and `DELETE`.', 'Compare the guessed rows with the real rows. If they are far apart, run `ANALYZE orders`.', 'Without `CONCURRENTLY`, nobody can write to the table until the index is ready.'],
        mistake: 'Testing with 50 rows. With so few, PostgreSQL reads the whole table anyway, because that is faster. Test with as many rows as you will have.',
      },
    ],
    interview: [
      { kind: 'Backend', q: 'You have an index on (country, city). Which questions can use it?', answer: ['Questions about the country, and about the country **and** the city. It is sorted by country first, and by city inside each country.', 'For the city alone it helps little, as a phone book does not help you find everybody called Anna. So I put the column that I compare with `=` first, and the one for a range or for sorting last.'], checking: 'The **leftmost prefix** rule.', trap: 'Thinking that the order does not matter, because both columns are in there.', next: 'So do you also need an index on country alone? No, this one already covers it.' },
      { kind: 'Backend', q: 'There is an index, but the database does not use it. Why?', answer: ['Often the question does not match it: a function around the column, such as `lower(email)`, a different type, or `LIKE \'%son\'`, which has no known beginning.', 'Or the database is right. If a query wants half of the table, or the table is tiny, reading all of it is faster. And sometimes its statistics are old, and `ANALYZE` helps.'], checking: 'That you read the plan before you blame the database.', trap: 'Trying to force the index. PostgreSQL has no simple way, and usually it knows better.', next: 'How do you search for text in the middle of a word? With a trigram index, `pg_trgm`.' },
      { kind: 'Coding', q: 'The same email is in the table more than once. Clean it up.', answer: ['I look first, so I know how bad it is. Then I keep the oldest row of each email and delete the others. Before that, I ask what should happen to their orders.', 'I do it in a transaction, and I look at the number of deleted rows before I commit. Last, I add a unique index, or it will happen again next week.'], code: { name: 'duplicates.sql', code: duplicates }, checking: 'That you are careful with real data, and stop the cause.', trap: 'Deleting right away on production, with no backup and no look at what hangs on those rows.', next: 'Ten million rows? Delete in small groups, so the table is not locked for long.' },
      { kind: 'Backend', q: 'What is a covering index?', answer: ['An index that already holds everything that the query wants. The database then does not have to go to the table at all. PostgreSQL calls that an **Index Only Scan**.', 'I can add columns that are only there to be read: `CREATE INDEX ON orders (customer_id) INCLUDE (total)`. It costs space, so I do it only for a query that runs very often.'], checking: 'That you know that an index is one thing, and the row another.', trap: 'Putting every column in the index. Then you have the table twice.', next: 'Why does it still visit the table sometimes? It may have to check if a row is still visible. `VACUUM` helps.' },
    ],
  },
  mongodb: {
    examples: [
      {
        id: 'backend', tab: 'Backend', title: 'Pupils, with their clubs inside',
        when: 'Use a document when a thing is read and saved as a whole, such as a profile, a product or a form.',
        packages: ['mongodb'], check: onStandIn,
        setup: [{ cmd: 'npm install mongodb', does: 'Add the MongoDB driver' }, modules, mongo],
        files: [{ name: 'pupils.js', code: pupils }],
        notes: ['Nobody made a table first. But the unique index is still your job, or two pupils can have the same email.', '`$addToSet` changes the list inside the database. You do not read the document, change it and write it back.', 'An index on `clubs` holds every value in the list. So “who is in this club?” is quick.'],
        mistake: 'Sending what a user typed straight into `find`. If they send `{ "$ne": null }` and not a text, it matches everybody. Check that it is a string first.',
      },
    ],
    interview: [
      { kind: 'Design', q: 'In MongoDB, when do you embed, and when do you reference?', answer: ['I **embed** what belongs to one thing and is read together with it, such as the addresses of a customer or the lines of an order.', 'I **reference** what many share, what changes often, or a list that can grow without end. A document can be 16 MB at most, and long before that it gets slow.', 'So I start with the question that the app asks most, and shape the documents for it.'], checking: 'That you begin with how the data is read.', trap: 'Copying SQL tables one by one into collections. Then you need a `$lookup` everywhere.', next: 'Comments on a post? Keep the newest few inside, and the rest in their own collection.' },
      { kind: 'Backend', q: 'MongoDB has no fixed schema. Is that good or bad?', answer: ['Both. Early on, I can add a field without a migration. But the schema does not go away. It moves into the code, and the code must then handle all the old shapes.', 'So I still write it down: with Pydantic or Mongoose in the app, or with a `$jsonSchema` validator in the database, which refuses bad documents.'], checking: 'That you have thought about year two of a project.', trap: 'Saying “we do not need a schema”. You have one, you just cannot see it.', next: 'How do you change old documents? With a script in small groups, or each time one is read and saved.' },
      { kind: 'Backend', q: 'Two people change the same document at the same moment. What can go wrong in MongoDB?', answer: ['If my code reads it, changes it and writes it back, the second one overwrites the first. That is a **lost update**.', 'One update of one document is atomic. So I let the database do the change, with `$inc`, `$push` or `$set` on one field. If I must read first, I keep a version number, and update only if it is still the same.'], checking: 'That you know what is safe without a transaction.', trap: 'Thinking that you always need a transaction. For one document, you do not.', next: 'And two documents? MongoDB has transactions too. If you need them all the time, look at your design again.' },
      { kind: 'Backend', q: 'How do you find out why a MongoDB query is slow?', answer: ['I add `.explain(\'executionStats\')`. `COLLSCAN` means that it reads every document, `IXSCAN` that it uses an index. I compare how many documents it looked at with how many it gave back.', 'For an index with several fields I follow **ESR**: first the fields I compare for equality, then those I sort by, then ranges.'], checking: 'That you measure, and that you know indexes work much as they do in SQL.', trap: 'Saying “NoSQL is fast”. Without an index, it reads everything too.', next: 'Where do you see slow queries on a live system? In the profiler, or in the slow query log.' },
    ],
  },
  'mongodb-aggregation': {
    examples: [
      {
        id: 'backend', tab: 'Backend', title: 'A report in a few steps',
        when: 'Use a pipeline for totals, for reports, and to bring two collections together.',
        packages: ['mongodb'], check: onStandIn,
        setup: [{ cmd: 'npm install mongodb', does: 'Add the MongoDB driver' }, modules, mongo],
        files: [{ name: 'report.js', code: mongoReport }],
        notes: ['Look at the order in the first one: choose, sort, take ten, and only then look up the names.', '`$lookup` always gives a list, also when there is just one match. `$unwind` takes it out.', '`_id` in `$group` is the thing you group by. It is not the id of a document.'],
        mistake: 'Putting `$match` after `$lookup`. Then it looks up names for every loan, also for the ones you throw away.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the aggregation pipeline?', answer: ['A list of steps that documents go through. Each step changes them and hands them to the next: choose with `$match`, group with `$group`, sort with `$sort`.', 'It runs in the database. So only the small result travels to my app, and not all the documents.'], checking: 'That you can explain it in two sentences, with an example.', trap: 'Listing twenty stages by heart. Name the four you use.', next: 'How would you write GROUP BY … HAVING? `$group`, and then a `$match` after it.' },
      { kind: 'Backend', q: 'Your aggregation is slow. What do you look at?', answer: ['The order of the steps first. `$match` belongs at the very beginning, because only there can it use an index. Then as few documents as possible reach the expensive steps.', 'Next I look for a `$lookup` on many documents, and check that the field it searches has an index. For a report that everybody opens, I save the result with `$merge`, and refresh it now and then.'], checking: 'That you make the pile small early.', trap: 'Setting `allowDiskUse` and moving on. It then finishes, but it is still slow.', next: 'How do you see it? `explain` works for pipelines too.' },
      { kind: 'Design', q: 'You need $lookup in nearly every query. What does that tell you?', answer: ['That the documents do not fit the questions. Maybe I split things that belong together, so I put them in one document, or copy the one field that I need, such as the name.', 'A copy can get old, so I decide how it is brought up to date. And if everything is connected to everything, a SQL database is simply the better tool.'], checking: 'That you question the design, and not only tune the query.', trap: 'Defending the first choice. It is fine to say “I would use PostgreSQL here”.', next: 'When is a copy fine? When it rarely changes, or when it should stay as it was, like the price on an old order.' },
      { kind: 'Backend', q: 'What does $unwind do, and how can it surprise you?', answer: ['It takes a list apart, and makes one document for each thing in it. That is what I need before I can group by those things.', 'Documents with an empty list or with no list disappear. If I need them, I write `preserveNullAndEmptyArrays: true`. And after two `$unwind` steps I have every pair, so counts get too high.'], checking: 'That you have been bitten by it once.', trap: 'Counting people after `$unwind`. You count their things.', next: 'Can you count a list without it? Yes, with `$size`.' },
    ],
  },
}
