import { hops, type Question } from './hops'

/** Questions for topics that have no lesson with a machine. `a` is the right option, counted from 0. */
const more: Record<string, Question[]> = {
  graphs: [
    { q: 'You want the way with the fewest doors. Which room do you look into next?', options: ['The one you found last', 'The one that has waited longest', 'Any one, it makes no difference'], a: 1, why: 'The oldest first means ring by ring: all rooms one door away, then two. That is a queue.' },
    { q: 'Why do you remember the rooms you have seen?', options: ['Or you may walk in circles for ever', 'So that you can sort them', 'To find the biggest room'], a: 0, why: 'Doors often lead back. Without the marks, two rooms can send you to each other without end.' },
    { q: 'Which of these is a graph?', options: ['A list of prices', 'The name of a user', 'Packages that need other packages'], a: 2, why: 'Things with lines between them. The package manager follows the lines to see what to install.' },
  ],
  heaps: [
    { q: 'What do you know for sure about a heap with the smallest on top?', options: ['The whole list is in order', 'The last one is the biggest', 'Nobody is smaller than the one above them'], a: 2, why: 'That one rule is enough to put the smallest on top. Everything else is only half in order.' },
    { q: 'You read a billion scores and want the best 10. What do you keep?', options: ['A heap with 10 scores', 'All scores, sorted', 'Only the best one'], a: 0, why: 'A new score only has to beat the weakest of the 10. That one sits on top of the heap.' },
    { q: 'A letter comes into a heap with a million others. About how many steps does it take?', options: ['A million', '20', '1,000'], a: 1, why: 'It only moves up along one path, and the pyramid is about 20 floors high.' },
  ],
  'dynamic-programming': [
    { q: 'Coins of 1, 3 and 4. What are the fewest coins that make 6?', options: ['2', '3', '4'], a: 0, why: '3 + 3. If you take the biggest coin first, you get 4 + 1 + 1, which is three coins.' },
    { q: 'What makes dynamic programming fast?', options: ['It skips the hard cases', 'It runs on many processors', 'It answers each small question only once'], a: 2, why: 'The same small questions come back again and again. Written down, each costs one look.' },
    { q: 'You start on such a problem. What do you do first?', options: ['Write the loops', 'Say in one sentence what a box means', 'Sort the input'], a: 1, why: 'For example: “this box holds the fewest coins to stand on stair i”. The rule follows from that.' },
  ],
  backtracking: [
    { q: 'You reach a dead end. How far do you go back?', options: ['To the very beginning', 'To the last choice', 'Two choices at a time'], a: 1, why: 'Only the last choice is undone. Everything before it may still be right.' },
    { q: 'All teams in your result look the same. What did you forget?', options: ['To save a copy of the list', 'To sort the names', 'To use a bigger list'], a: 0, why: 'You saved the same list many times, and it went on changing. Save `team[:]` or `[...team]`.' },
    { q: 'Which question fits backtracking?', options: ['Find a name among a million', 'Add up all the prices', 'List every way to seat 6 guests by the rules'], a: 2, why: 'You need all the ways, there are rules, and the list is short.' },
  ],
  apis: [
    { q: 'You ask an API for spell 99, and there is no such spell. Which status code should come back?', options: ['200', '404', '500'], a: 1, why: '404 means “not found”. A 500 would mean that the server itself broke.' },
    { q: 'Thousands of apps use your API. Which change is safe?', options: ['Rename a field', 'Remove a field nobody should need', 'Add a new optional field'], a: 2, why: 'Old apps simply ignore a new field. Renaming or removing one breaks every app that reads it.' },
    { q: '`fetch` gets a 500 from the server. What does it do?', options: ['It gives you the response, and you check `res.ok`', 'It throws an error', 'It asks again by itself'], a: 0, why: '`fetch` only throws when no answer comes at all. A 404 or 500 is an answer, so you must check it.' },
  ],
  logins: [
    { q: 'You are logged in, but this page is for teachers only. Which status code do you get?', options: ['401', '404', '403'], a: 2, why: '403 means “I know who you are, and the answer is no”. 401 means “I do not know who you are”.' },
    { q: 'How should an app save passwords?', options: ['As a slow, salted hash', 'Encrypted, with the key in the code', 'As they are, in a safe database'], a: 0, why: 'A hash cannot be turned back. Because it is slow, a thief can only try a few guesses at a time.' },
    { q: 'You hide the “Delete” button from normal users. Is that enough?', options: ['Yes, they cannot click it', 'No, the server must check too', 'Yes, if the page uses HTTPS'], a: 1, why: 'Anybody can send the request without your page. Only a check on the server really protects it.' },
  ],
  'hash-maps': [
    { q: 'How does a hash map find a value so quickly?', options: ['It looks at half of the keys each time', 'It keeps the keys sorted', 'It works out the place from the key'], a: 2, why: 'A small sum turns the key into a place. So it goes straight there, like Tobin to hook 5.' },
    { q: 'Two keys land in the same place. What happens?', options: ['Both are kept, and the map compares the keys', 'The first one is deleted', 'You get an error, and choose another key'], a: 0, why: 'This is a collision, and it is normal. The map checks the key itself, as Mira read the name on the cloak.' },
    { q: 'When is a hash map the wrong choice?', options: ['Counting how often each word appears', 'Finding everything between May and June', 'Looking up a user by id'], a: 1, why: 'A hash map keeps no sorted order, so it cannot answer “from here to there”. A sorted tree can.' },
  ],
  'stacks-queues': [
    { q: 'You put down 1, then 2, then 3 on a stack. Which comes off first?', options: ['3', '1', '2'], a: 0, why: 'Last in, first out. You can only take the top plate.' },
    { q: 'People send you print jobs, and the first one should print first. What do you use?', options: ['A stack', 'A queue', 'A hash map'], a: 1, why: 'First in, first out. A stack would make the first person wait until the very end.' },
    { q: 'A function keeps calling itself and never stops. What happens?', options: ['The queue gets longer', 'Nothing, it runs in the background', 'The call stack gets full, and you get an error'], a: 2, why: 'Every call goes on top of the pile, and none is taken off. That error is called a stack overflow.' },
  ],
  trees: [
    { q: 'You look for 6 in a binary search tree, and the top is 8. Where do you go?', options: ['Right', 'Left', 'Both ways, to be sure'], a: 1, why: '6 is smaller than 8, and smaller goes left. The whole right side does not matter any more.' },
    { q: 'You add 1, 2, 3, 4, 5 in that order to a simple search tree. What do you get?', options: ['One long line, so searching is slow', 'A nicely balanced tree', 'An error'], a: 0, why: 'Each number is bigger than the last, so each goes right. Real systems use trees that balance themselves.' },
    { q: 'Which of these is a tree?', options: ['A list of prices', 'A pair of numbers', 'Folders inside folders'], a: 2, why: 'One folder holds others, and those hold more. HTML and comment threads have the same shape.' },
  ],
  'binary-search': [
    { q: 'What must be true before you can use binary search?', options: ['The list has no repeats', 'The list holds only numbers', 'The list is sorted'], a: 2, why: 'You throw away half because everything there is too small or too big. That only works in order.' },
    { q: 'A sorted list has a million items. About how many looks do you need?', options: ['20', '1,000', '500,000'], a: 0, why: 'Each look halves the list. After 20 halvings, a million is down to one.' },
    { q: 'You looked at the middle, and it was too small. What do you do next?', options: ['Look at the item right after it', 'Look in the middle of the bigger half', 'Start again from the beginning'], a: 1, why: 'Everything up to the middle is too small as well. Going one by one would lose all the speed.' },
  ],
  'sliding-window': [
    { q: 'The window moves one step to the right. How do you get the new sum?', options: ['Add up all the numbers again', 'Add the new one, and take away the old one', 'Double the old sum'], a: 1, why: 'All the others are still inside. One in, one out, however wide the window is.' },
    { q: 'Which problem fits a sliding window?', options: ['The best three days in a row', 'The two biggest numbers anywhere in the list', 'Is the list sorted?'], a: 0, why: 'The words “in a row” are the hint. The window always covers neighbours.' },
    { q: 'Three lanterns in a row: 2, 1, 4. The next one is 3. What is the new sum?', options: ['10', '7', '8'], a: 2, why: 'It was 7. The 2 goes out and the 3 comes in: 7 − 2 + 3 = 8.' },
  ],
  'two-pointers': [
    { q: 'The list is sorted. The pair you hold is too light. What do you move?', options: ['The left finger, to something heavier', 'The right finger, to something lighter', 'Both fingers'], a: 0, why: 'You need more, and only the left finger can bring more. The right one is already as heavy as it can be.' },
    { q: 'Why is this faster than trying every pair?', options: ['It sorts the list again at every step', 'It remembers every pair it has seen', 'Each step rules out one item for good'], a: 2, why: 'With n items there are fewer than n steps. Trying every pair takes about n × n steps.' },
    { q: 'The list is not sorted, and you may not change the order. What is a good way to find the pair?', options: ['Two pointers anyway', 'A hash map of what you have seen', 'Binary search'], a: 1, why: 'For each number, ask the map for the one that is missing. It needs no order, but some memory.' },
  ],
  git: [
    { q: 'You pushed a broken commit, and your team already has it. What is the safe way back?', options: ['git revert', 'git push --force', 'git reset --hard, then push'], a: 0, why: 'Revert adds a new commit that does the opposite. The history stays, so nobody’s copy goes wrong.' },
    { q: 'What is a branch for?', options: ['Keeping a copy on another computer', 'Trying something without touching the version that works', 'Giving each person their own files'], a: 1, why: 'You can break things there in peace. When it works, you merge it.' },
    { q: 'You committed a password by mistake, and pushed it. What do you do first?', options: ['Delete the line and commit again', 'Make the repository private', 'Change the password'], a: 2, why: 'The old commit still has it, and somebody may have a copy. Only a new password makes the old one worthless.' },
  ],
  'sql-nosql': [
    { q: 'You build a shop: users, orders and payments. Where do you start?', options: ['A document database', 'A SQL database', 'A cache such as Redis'], a: 1, why: 'These things belong together and must always be correct. That is what tables, rules and transactions are for.' },
    { q: 'Each product has different details: sizes, volts, pages. What fits well?', options: ['One column for every possible detail', 'A text column with commas', 'A document, such as a jsonb column'], a: 2, why: 'A document can have any shape. Keep what every product has, such as the price, in normal columns.' },
    { q: 'You ask one question across a million documents, and it takes a minute. Why?', options: ['It opens every single one', 'Documents are always slow', 'The answer is too big to send'], a: 0, why: 'Without an index, the database has to look into each document, just like Rafe with the trunks.' },
  ],
  'message-queues': [
    { q: 'Somebody signs up, and you send a welcome email. When does the page answer?', options: ['After the email is sent', 'As soon as the job is on the queue', 'When the worker has started the job'], a: 1, why: 'The person does not need to wait for the email. A worker sends it a moment later.' },
    { q: 'A worker crashes in the middle of a job. What should happen?', options: ['The job is lost', 'The queue waits until that worker is back', 'The job comes back, and another worker takes it'], a: 2, why: 'A job only leaves the queue when a worker says that it is done.' },
    { q: 'Which job is safe to run twice?', options: ['Set the order to “paid”', 'Take 10 euros from the card', 'Send a text message'], a: 0, why: 'Setting the same value again changes nothing. The other two would happen twice, unless you remember the job’s id.' },
  ],
  'rate-limiting': [
    { q: 'A caller sends too many requests. Which status code do you answer?', options: ['404', '429', '500'], a: 1, why: '429 means “too many requests”. Add `Retry-After`, so the caller knows when to come back.' },
    { q: 'Your app gets a 429 from an API. What does it do?', options: ['Ask again at once', 'Ask again through another server', 'Wait as long as it says, then ask again'], a: 2, why: 'Asking again at once makes the rush bigger, and often blocks you for longer.' },
    { q: 'You have five servers, and each counts in its own memory. The limit is 100. How many can get through?', options: ['Up to 500', 'Exactly 100', '20'], a: 0, why: 'Each server allows 100 by itself. To count together, they need one shared place, such as Redis.' },
  ],
  microservices: [
    { q: 'Three people build a new product. What is a good start?', options: ['Twelve microservices', 'One app with tidy parts', 'One service for each table'], a: 1, why: 'One app is easier to build, test and change. You can split it later, when you know where.' },
    { q: 'The stock service does not answer. What should the product page do?', options: ['Wait until it does', 'Show an error for the whole page', 'Stop waiting soon, and show the rest'], a: 2, why: 'A short time limit and a plan B keep one sick service from breaking everything.' },
    { q: 'The orders service needs a number from the stock service. How does it get it?', options: ['It asks the stock service', 'It reads the stock tables directly', 'It keeps its own copy, and never updates it'], a: 0, why: 'If both read the same tables, neither can change them without breaking the other.' },
  ],
  solid: [
    { q: 'One function checks the form, saves it and sends an email. Which rule does it break?', options: ['Single responsibility', 'Liskov substitution', 'Dependency inversion'], a: 0, why: 'It has three jobs, so it has three reasons to change. Split it into three.' },
    { q: 'You want to add payment by voucher. What does good code let you do?', options: ['Change every file that says “card”', 'Copy the checkout and edit it', 'Add a new piece, and leave the checkout alone'], a: 2, why: 'That is open/closed: open for new things, closed for changes to what already works.' },
    { q: 'Why hand `sendMail` to the checkout from outside?', options: ['It makes the code faster', 'You can swap it, for example for a fake one in a test', 'The checkout then has fewer lines'], a: 1, why: 'The checkout depends on a promise, “this sends a mail”, and not on one special service.' },
  ],
  browser: [
    { q: 'Which change is the cheapest for the browser?', options: ['A new width', 'A new text colour', 'A new font size'], a: 1, why: 'A colour only needs painting. A new size means that the boxes must be measured again.' },
    { q: 'Your script in the `<head>` holds up the page. What helps?', options: ['Add `defer`', 'Move it into the CSS', 'Move it above the CSS'], a: 0, why: 'With `defer`, it is downloaded on the side and runs when the HTML has been read.' },
    { q: 'You want to slide a box to the right, very smoothly. What do you animate?', options: ['`left`', '`margin-left`', '`transform`'], a: 2, why: '`left` and `margin-left` need layout in every picture. `transform` usually moves a finished picture.' },
  ],
  'event-loop': [
    { q: 'A timer with 0 ms and a resolved promise are waiting. Which one runs first?', options: ['The timer', 'The one that was written first', 'The promise'], a: 2, why: 'All the promises go first. Only then does the next timer or click get its turn.' },
    { q: 'A loop runs for two seconds. What happens to a click in that time?', options: ['It waits until the loop is done', 'It stops the loop', 'It runs on another thread'], a: 0, why: 'There is only one worker. The click waits in the basket, and the page feels frozen.' },
    { q: 'You search for “cat” and then for “cake”. The answer for “cat” arrives last. What should the page show?', options: ['Cats, because they came last', 'Cakes', 'Both'], a: 1, why: 'The newest question counts, not the newest answer. Stop the old request, or ignore it.' },
  ],
  components: [
    { q: 'You have a list of items. Where do you keep how many there are?', options: ['Nowhere: use `items.length`', 'In its own state', 'In `localStorage`'], a: 0, why: 'What you can work out, you do not save. A second copy can be wrong.' },
    { q: 'Two components need the same filter. Where does it live?', options: ['In both, and you keep them the same', 'In the first one', 'In their nearest parent'], a: 2, why: 'One truth, in one place. The parent hands it down to both.' },
    { q: 'You write `items.push(x)` and then `setItems(items)`. Why does nothing change on the page?', options: ['`push` returns the new length, not the list', 'It is still the same array for React', 'State only changes after a reload'], a: 1, why: 'React compares the old array with the new one, and it is the same. Write `setItems([...items, x])`.' },
  ],
  'web-performance': [
    { q: 'You are about to press “Cancel”. An advert loads, and you hit “Buy”. Which number is bad?', options: ['LCP', 'CLS', 'INP'], a: 1, why: 'CLS says how much things jump. Keep a free place for everything that arrives late.' },
    { q: 'A page is slow. What do you do first?', options: ['Rewrite it in another framework', 'Add `useMemo` everywhere', 'Measure where the time goes'], a: 2, why: 'The slow part is often not where you think. Fix the biggest one, and measure again.' },
    { q: 'A chart library is huge, and only the report page needs it. What now?', options: ['Load it when somebody opens the report', 'Load it first, so it is ready', 'Load it on every page, but minified'], a: 0, why: 'Then nobody else pays for it. `import()` makes a separate file.' },
  ],
  accessibility: [
    { q: 'Something should happen on this page when people click. Which element do you use?', options: ['`<div onclick>`', '`<a href="#">`', '`<button>`'], a: 2, why: 'A button already works with the keyboard, and a screen reader says that it is one.' },
    { q: 'A picture is only decoration. What do you write?', options: ['`alt=""`', 'No `alt` at all', '`alt="picture"`'], a: 0, why: 'An empty `alt` says “skip this”. With no `alt`, some screen readers read out the name of the file.' },
    { q: 'What is the quickest useful test?', options: ['Check that the page has no console errors', 'Use the page without your mouse', 'Add `aria-label` to everything'], a: 1, why: 'Press Tab. If you get lost or stuck, so will others. It takes two minutes.' },
  ],
  testing: [
    { q: 'You find a bug in the price. What do you do first?', options: ['Write a test that fails', 'Fix it quickly', 'Add a log line and wait'], a: 0, why: 'The test proves that you found it. When it passes, you know it is fixed, and it stays fixed.' },
    { q: 'How should a test find the “Buy” button?', options: ['By its CSS class', 'By its role and its name', 'As the third button on the page'], a: 1, why: 'That is how people find it. Classes and places change, although the button still works.' },
    { q: 'Which path most deserves a test through the whole app?', options: ['The search filters', 'The profile picture', 'Paying'], a: 2, why: 'These tests are slow. Keep them for what would hurt the most if it broke.' },
  ],
  'sql-joins': [
    { q: 'You join customers and orders with a plain `JOIN`. What happens to a customer with no orders?', options: ['They show up once, with empty fields', 'They are not in the result', 'The query stops with an error'], a: 1, why: 'A plain join keeps only pairs. With `LEFT JOIN`, the customer stays and the order fields are `NULL`.' },
    { q: 'How do you find the loans where `back` is empty?', options: ['`WHERE back = NULL`', "`WHERE back = ''`", '`WHERE back IS NULL`'], a: 2, why: '`NULL` means “not known”, so comparing with `=` is never true.' },
    { q: 'An order has 2 items and 3 payments. You join both to the order. How many rows do you get?', options: ['6', '5', '3'], a: 0, why: 'Every item with every payment: 2 times 3. That is why sums are suddenly too high.' },
  ],
  'sql-grouping': [
    { q: 'You want only the towers with more than 10 pupils. Where does that rule go?', options: ['In `HAVING`', 'In `WHERE`', 'In `ORDER BY`'], a: 0, why: '`WHERE` runs before there are groups, so it cannot know how many there are.' },
    { q: 'After a `LEFT JOIN`, Lotte has no loans. What does `count(*)` say for her?', options: ['0', '1', '`NULL`'], a: 1, why: 'She is still one row, just with an empty loan. `count(l.id)` says 0.' },
    { q: 'You want each pupil, and next to it their place in the class. Every pupil keeps their own row. What do you use?', options: ['`GROUP BY`', '`DISTINCT`', 'A window function'], a: 2, why: '`rank() OVER (…)` looks at the other rows, but keeps each one. `GROUP BY` makes one row out of many.' },
  ],
  'sql-indexes': [
    { q: 'The plan says “Seq Scan” on a table with 30 rows. What do you do?', options: ['Add an index at once', 'Run `ANALYZE` until it changes', 'Nothing, that is fine'], a: 2, why: 'With so few rows, reading them all is the fastest way. An index would not even be used.' },
    { q: 'There is an index on `email`. Which one can use it?', options: ["`WHERE email = 'mira@moonwell.example'`", "`WHERE lower(email) = 'mira@moonwell.example'`", "`WHERE email LIKE '%moonwell.example'`"], a: 0, why: 'The index is sorted by `email` as it is, from the first letter on. The other two ask something else.' },
    { q: 'You often ask for one customer’s orders, newest first. Which index is best?', options: ['`(created_at, customer_id)`', '`(customer_id, created_at)`', 'Two indexes, one on each column'], a: 1, why: 'First the column that you compare with `=`, then the one that you sort by. Then the rows are already in order.' },
  ],
  mongodb: [
    { q: 'Where do you keep the lines of an order?', options: ['Inside the order', 'In their own collection, with a reference', 'In one long text'], a: 0, why: 'They belong to one order, there are only a few, and you nearly always read them together.' },
    { q: 'A page gets a million likes. Where do you keep who liked it?', options: ['In a list inside the page', 'In the name of the collection', 'In their own collection'], a: 2, why: 'A list that grows without end makes the document slow, and at 16 MB it is over.' },
    { q: 'Two people press “like” at the same time. What counts both?', options: ['Read the number, add 1, save it', 'Use `$inc`', 'Save the whole document again'], a: 1, why: 'The database adds them one after the other. If your code does the sum, both may write the same number.' },
  ],
  'mongodb-aggregation': [
    { q: 'Where does `$match` go, if you can choose?', options: ['At the end', 'After `$group`', 'At the beginning'], a: 2, why: 'There it can use an index, and all the other steps get fewer documents.' },
    { q: 'What does `$lookup` give you when it finds one match?', options: ['A list with one document in it', 'The document itself', 'Only its `_id`'], a: 0, why: 'It is always a list, also with one match or none. `$unwind` takes the document out.' },
    { q: 'Sam has no `trunk`. You use `$unwind` on it. What happens to Sam?', options: ['He stays, with an empty trunk', 'He disappears', 'MongoDB stops with an error'], a: 1, why: 'Without a word! Add `preserveNullAndEmptyArrays: true` if you need him.' },
  ],
}

export const quizFor = (slug: string) => more[slug] ?? hops.find((h) => h.slug === slug)?.quiz
