/** The practice school, and the questions people ask it. In SQL it is three tables, in MongoDB two collections. Keep this file free of imports. */
export type Cell = string | number | null
export type Table = { name: string; cols: [name: string, type: string][]; rows: Cell[][] }

export const tables: Table[] = [
  { name: 'pupils', cols: [['id', 'int PRIMARY KEY'], ['name', 'text'], ['tower', 'text'], ['year', 'int']], rows: [
    [1, 'Mira', 'North', 4], [2, 'Tobin', 'South', 4], [3, 'Juno', 'East', 4], [4, 'Rafe', 'North', 4],
    [5, 'Ines', 'South', 2], [6, 'Omar', 'East', 2], [7, 'Lotte', 'North', 1], [8, 'Sam', 'South', 1],
  ] },
  { name: 'books', cols: [['id', 'int PRIMARY KEY'], ['title', 'text'], ['shelf', 'text']], rows: [
    [1, 'Stars for beginners', 'Stars'], [2, 'Cakes that fly', 'Cooking'], [3, 'Old maps', 'Travel'],
    [4, 'Locks and keys', 'Magic'], [5, 'A walk on the moon', 'Stars'], [6, 'The quiet night', 'Stories'],
  ] },
  { name: 'loans', cols: [['id', 'int PRIMARY KEY'], ['pupil_id', 'int REFERENCES pupils (id)'], ['book_id', 'int REFERENCES books (id)'], ['taken', 'date'], ['back', 'date']], rows: [
    [1, 1, 1, '2026-09-03', '2026-09-20'], [2, 2, 2, '2026-09-05', null], [3, 3, 3, '2026-09-08', '2026-09-15'], [4, 1, 5, '2026-09-21', null],
    [5, 4, 4, '2026-09-22', '2026-10-02'], [6, 3, 1, '2026-10-01', null], [7, 5, 3, '2026-10-03', '2026-10-12'], [8, 2, 4, '2026-10-06', '2026-10-19'],
    [9, 4, 3, '2026-10-14', null], [10, 3, 4, '2026-10-20', '2026-10-30'], [11, 5, 4, '2026-11-02', null],
  ] },
]
/** Rows that are only there for the second check, so an answer written by hand is found out */
const extraRows: Record<string, Cell[][]> = {
  pupils: [[9, 'Kit', 'North', 3]],
  books: [[7, 'Cloud watching', 'Stars']],
  loans: [[12, 9, 6, '2026-11-05', null], [13, 8, 5, '2026-08-01', '2026-08-09'], [14, 6, 5, '2026-08-10', '2026-08-20']],
}
const cell = (v: Cell) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v.replaceAll("'", "''")}'`)
const fill = (t: Table, more: boolean) => `CREATE TABLE ${t.name} (${t.cols.map((c) => c.join(' ')).join(', ')});\nINSERT INTO ${t.name} VALUES ${[...t.rows, ...(more ? extraRows[t.name] : [])].map((r) => `(${r.map(cell).join(', ')})`).join(', ')};`
/** Every visit to a place in the school. Enough rows for an index to matter. */
const visits = `CREATE TABLE visits (id int PRIMARY KEY, pupil_id int, email text, place text, at timestamp);
INSERT INTO visits SELECT n, n * 7919 % 500, 'Pupil' || (n * 7919 % 500) || '@Moonwell.example', (ARRAY['library', 'kitchen', 'yard', 'star tower'])[n % 4 + 1], timestamp '2026-01-01' + n * interval '20 minutes' FROM generate_series(1, 20000) n;`
export const visitCols = 'visits (id, pupil_id, email, place, at)'

