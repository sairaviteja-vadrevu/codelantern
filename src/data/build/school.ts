/** Code and questions for book two of the tale. */
import joinJs from '../../../examples/hash-maps/join.js?raw'
import hashMap from '../../../examples/hash-maps/hash-map.js?raw'
import twoNumbers from '../../../examples/hash-maps/two-numbers.js?raw'
import comments from '../../../examples/trees/Comments.jsx?raw'
import size from '../../../examples/trees/size.js?raw'
import treeJs from '../../../examples/trees/tree.js?raw'
import isSearchTree from '../../../examples/trees/is-search-tree.js?raw'
import editor from '../../../examples/stacks-queues/Editor.jsx?raw'
import jobs from '../../../examples/stacks-queues/jobs.js?raw'
import jobServer from '../../../examples/stacks-queues/server.js?raw'
import brackets from '../../../examples/stacks-queues/brackets.js?raw'
import apiServer from '../../../examples/apis/server.js?raw'
import apiClient from '../../../examples/apis/api.js?raw'
import loginServer from '../../../examples/logins/server.js?raw'
import passwords from '../../../examples/logins/passwords.js?raw'
import login from '../../../examples/logins/Login.jsx?raw'
import branch from '../../../examples/git/branch.sh?raw'
import undo from '../../../examples/git/undo.sh?raw'
import type { Extra } from './types'

const modules = { cmd: 'npm pkg set type=module', does: 'Let Node use import' }

