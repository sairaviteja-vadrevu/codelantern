import { hops } from './hops'

type Question = (typeof hops)[number]['quiz'][number]

/** Questions for topics that have no lesson with a machine. `a` is the right option, counted from 0. */
const more: Record<string, Question[]> = {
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
    { q: 'How does a hash map find a value so quickly?', options: ['It looks at every key, very fast', 'It keeps the keys sorted', 'It works out the place from the key'], a: 2, why: 'A small sum turns the key into a place. So it goes straight there, like Tobin to hook 5.' },
    { q: 'Two keys land in the same place. What happens?', options: ['Both are kept, and the map compares the keys', 'The first one is deleted', 'The map breaks'], a: 0, why: 'This is a collision, and it is normal. The map checks the key itself, as Mira read the name on the cloak.' },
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
    { q: 'What must be true before you can use binary search?', options: ['The list is short', 'The list holds only numbers', 'The list is sorted'], a: 2, why: 'You throw away half because everything there is too small or too big. That only works in order.' },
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
    { q: 'Why is this faster than trying every pair?', options: ['It uses two processors', 'It guesses well', 'Each step rules out one item for good'], a: 2, why: 'With n items there are fewer than n steps. Trying every pair takes about n × n steps.' },
    { q: 'The list is not sorted, and you may not change the order. What is a good way to find the pair?', options: ['Two pointers anyway', 'A hash map of what you have seen', 'Binary search'], a: 1, why: 'For each number, ask the map for the one that is missing. It needs no order, but some memory.' },
  ],
  git: [
    { q: 'You pushed a broken commit, and your team already has it. What is the safe way back?', options: ['git revert', 'git push --force', 'Delete the project'], a: 0, why: 'Revert adds a new commit that does the opposite. The history stays, so nobody’s copy goes wrong.' },
    { q: 'What is a branch for?', options: ['Making a backup of your computer', 'Trying something without touching the version that works', 'Making Git faster'], a: 1, why: 'You can break things there in peace. When it works, you merge it.' },
    { q: 'You committed a password by mistake, and pushed it. What do you do first?', options: ['Delete the line and commit again', 'Hope that nobody saw it', 'Change the password'], a: 2, why: 'The old commit still has it, and somebody may have a copy. Only a new password makes the old one worthless.' },
  ],
  'sql-nosql': [
    { q: 'You build a shop: users, orders and payments. Where do you start?', options: ['A document database', 'A SQL database', 'One big text file'], a: 1, why: 'These things belong together and must always be correct. That is what tables, rules and transactions are for.' },
    { q: 'Each product has different details: sizes, volts, pages. What fits well?', options: ['One column for every possible detail', 'A text column with commas', 'A document, such as a jsonb column'], a: 2, why: 'A document can have any shape. Keep what every product has, such as the price, in normal columns.' },
    { q: 'You ask one question across a million documents, and it takes a minute. Why?', options: ['It opens every single one', 'Documents are always slow', 'The network is broken'], a: 0, why: 'Without an index, the database has to look into each document, just like Rafe with the trunks.' },
  ],
  'message-queues': [
    { q: 'Somebody signs up, and you send a welcome email. When does the page answer?', options: ['After the email is sent', 'As soon as the job is on the queue', 'After the person opens the email'], a: 1, why: 'The person does not need to wait for the email. A worker sends it a moment later.' },
    { q: 'A worker crashes in the middle of a job. What should happen?', options: ['The job is lost', 'The whole queue stops', 'The job comes back, and another worker takes it'], a: 2, why: 'A job only leaves the queue when a worker says that it is done.' },
    { q: 'Which job is safe to run twice?', options: ['Set the order to “paid”', 'Take 10 euros from the card', 'Send a text message'], a: 0, why: 'Setting the same value again changes nothing. The other two would happen twice, unless you remember the job’s id.' },
  ],
  'rate-limiting': [
    { q: 'A caller sends too many requests. Which status code do you answer?', options: ['404', '429', '500'], a: 1, why: '429 means “too many requests”. Add `Retry-After`, so the caller knows when to come back.' },
    { q: 'Your app gets a 429 from an API. What does it do?', options: ['Ask again at once', 'Ask ten times, to be sure', 'Wait as long as it says, then ask again'], a: 2, why: 'Asking again at once makes the rush bigger, and often blocks you for longer.' },
    { q: 'You have five servers, and each counts in its own memory. The limit is 100. How many can get through?', options: ['Up to 500', 'Exactly 100', '20'], a: 0, why: 'Each server allows 100 by itself. To count together, they need one shared place, such as Redis.' },
  ],
  microservices: [
    { q: 'Three people build a new product. What is a good start?', options: ['Twelve microservices', 'One app with tidy parts', 'One service for each person'], a: 1, why: 'One app is easier to build, test and change. You can split it later, when you know where.' },
    { q: 'The stock service does not answer. What should the product page do?', options: ['Wait until it does', 'Show an error for the whole page', 'Stop waiting soon, and show the rest'], a: 2, why: 'A short time limit and a plan B keep one sick service from breaking everything.' },
    { q: 'The orders service needs a number from the stock service. How does it get it?', options: ['It asks the stock service', 'It reads the stock tables directly', 'It guesses'], a: 0, why: 'If both read the same tables, neither can change them without breaking the other.' },
  ],
  solid: [
    { q: 'One function checks the form, saves it and sends an email. Which rule does it break?', options: ['Single responsibility', 'Liskov substitution', 'None, it is short'], a: 0, why: 'It has three jobs, so it has three reasons to change. Split it into three.' },
    { q: 'You want to add payment by voucher. What does good code let you do?', options: ['Change every file that says “card”', 'Copy the checkout and edit it', 'Add a new piece, and leave the checkout alone'], a: 2, why: 'That is open/closed: open for new things, closed for changes to what already works.' },
    { q: 'Why hand `sendMail` to the checkout from outside?', options: ['It makes the code faster', 'You can swap it, for example for a fake one in a test', 'JavaScript demands it'], a: 1, why: 'The checkout depends on a promise, “this sends a mail”, and not on one special service.' },
  ],
}

export const quizFor = (slug: string) => more[slug] ?? hops.find((h) => h.slug === slug)?.quiz