/** Books with their meaning in three numbers, given by hand: how much is it about time, food and stars? */
export const shelf: Table = { name: 'shelf', cols: [['id', 'int PRIMARY KEY'], ['title', 'text'], ['secret', 'boolean'], ['meaning', 'vector(3)']], rows: [
  [1, 'Clocks and how to mend them', 'false', '[0.9,0,0.1]'], [2, 'Soup for a hundred guests', 'false', '[0.1,0.9,0]'], [3, 'When does the moon rise?', 'false', '[0.5,0,0.8]'],
  [4, 'Cakes for a star party', 'false', '[0,0.7,0.6]'], [5, 'The sand in the hourglass', 'false', '[0.8,0.2,0]'], [6, 'Stars for beginners', 'false', '[0.1,0,0.9]'],
  [7, 'Quick meals in ten minutes', 'false', '[0.5,0.8,0]'], [8, 'The secret of the clock tower', 'true', '[0.9,0,0.2]'],
] }
extraRows.shelf = [[9, 'A sundial in the garden', 'false', '[0.9,0.1,0.1]'], [10, 'A picnic at midnight', 'false', '[0.1,0.6,0.6]'], [11, 'What the stars say', 'true', '[0,0,0.9]'], [12, 'How to look at the moon', 'false', '[0.1,0,0.8]']]

export function seed({ more = false, big = false, onShelf = false } = {}) {
  if (onShelf) return `CREATE EXTENSION vector;\n${fill(shelf, more)}`
  if (big) return visits
  return tables.map((t) => fill(t, more)).join('\n')
}

export type Doc = Record<string, unknown>
export function collections(more = false): Record<string, Doc[]> {
  const pupils: Doc[] = [
    { _id: 1, name: 'Mira', tower: 'North', year: 4, clubs: ['stars', 'maps'], trunk: [{ thing: 'lantern', count: 1 }, { thing: 'sock', count: 6 }] },
    { _id: 2, name: 'Tobin', tower: 'South', year: 4, clubs: ['cooking'], trunk: [{ thing: 'spoon', count: 3 }, { thing: 'sock', count: 9 }] },
    { _id: 3, name: 'Juno', tower: 'East', year: 4, clubs: ['stars', 'chess'], trunk: [{ thing: 'book', count: 4 }, { thing: 'sock', count: 2 }] },
    { _id: 4, name: 'Rafe', tower: 'North', year: 4, clubs: ['chess'], trunk: [{ thing: 'quill', count: 5 }, { thing: 'sock', count: 1 }] },
    { _id: 5, name: 'Ines', tower: 'South', year: 2, clubs: ['cooking', 'stars'], trunk: [{ thing: 'kite', count: 1, colour: 'red' }, { thing: 'sock', count: 4 }] },
    { _id: 6, name: 'Omar', tower: 'East', year: 2, clubs: [], trunk: [{ thing: 'spoon', count: 1 }, { thing: 'book', count: 2 }] },
    { _id: 7, name: 'Lotte', tower: 'North', year: 1, clubs: ['stars'], trunk: [] },
    { _id: 8, name: 'Sam', tower: 'South', year: 1, clubs: ['maps'] },
  ]
  const loans: Doc[] = [
    { _id: 1, pupil: 1, book: 'Stars for beginners', back: true },
    { _id: 2, pupil: 2, book: 'Cakes that fly', back: false },
    { _id: 3, pupil: 1, book: 'A walk on the moon', back: false },
    { _id: 4, pupil: 3, book: 'Old maps', back: true },
    { _id: 5, pupil: 5, book: 'Locks and keys', back: false },
  ]
  if (more) {
    pupils.push({ _id: 9, name: 'Kit', tower: 'South', year: 3, clubs: ['chess', 'maps'], trunk: [{ thing: 'sock', count: 12 }] }, { _id: 10, name: 'Nell', tower: 'East', year: 1, clubs: ['chess'], trunk: [{ thing: 'cup', count: 1 }] })
    pupils[6].clubs = ['stars', 'chess']
    loans.push({ _id: 6, pupil: 9, book: 'The quiet night', back: false })
  }
  return { pupils, loans }
}

export type Ask = {
  id: string
  title: string
  level: 'Easy' | 'Medium'
  story: string[]
  /** the tables or fields it is about */ uses: string[]
  hints: string[]
  solution: string
  /** what to remember, shown once it is right */ cost: string
  /** the order of the rows counts */ ordered?: boolean
  /** run after the reader's code, to look at what it changed */ after?: string
  /** use the table with 20,000 visits */ big?: boolean
  /** the way PostgreSQL would take: for this query, or for the reader's own */ plan?: { of?: string; avoid: string[] }
}
export type Asks = { db: 'sql' | 'mongo'; line: string; /** a query to play with */ first: string; big?: boolean; /** use the books with their meaning, and pgvector */ onShelf?: boolean; list: Ask[] }