export const school: Record<string, Extra> = {
  'hash-maps': {
    examples: [
      {
        id: 'join', tab: 'Frontend or backend', title: 'Match two lists quickly',
        when: 'Use it when you have orders in one list and customers in another. It is the most common way to make slow code fast.',
        packages: [], check: 'Tested with Node. It needs no packages.', setup: [modules], files: [{ name: 'join.js', code: joinJs }],
        notes: ['`find` inside `map` is a loop inside a loop. It feels fine with 20 rows and freezes with 20,000.', 'Building the `Map` costs one walk through the list. After that, every `get` is one step.', '`countBy` works for “how many of each”, which is half of all reports.'],
        mistake: 'Using objects as keys. `map.get({ id: 1 })` finds nothing, because that is a new object. Use the id itself.',
      },
      {
        id: 'inside', tab: 'How it works inside', title: 'Build a small hash map',
        when: 'Do this once to understand it. In real work, always use the built-in `Map`.',
        packages: [], check: 'Tested against the real Map with thousands of random keys.', setup: [modules], files: [{ name: 'hash-map.js', code: hashMap }],
        notes: ['The hook number is the hash, cut down to the number of hooks with `%`.', 'Every hook holds a short list, for names that land in the same place.', 'It doubles its hooks when it gets full, so those lists stay short.'],
        mistake: 'Forgetting to compare the key itself. Two names on one hook would then return each other’s values.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'How does a hash map find a value so fast?', answer: ['It runs the key through a hash function, which gives a number. That number points straight to a bucket, so it does not search the other keys.', 'If two keys land in the same bucket, it compares the keys. On average a lookup is **O(1)**. In the worst case, when everything lands in one bucket, it is O(n).'], checking: 'That you know why it is fast, and that O(1) is an average.', trap: 'Saying it is always O(1), with no word about collisions.', next: 'What happens when it fills up? It makes more buckets and moves everything, so one insert is slow now and then.' },
      { kind: 'Coding', q: 'Find two numbers in an unsorted list that add up to a target.', answer: ['The slow way tries every pair, which is O(n²).', 'I walk through the list once and remember each number in a map. For each new number, I ask if the one I need has been seen already. That is O(n) time and O(n) memory.'], code: { name: 'two-numbers.js', code: twoNumbers }, checking: 'That you trade memory for speed, and say so.', trap: 'Adding the number before checking. With a target of 8, a single 4 would then match itself.', next: 'What if the list is sorted? Then two pointers do it with no extra memory.' },
      { kind: 'Frontend', q: 'When would you use a Map and not a plain object?', answer: ['I use a `Map` when the keys are data, such as ids that people add and remove. Any value can be a key, it knows its `size`, and it keeps the order.', 'I use an object when the keys are fixed names I write in the code, or when I need JSON.'], checking: 'That you pick by use, not by habit.', trap: 'Forgetting that object keys become strings, so `1` and `"1"` are the same key.', next: 'How do you send a Map as JSON? Turn it into a list first, with `[...map]`.' },
      { kind: 'Backend', q: 'If hash maps are so fast, why do databases mostly use trees for indexes?', answer: ['A hash can only answer “exactly this key”. It keeps no order.', 'A B-tree keeps the keys sorted, so it can also answer “from May to June”, “the newest ten” and “starts with ni”. It is still very fast, with only a few steps for millions of rows.'], checking: 'That you know what a hash map cannot do.', trap: 'Saying that trees are faster. For one exact key, a hash can be quicker.', next: 'When is a hash index a good fit? When you only ever look up exact values, such as a long token.' },
    ],
  },
  trees: {
    examples: [
      {
        id: 'comments', tab: 'Frontend', title: 'Show replies inside replies',
        when: 'Use it for comments, menus and folders. Databases send flat lists, and people want to see a tree.',
        packages: ['react'], setup: [{ cmd: 'npm install react react-dom', does: 'Add React, if your app does not have it yet' }], files: [{ name: 'Comments.jsx', code: comments }],
        notes: ['`toTree` first puts every comment in a `Map`, so finding a parent is one step.', '`Comment` draws a `List`, and `List` draws `Comment`. That is recursion in React.', 'A comment whose parent is missing goes to the top, so nothing disappears.'],
        mistake: 'Letting replies go 50 levels deep. The page gets very narrow. Stop indenting after a few levels.',
      },
      {
        id: 'size', tab: 'Backend', title: 'Measure a folder',
        when: 'Use this shape whenever you must walk through all of a tree: folders, categories, or JSON.',
        packages: [], check: 'Tested with Node 26. `import.meta.main` needs Node 24.2 or newer.', setup: [modules, { cmd: 'node size.js .', does: 'Measure the folder you are in' }], files: [{ name: 'size.js', code: size }],
        notes: ['The function answers for one file at once. For a folder, it calls itself. Those are the two halves of every recursion.', 'It adds up file sizes. The space on the disk can be a little different.'],
        mistake: 'Following links. A link can point back to its own parent, and then it never ends.',
      },
      {
        id: 'inside', tab: 'How it works inside', title: 'Build a small search tree',
        when: 'Do this once for interviews. In real work, the database keeps the tree for you.',
        packages: [], check: 'Tested with thousands of random values.', setup: [modules], files: [{ name: 'tree.js', code: treeJs }],
        notes: ['`has` never looks at the side it did not choose. That is why it is quick.', '`inOrder` gives the values sorted, with no sorting step.'],
        mistake: 'Adding values that are already sorted. Every one goes right, and the tree becomes one long, slow line.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is a binary search tree, and when is it slow?', answer: ['Each node has up to two children. Everything on the left is smaller, and everything on the right is bigger. So each step can leave out a whole side.', 'If it is balanced, a search is O(log n). If the values arrive in order, it becomes one long line, and a search is O(n). Real systems use trees that balance themselves.'], checking: 'That you mention balance without being asked.', trap: 'Promising O(log n) every time.', next: 'Name one that stays balanced. Red-black trees in memory, and B-trees on disk.' },
      { kind: 'Coding', q: 'Check if a tree is a valid binary search tree.', answer: ['Comparing a node with its own children is not enough. A 6 can sit happily under a 12, and still be on the wrong side of the 8 at the top.', 'So I pass limits down. Each node must be between a low and a high value, and each step makes one limit tighter. It visits every node once: O(n).'], code: { name: 'is-search-tree.js', code: isSearchTree }, checking: 'That you see the problem with looking only one level down.', trap: 'Checking only parent and child.', next: 'Another way? Read it in order, and check that every value is bigger than the last one.' },
      { kind: 'Coding', q: 'What is the difference between depth-first and breadth-first search?', answer: ['Depth-first goes down one branch to the end, then comes back. It uses a stack, or recursion. Breadth-first visits level by level, and uses a queue.', 'I pick breadth-first to find the shortest way with equal steps, or the nearest match. I pick depth-first to visit everything, or to explore whole paths.'], checking: 'That you connect each one to its stack or queue, and know when to use it.', trap: 'Saying one is always faster. Both visit every node once.', next: 'Which one uses less memory? It depends. Depth-first needs the height, and breadth-first needs the widest level.' },
      { kind: 'Backend', q: 'How would you store nested comments in an SQL database?', answer: ['The simplest way is a `parent_id` column on each comment, with an index on the post. I load all the comments of one post in one query, and build the tree in code.', 'If I need only one branch of a very big tree, I use a recursive query, `WITH RECURSIVE`.'], checking: 'That you avoid one query per comment.', trap: 'Fetching the replies of each comment on its own. 200 comments become 201 queries.', next: 'What if a thread has 50,000 comments? Load the top level a page at a time, and load replies when somebody opens them.' },
    ],
  },
  'stacks-queues': {
    examples: [
      {
        id: 'undo', tab: 'Frontend', title: 'Undo and redo',
        when: 'Use it for editors, drawings and forms: anything where people try things out.',
        packages: ['react'], setup: [{ cmd: 'npm install react react-dom', does: 'Add React, if your app does not have it yet' }], files: [{ name: 'Editor.jsx', code: editor }],
        notes: ['There are two stacks. Undo moves one step from `past` to `future`, and redo moves it back.', 'Typing something new empties `future`. You cannot redo what never followed.', 'This saves every key press. In a real editor, save one step per pause, and keep only the last 100.'],
        mistake: 'Changing the old arrays in place. React then thinks nothing changed, and does not redraw.',
      },
      {
        id: 'jobs', tab: 'Backend', title: 'Answer now, work later',
        when: 'Use it for slow things nobody should wait for, such as emails, pictures and reports.',
        packages: ['express'], setup: [{ cmd: 'npm install express', does: 'Add the package' }, modules], files: [{ name: 'jobs.js', code: jobs }, { name: 'server.js', code: jobServer }],
        notes: ['The server answers 202 at once. The person sees it immediately, and the email goes out a moment later.', 'One failed job is written down, and the rest carry on.', '`shift` is fine for a few thousand jobs. For very long lines, use a real queue.'],
        mistake: 'Keeping important jobs only in memory. A restart loses them. Use Redis with BullMQ, or a table in your database.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between a stack and a queue?', answer: ['A stack gives back the newest thing first, like a pile of plates. A queue gives back the oldest first, like people in a line.', 'Undo, the call stack and depth-first search use a stack. Waiting jobs, printers and breadth-first search use a queue.'], checking: 'That you can name real uses, not only the words.', trap: 'Knowing LIFO and FIFO, and then having no example.', next: 'How would you build a queue from two stacks? Push on one. When the other is empty, tip everything over into it, which turns the order round.' },
      { kind: 'Coding', q: 'Check if every bracket in a text is closed in the right order.', answer: ['The bracket that opened last must close first, so this is a stack.', 'I push each opening bracket. For a closing one, I take the top and check that they belong together. At the end the stack must be empty. That is O(n).'], code: { name: 'brackets.js', code: brackets }, checking: 'That you see “last opened, first closed” and think of a stack.', trap: 'Forgetting the check at the end. `((` would pass.', next: 'Can you just count them? Only with one kind of bracket. With two kinds, `([)]` would pass.' },
      { kind: 'Backend', q: 'Why put a queue between two services?', answer: ['The first service can answer quickly, and does not care if the second is slow or down. The queue keeps the work safe, and it smooths out busy moments.', 'The price is that things happen a bit later, and there is one more part to run. Most queues can also deliver a job twice, so the worker must cope with that.'], checking: 'That you know the cost, and that you mention jobs arriving twice.', trap: 'Assuming that each job arrives exactly once.', next: 'What about a job that always fails? Try a few times, wait longer each time, then move it to a **dead-letter queue** for a person to look at.' },
      { kind: 'Frontend', q: 'What is a stack overflow?', answer: ['Each function call puts a note on the call stack, and takes it off when it finishes. If a function keeps calling itself, the notes pile up until there is no room.', 'Usually the stop condition is missing or never reached. If the data is just very deep, I use a loop with my own stack.'], checking: 'That you understand what the call stack does.', trap: 'Saying “not enough memory”. The call stack has its own, much smaller, limit.', next: 'How do you find it? The error shows the same function again and again. Read where it calls itself.' },
    ],
  },
  apis: {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'A small, polite API',
        when: 'Use this shape for most apps: one address per thing, and the method says what to do with it.',
        packages: ['express'], setup: [{ cmd: 'npm install express', does: 'Add the package' }, modules, { cmd: 'node server.js', does: 'Start it, then open localhost:3000/v1/stories' }], files: [{ name: 'server.js', code: apiServer }],
        notes: ['It asks for three and shows two. The third only tells it whether there is a next page.', 'A new story answers 201, and says where it lives in the `Location` header.', 'Every error has the same shape, `{ error }`. The app needs only one way to show it.', 'Anybody can delete here. Add a login before you use this for real.'],
        mistake: 'Answering 200 with an error inside. Then every app must open the box to learn that it is empty.',
      },
      {
        id: 'client', tab: 'Frontend', title: 'Keep all calls in one file',
        when: 'Use it as soon as two components talk to the same API.',
        packages: [], check: 'Tested against the server in the other tab. It uses the `fetch` that browsers have.', setup: [{ cmd: 'touch src/api.js', does: 'Make the file. There is nothing to install' }], files: [{ name: 'api.js', code: apiClient }],
        notes: ['Your components say `addStory(title)`. They do not know about addresses or headers.', '`fetch` does not fail on a 404 or 500. You must check `res.ok` yourself.', 'If the API moves to `/v2`, you change one file.'],
        mistake: 'Putting a secret key in this file. Everybody can read the code in a browser. Keep keys on the server.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is an API? Explain it to somebody who does not code.', answer: ['It is like the menu in a restaurant. You see what you can order and how to ask for it. You never go into the kitchen.', 'The cook can change the kitchen, and you do not notice, because the menu is the same. An API does that for programs.'], checking: 'That you can explain a hard thing simply.', trap: 'Starting with “Application Programming Interface” and then using three more hard words.', next: 'And what makes it a REST API? It uses normal web addresses for things, and the HTTP methods for what to do with them.' },
      { kind: 'Backend', q: 'What does idempotent mean, and why does it matter?', answer: ['It means that doing it twice has the same effect as doing it once. GET, PUT and DELETE should be like that. POST usually is not.', 'It matters because networks fail. If the answer gets lost, the app asks again. With a payment, that must not charge twice. So the app sends an **idempotency key**, and the server remembers which keys it has done.'], checking: 'That you connect it to retries and money.', trap: 'Saying the *answer* must be the same. The effect must be. A second DELETE may well say 404.', next: 'Where do you store the keys? In the same database, saved in the same transaction as the payment.' },
      { kind: 'Backend', q: 'You must rename a field, but thousands of apps use your API. What do you do?', answer: ['Renaming breaks people, so I add the new field and keep the old one. Both have the same value for a while.', 'I write it in the docs, measure who still uses the old one, tell them, and give a date. Only then do I remove it, in a new version if the API has versions.'], checking: 'That you think of the people who use it.', trap: 'Going straight to `/v2` for every small change. Then you look after two APIs for years.', next: 'Which changes are safe? Adding a new optional field, or a new address.' },
      { kind: 'Backend', q: 'How would you return a list of a million items?', answer: ['A page at a time, and with a limit the caller cannot remove.', 'I prefer a **cursor**: “give me 20 after id 341”. With an index, it stays quick however far you go, and new items do not shift the pages. “Skip 100,000” makes the database count through all of them.'], checking: 'That you know why skipping gets slow.', trap: 'Only naming `page=5`, without its problems.', next: 'When is `page=5` fine? For short lists, or when people must jump to a page number.' },
    ],
  },
  logins: {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'Log in, stay in, log out',
        when: 'Read it to understand how logins work. For a real product, a tested library or service saves you many mistakes.',
        packages: ['express', 'express-session'], setup: [{ cmd: 'npm install express express-session', does: 'Add the packages' }, modules, { cmd: 'export SESSION_SECRET=$(openssl rand -hex 32)', does: 'Make your own secret, and keep it out of Git' }], files: [{ name: 'server.js', code: loginServer }, { name: 'passwords.js', code: passwords }],
        notes: ['`scrypt` comes with Node and is slow on purpose. bcrypt and Argon2 are good too.', '`regenerate` gives a new badge at login. An old one that somebody planted is worth nothing.', '“Wrong name or password” does not say which. Otherwise people could find out who has an account.', 'It still needs a limit on guesses, and a shared place such as Redis for the sessions.'],
        mistake: 'Hiding a button and calling it security. Anybody can send the request without your page. The server must check.',
      },
      {
        id: 'form', tab: 'Frontend', title: 'A login form that helps',
        when: 'Use it for any login page. The small details let password managers do their work.',
        packages: ['react'], setup: [{ cmd: 'npm install react react-dom', does: 'Add React, if your app does not have it yet' }], files: [{ name: 'Login.jsx', code: login }],
        notes: ['`autoComplete` tells the password manager what each box is for.', '`role="alert"` makes a screen reader say the error.', 'The cookie comes by itself. This code never sees it, and that is good.'],
        mistake: 'Blocking paste in the password box. It stops password managers, and people choose weaker passwords.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between authentication and authorization?', answer: ['Authentication asks who you are. Authorization asks what you may do.', 'At a hotel, showing your passport is the first one. The key card that opens only your room is the second. On the web, a failure of the first is 401, and of the second is 403.'], checking: 'That you keep the two apart, also in the status codes.', trap: 'Mixing up 401 and 403. The name of 401, “Unauthorized”, does not help.', next: 'When would you answer 404 and not 403? When even knowing that the thing exists is a secret.' },
      { kind: 'Backend', q: 'How do you store passwords?', answer: ['I do not store them. I store a hash made with a slow function, such as Argon2, scrypt or bcrypt, with a different random salt for each person.', 'Slow, because then a thief can only try a few guesses per second. The salt makes sure that two people with the same password have different hashes, so ready-made lists do not work.'], checking: 'That you say slow, and salted, and why.', trap: 'Saying SHA-256. It is made to be fast, and that helps the thief.', next: 'Is that encryption? No. You can turn encryption back with a key. A hash has no way back.' },
      { kind: 'Backend', q: 'Sessions or JWTs: which would you choose?', answer: ['For a normal website, a session. The browser holds a random id in an `HttpOnly` cookie, and the server knows the rest. To log somebody out, I delete the session.', 'A **JWT** holds the facts itself, signed. Any server can check it without asking a database, which suits many services. But it is valid until it expires, so I would keep it short.'], checking: 'That you know the price of each, above all cancelling a JWT.', trap: 'Choosing JWT because it is modern, or thinking that it is encrypted. Anybody can read what is inside.', next: 'How do you cancel a JWT early? Keep a list of cancelled ones, and then you have a session again.' },
      { kind: 'Frontend', q: 'Where should the browser keep a login?', answer: ['In a cookie with `HttpOnly`, `Secure` and `SameSite`. Scripts cannot read it, so a bad script on the page cannot steal it.', 'In `localStorage`, every script can read it, also one from a package that was hacked. Cookies are sent by themselves, so I also protect against **CSRF**. `SameSite` helps a lot there.'], checking: 'That you know both dangers: XSS and CSRF.', trap: 'Saying cookies solve everything. A bad script can still act as the person while the page is open.', next: 'What does `SameSite=Lax` do? The cookie stays home when another site sends a POST, but goes along when you click a link.' },
    ],
  },
  git: {
    examples: [
      {
        id: 'branch', tab: 'Every day', title: 'From an idea to a pull request',
        when: 'This is a normal day in most teams. These few commands cover nearly all of it.',
        packages: [], check: 'Every command was run on a small test project.', setup: [{ cmd: 'git --version', does: 'Check that you have Git' }, { cmd: 'git config --global init.defaultBranch main', does: 'Call the first branch main in new projects' }], files: [{ name: 'branch.sh', code: branch }],
        notes: ['Look at `git diff` before you commit. You will find forgotten test lines nearly every time.', 'The note should say why. The change itself already shows what.', 'Small pull requests get read. Big ones get a quick “looks good”.'],
        mistake: 'Committing a password or a key. Deleting it later is not enough, because the history keeps it. Change the key at once.',
      },
      {
        id: 'undo', tab: 'When it goes wrong', title: 'Five ways to go back',
        when: 'Keep this page open on the day something breaks. Do not run it from top to bottom: pick the one you need.',
        packages: [], check: 'Every command was run on a small test project.', setup: [{ cmd: 'git status', does: 'Always look first. Git often tells you what to type' }], files: [{ name: 'undo.sh', code: undo }],
        notes: ['Pushed already? Use `revert`. Only yours? You can use `reset`.', '`--soft` keeps your work. `--hard` throws it away, so be careful with that one.', '`reflog` finds commits that seem lost. It cannot find work that was never committed.'],
        mistake: 'Using `push --force` on a shared branch. It can wipe out other people’s commits. On your own branch, use `--force-with-lease`.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between Git and GitHub?', answer: ['Git is the tool on your computer. It remembers every version of your project, and works without the internet.', 'GitHub is a website that keeps a copy of it, so that a team can share it. It adds things Git does not have, such as pull requests and issues. GitLab and Bitbucket do the same job.'], checking: 'That you know what works offline.', trap: 'Saying that a pull request is part of Git.', next: 'So what does `git push` do? It sends your commits to that other copy.' },
      { kind: 'Teamwork', q: 'Merge or rebase: what is the difference?', answer: ['A merge joins two branches and keeps both histories as they were. A rebase takes my commits and puts them on top of the newest main, one by one, as new commits.', 'I rebase my own branch to keep it tidy. I do not rebase commits that others already work on, because their history would no longer match.'], checking: 'That you know rebase makes new commits, and when that hurts.', trap: 'Saying one is always better. Do what your team does.', next: 'What is a squash merge? The whole branch becomes one commit on main.' },
      { kind: 'Teamwork', q: 'You just pushed a bug to main. What do you do?', answer: ['First I make it work again for the users. I run `git revert` on that commit and push. The history stays, and nobody else is in trouble.', 'I tell the team. Then I fix the bug calmly on a branch, with a test that would have caught it.'], checking: 'That you calm things down first, and that you talk to people.', trap: 'Using `reset` and a force push on main. Everybody else’s copy is then wrong.', next: 'You do not know which commit it was? `git bisect` finds it by looking in the middle, again and again.' },
      { kind: 'Teamwork', q: 'What is a merge conflict, and how do you solve one?', answer: ['Two people changed the same lines, and Git does not want to guess. It marks the place in the file and stops.', 'I read both sides and find out what each person wanted. Often the right answer has a bit of both. I remove the marks, run the tests, and commit. If I am not sure, I ask the other person.'], checking: 'That you care about what the code should do, and not only about removing the marks.', trap: 'Always taking your own side. That quietly deletes somebody’s work.', next: 'How do you get fewer of them? Small branches, merged often.' },
    ],
  },
}