const pupils = 'pupils (id, name, tower, year)', books = 'books (id, title, shelf)', loans = 'loans (id, pupil_id, book_id, taken, back)'
const onShelf = 'shelf (id, title, secret, meaning)'
const docs = 'pupils { name, tower, year, clubs: […], trunk: [{ thing, count }] }'

export const asks: Record<string, Asks> = {
  'sql-joins': {
    db: 'sql', line: 'Three small tables from Moonwell. A loan points to a pupil and to a book. `back` is empty while the book is still out.',
    first: 'SELECT *\nFROM pupils\nWHERE year = 4;',
    list: [
      {
        id: 'north', title: 'Who lives in the North tower?', level: 'Easy', ordered: true, uses: [pupils],
        story: ['Show the `name` and `year` of every pupil in the `North` tower.', 'Put the highest year first. In the same year, sort by name.'],
        hints: ['`WHERE` keeps some rows. Text goes in single quotes.', '`ORDER BY` can take two things. The second one only counts when the first is the same.'],
        solution: "SELECT name, year\nFROM pupils\nWHERE tower = 'North'\nORDER BY year DESC, name;",
        cost: 'Without `ORDER BY`, a database promises no order at all.',
      },
      {
        id: 'out-now', title: 'Which books are out?', level: 'Easy', uses: [pupils, books, loans],
        story: ['Show the `name` of the pupil and the `title` of the book, for every book that is not back yet.'],
        hints: ['Start with `loans`. Then `JOIN pupils`, and say which two columns belong together.', 'An empty value is `NULL`. You ask for it with `IS NULL`, never with `=`.'],
        solution: 'SELECT p.name, b.title\nFROM loans l\nJOIN pupils p ON p.id = l.pupil_id\nJOIN books b ON b.id = l.book_id\nWHERE l.back IS NULL;',
        cost: 'Each `JOIN` adds one table. The part after `ON` says how the rows find each other.',
      },
      {
        id: 'never', title: 'The books nobody wanted', level: 'Medium', uses: [books, loans],
        story: ['Show the `title` of every book that was never borrowed, not even once.'],
        hints: ['A plain `JOIN` drops the books with no loan. Those are just the ones you want.', 'Keep them with `LEFT JOIN`. Where there was no loan, its columns are `NULL`.'],
        solution: 'SELECT b.title\nFROM books b\nLEFT JOIN loans l ON l.book_id = b.id\nWHERE l.id IS NULL;',
        cost: '`NOT EXISTS (SELECT 1 FROM loans …)` does the same. Many people find it easier to read.',
      },
      {
        id: 'everyone', title: 'Everybody, also with empty hands', level: 'Medium', uses: [pupils, books, loans],
        story: ['Show every pupil’s `name`, and the `title` of the book they have right now.', 'If somebody has no book at the moment, show them too, with an empty title.'],
        hints: ['You need `LEFT JOIN` twice: first to `loans`, then to `books`.', 'If you write `back IS NULL` after `WHERE`, some pupils disappear or show up wrongly. Where else can it go?'],
        solution: 'SELECT p.name, b.title\nFROM pupils p\nLEFT JOIN loans l ON l.pupil_id = p.id AND l.back IS NULL\nLEFT JOIN books b ON b.id = l.book_id;',
        cost: 'With a `LEFT JOIN`, a rule in `ON` limits what is joined. In `WHERE`, it throws away whole rows.',
      },
    ],
  },
  'sql-grouping': {
    db: 'sql', line: 'The same three tables. Now we do not want the rows themselves, but what they add up to.',
    first: 'SELECT year, count(*) AS pupils\nFROM pupils\nGROUP BY year\nORDER BY year;',
    list: [
      {
        id: 'per-tower', title: 'How full is each tower?', level: 'Easy', uses: [pupils],
        story: ['Show each `tower`, and how many pupils live there.'],
        hints: ['`GROUP BY tower` makes one pile for each tower.', '`count(*)` counts the rows in a pile.'],
        solution: 'SELECT tower, count(*)\nFROM pupils\nGROUP BY tower;',
        cost: 'Each column you show must be in `GROUP BY`, or inside something like `count` or `max`.',
      },
      {
        id: 'loved', title: 'The most loved books', level: 'Medium', ordered: true, uses: [books, loans],
        story: ['Show the `title` of each book that was borrowed **3 times or more**, and how often.', 'The most borrowed one comes first.'],
        hints: ['Join `books` and `loans`, then group by the title.', '`WHERE` looks at rows, before there are any piles. To choose between piles, use `HAVING`.'],
        solution: 'SELECT b.title, count(*) AS times\nFROM loans l\nJOIN books b ON b.id = l.book_id\nGROUP BY b.id, b.title\nHAVING count(*) >= 3\nORDER BY times DESC;',
        cost: 'Grouping by `b.id` too keeps two different books with the same title apart.',
      },
      {
        id: 'zeros', title: 'Do not forget the zeros', level: 'Medium', uses: [pupils, loans],
        story: ['Show each pupil’s `name`, and how many books they have ever borrowed.', 'Who never borrowed one must be there too, with `0`.'],
        hints: ['Which kind of join keeps the pupils with no loans?', '`count(*)` counts rows, and a pupil with no loans still has one row. `count(l.id)` skips the empty ones.'],
        solution: 'SELECT p.name, count(l.id)\nFROM pupils p\nLEFT JOIN loans l ON l.pupil_id = p.id\nGROUP BY p.id, p.name;',
        cost: 'Reports without the zeros are a very common bug. Nobody sees what is missing.',
      },
      {
        id: 'latest', title: 'The last book of each pupil', level: 'Medium', uses: [pupils, books, loans],
        story: ['For each pupil who ever borrowed something, show the `name` and the `title` of the book they took **last**.'],
        hints: ['`max(taken)` gives you the day, but not the title that goes with it.', 'Number the loans of each pupil: `row_number() OVER (PARTITION BY pupil_id ORDER BY taken DESC)`. Then keep number 1.'],
        solution: 'SELECT p.name, b.title\nFROM (\n  SELECT pupil_id, book_id,\n    row_number() OVER (PARTITION BY pupil_id ORDER BY taken DESC) AS n\n  FROM loans\n) l\nJOIN pupils p ON p.id = l.pupil_id\nJOIN books b ON b.id = l.book_id\nWHERE l.n = 1;',
        cost: 'This is a **window function**. It looks at the neighbours of a row, and keeps every row. PostgreSQL also has `DISTINCT ON` for this.',
      },
    ],
  },
  'sql-indexes': {
    db: 'sql', big: true, line: 'One table with 20,000 visits: who was where, and when. After each run you see the way PostgreSQL would take. “Seq Scan” means that it reads every row.',
    first: 'EXPLAIN\nSELECT * FROM visits\nWHERE pupil_id = 42;',
    list: [
      {
        id: 'by-pupil', title: 'Where was pupil 42?', level: 'Easy', big: true, uses: [visitCols],
        plan: { of: 'SELECT * FROM visits WHERE pupil_id = 42', avoid: ['Seq Scan'] },
        story: ['This question reads all 20,000 rows, to find 40 of them:', '`SELECT * FROM visits WHERE pupil_id = 42`', 'Make an index, so that it does not have to.'],
        hints: ['The shape is `CREATE INDEX ON table (column)`.', 'Look at `WHERE`. That is the column it has to find.'],
        solution: 'CREATE INDEX ON visits (pupil_id);',
        cost: 'Each index also has to be kept up to date when you add a row. So make one for questions you really ask.',
      },
      {
        id: 'newest', title: 'The five newest visits', level: 'Medium', big: true, uses: [visitCols],
        plan: { of: 'SELECT * FROM visits WHERE pupil_id = 42 ORDER BY at DESC LIMIT 5', avoid: ['Seq Scan', 'Sort'] },
        story: ['Pupil 42 opens a page with their five newest visits:', '`SELECT * FROM visits WHERE pupil_id = 42 ORDER BY at DESC LIMIT 5`', 'Make **one** index, so that PostgreSQL finds them without reading everything, and without sorting.'],
        hints: ['One index can hold two columns.', 'First the column you look for with `=`, then the one you sort by. Like a phone book: surname first, then first name.'],
        solution: 'CREATE INDEX ON visits (pupil_id, at DESC);',
        cost: 'The order matters. This index also helps when you only ask for `pupil_id`, but not when you only ask for `at`.',
      },
      {
        id: 'small-letters', title: 'The index that did not help', level: 'Medium', big: true, uses: [visitCols],
        plan: { of: "SELECT * FROM visits WHERE lower(email) = 'pupil42@moonwell.example'", avoid: ['Seq Scan'] },
        story: ['People type their email in big or small letters. So the app asks:', "`SELECT * FROM visits WHERE lower(email) = 'pupil42@moonwell.example'`", 'Somebody made an index on `email`, and nothing got faster. Make one that helps.'],
        hints: ['The index is sorted by `email`. But the question is about `lower(email)`, which is something else.', 'An index can also hold the result of a function: `CREATE INDEX ON table (lower(column))`.'],
        solution: 'CREATE INDEX ON visits (lower(email));',
        cost: 'An index only helps when the question looks the same as what is in the index.',
      },
      {
        id: 'one-day', title: 'Ask it another way', level: 'Medium', big: true, uses: [visitCols, 'There is already an index on at'],
        plan: { avoid: ['Seq Scan'] },
        story: ['There is an index on `at`. But this query cannot use it:', "`SELECT id, place FROM visits WHERE at::date = '2026-08-01'`", 'Write a query with the same result that can use the index. Do not make a new one.'],
        hints: ['`at::date` changes every value first. The index knows only the values as they are.', 'A day is everything from its first moment, up to the first moment of the next day.'],
        solution: "SELECT id, place\nFROM visits\nWHERE at >= '2026-08-01' AND at < '2026-08-02';",
        cost: 'Leave the column alone on its side of the `=`, `<` or `>`. Then its index can work.',
      },
    ],
  },
  mongodb: {
    db: 'mongo', line: 'One document for each pupil, with their clubs and their trunk inside. Look at Sam: no trunk at all, and MongoDB does not mind.',
    first: 'db.pupils.find({ year: 4 })',
    list: [
      {
        id: 'south', title: 'Only the names, please', level: 'Easy', uses: [docs],
        story: ['Find everybody in the `South` tower. Show **only** the `name`, so also without `_id`.'],
        hints: ['`find` takes two things: which documents, and which fields.', 'You get `_id` unless you say no: `{ name: 1, _id: 0 }`.'],
        solution: "db.pupils.find({ tower: 'South' }, { name: 1, _id: 0 })",
        cost: 'Fetch only the fields you need. Big documents cost time on the network.',
      },
      {
        id: 'socks', title: 'Who has five socks or more?', level: 'Medium', uses: [docs],
        story: ['Find the pupils who have a `sock` in their trunk with a `count` of 5 or more. Show only the `name`.', 'Careful: Rafe has five **quills**, and only one sock.'],
        hints: ['`$gte` means “greater than, or equal”.', 'Both rules must be true for the **same** thing in the trunk. That is what `$elemMatch` is for.'],
        solution: "db.pupils.find(\n  { trunk: { $elemMatch: { thing: 'sock', count: { $gte: 5 } } } },\n  { name: 1, _id: 0 }\n)",
        cost: 'Without `$elemMatch`, one thing may match the name and another one the number.',
      },
      {
        id: 'join-club', title: 'Lotte joins the chess club', level: 'Easy', uses: [docs], after: 'db.pupils.find()',
        story: ['Add `chess` to Lotte’s `clubs`.', 'She may press the button twice. It must never be in there two times.'],
        hints: ['`updateOne` takes two things: which document, and what to change.', '`$push` always adds. `$addToSet` adds only what is not there yet.'],
        solution: "db.pupils.updateOne({ name: 'Lotte' }, { $addToSet: { clubs: 'chess' } })",
        cost: 'It is safe to send this twice. That is worth a lot when a phone loses its connection.',
      },
      {
        id: 'lost-socks', title: 'Tobin lost two socks', level: 'Medium', uses: [docs], after: 'db.pupils.find()',
        story: ['Take 2 off the `count` of the socks in Tobin’s trunk. Do not touch his spoons.'],
        hints: ['`$inc` adds to a number. To take away, add a negative number.', 'Look for `trunk.thing` in the first part. Then `trunk.$.count` means “the one that you found”.'],
        solution: "db.pupils.updateOne(\n  { name: 'Tobin', 'trunk.thing': 'sock' },\n  { $inc: { 'trunk.$.count': -2 } }\n)",
        cost: 'The database does the sum. If you read, calculate and write in your code, two people at once can lose a change.',
      },
    ],
  },
  'mongodb-aggregation': {
    db: 'mongo', line: 'The same pupils, and a second collection for the loans. In a loan, `pupil` is the `_id` of a pupil.',
    first: "db.pupils.aggregate([\n  { $match: { year: 4 } },\n  { $project: { _id: 0, name: 1, clubs: { $size: '$clubs' } } }\n])",
    list: [
      {
        id: 'towers', title: 'Count each tower', level: 'Easy', uses: [docs],
        story: ['Count the pupils in each tower. Each result looks like this: `{ _id: \'North\', pupils: 3 }`.'],
        hints: ['You need one step: `$group`. Its `_id` says what makes a pile.', 'A field needs a dollar sign and quotes: `\'$tower\'`. To count, add 1 for each: `{ $sum: 1 }`.'],
        solution: "db.pupils.aggregate([\n  { $group: { _id: '$tower', pupils: { $sum: 1 } } }\n])",
        cost: 'This is `GROUP BY` in other clothes.',
      },
      {
        id: 'top-club', title: 'The biggest club', level: 'Medium', uses: [docs],
        story: ['Find the one club with the most members. The result looks like this: `{ _id: \'name of the club\', members: 7 }`.'],
        hints: ['`clubs` is a list. `$unwind` makes one document for each thing in it.', 'Then four steps in a row: `$unwind`, `$group`, `$sort`, `$limit`.'],
        solution: "db.pupils.aggregate([\n  { $unwind: '$clubs' },\n  { $group: { _id: '$clubs', members: { $sum: 1 } } },\n  { $sort: { members: -1 } },\n  { $limit: 1 }\n])",
        cost: 'Each step only sees what the step before it hands over. So the order matters.',
      },
      {
        id: 'things', title: 'Everything in all the trunks', level: 'Medium', uses: [docs],
        story: ['How many of each `thing` are there in the whole school? Count the numbers in all the trunks together.', 'Each result looks like this: `{ _id: \'spoon\', total: 4 }`.'],
        hints: ['First take the things out of the trunks.', '`$sum` can also add up a field: `{ $sum: \'$trunk.count\' }`.'],
        solution: "db.pupils.aggregate([\n  { $unwind: '$trunk' },\n  { $group: { _id: '$trunk.thing', total: { $sum: '$trunk.count' } } }\n])",
        cost: 'Lotte’s trunk is empty and Sam has none. `$unwind` leaves them out without a word, so watch out when you need them.',
      },
      {
        id: 'who-has', title: 'Two collections, one answer', level: 'Medium', uses: [docs, 'loans { pupil, book, back }'],
        story: ['For each loan that is not `back`, show the `name` of the pupil and the `book`.', 'Each result looks like this: `{ name: \'Tobin\', book: \'Cakes that fly\' }`, without `_id`.'],
        hints: ['Start with `db.loans`, and keep only what is not back. Then there is less work for the next steps.', '`$lookup` needs `from`, `localField`, `foreignField` and `as`. It always gives you a list, so `$unwind` it.'],
        solution: "db.loans.aggregate([\n  { $match: { back: false } },\n  { $lookup: { from: 'pupils', localField: 'pupil', foreignField: '_id', as: 'who' } },\n  { $unwind: '$who' },\n  { $project: { _id: 0, name: '$who.name', book: 1 } }\n])",
        cost: 'This is a `LEFT JOIN`. If you need it in nearly every query, maybe the data belongs in one document, or in SQL.',
      },
    ],
  },
  'vector-databases': {
    db: 'sql', onShelf: true, line: 'Eight books, each with its place on the map. Here the map has only three numbers, given by hand: how much is it about **time**, **food** and **stars**? A real model gives you hundreds, and nobody can say what a single one means.',
    first: "SELECT title,\n  round((meaning <=> '[0, 1, 0]')::numeric, 2) AS distance\nFROM shelf\nORDER BY distance;",
    list: [
      {
        id: 'about-time', title: 'Three books about time', level: 'Easy', ordered: true, uses: [onShelf],
        story: ['Somebody asks for “something about time”. As numbers, that is `[1, 0, 0]`.', 'Show the `title` of the three closest books, the closest one first.'],
        hints: ["`meaning <=> '[1, 0, 0]'` is the distance. Small means close.", 'The distance can stand in `ORDER BY`. You do not have to show it. Then `LIMIT 3`.'],
        solution: "SELECT title\nFROM shelf\nORDER BY meaning <=> '[1, 0, 0]'\nLIMIT 3;",
        cost: 'This is the whole search. The rest of the work is getting good numbers.',
      },
      {
        id: 'may-read', title: 'Only what a pupil may read', level: 'Easy', ordered: true, uses: [onShelf],
        story: ['The same question, `[1, 0, 0]`. But now a pupil asks, so no `secret` book may show up.', 'Again show the `title` of the three closest ones, the closest one first.'],
        hints: ['A normal `WHERE` goes before `ORDER BY`.', '`secret` is true or false already. So `WHERE NOT secret` is enough.'],
        solution: "SELECT title\nFROM shelf\nWHERE NOT secret\nORDER BY meaning <=> '[1, 0, 0]'\nLIMIT 3;",
        cost: 'You still get three books. If you threw the secret one away afterwards, only two would be left.',
      },
      {
        id: 'more-like-this', title: 'More like this one', level: 'Medium', ordered: true, uses: [onShelf],
        story: ['A reader loved book number 4, “Cakes for a star party”. Show the `title` of the two books closest to it, the closest one first.', 'Of course, not the book itself. And no `secret` ones.'],
        hints: ['You need the `meaning` of book 4. Get it with a small query in brackets: `(SELECT meaning FROM shelf WHERE id = 4)`.', 'Nothing is closer to a book than the book itself. So leave out `id = 4`.'],
        solution: 'SELECT title\nFROM shelf\nWHERE id <> 4 AND NOT secret\nORDER BY meaning <=> (SELECT meaning FROM shelf WHERE id = 4)\nLIMIT 2;',
        cost: 'So simple is “you may also like”. No model is needed for it, because the numbers are saved already.',
      },
      {
        id: 'close-enough', title: 'Close enough, or nothing', level: 'Medium', uses: [onShelf],
        story: ['`LIMIT` always gives you something, even if nothing fits. Now ask for stars, `[0, 0, 1]`, and show only books with a closeness of **more than 0.8**.', 'Show the `title` and the closeness, rounded to two places. Closeness is `1` minus the distance. `secret` books stay out.'],
        hints: ["`1 - (meaning <=> '[0, 0, 1]')` is the closeness. You can use it in `WHERE` too.", 'To round it: `round((…)::numeric, 2)`.'],
        solution: "SELECT title, round((1 - (meaning <=> '[0, 0, 1]'))::numeric, 2) AS closeness\nFROM shelf\nWHERE NOT secret\n  AND 1 - (meaning <=> '[0, 0, 1]') > 0.8;",
        cost: 'Where the border lies depends on the model. Look at real questions before you choose a number.',
      },
    ],
  },
}
