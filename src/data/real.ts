/** What really happens on each page of the tale, for developers. `scene` is the page it belongs to, counted from 0. Keep this file free of imports. */
export type Row = { scene: number; say: string; /** what the code is, shown above it */ in?: string; code?: string }
export type Real = {
  rows: Row[]
  /** the one thing to remember */ keep: string
  /** something to run or look at right now */ tryIt: { say: string; code?: string }
}

export const real: Record<string, Real> = {
  request: {
    rows: [
      { scene: 0, say: 'You type an address and press Enter. Or your code asks for something.', in: 'In your JavaScript', code: "const res = await fetch('/stories/9')" },
      { scene: 1, say: 'Your browser writes a small note. A request really is just a few lines of text.', in: 'What is sent', code: 'GET /stories/9 HTTP/1.1\nHost: stories.example\nAccept: text/html' },
      { scene: 3, say: 'The server reads the note and picks the piece of code that answers it.', in: 'On the server, with Express', code: "app.get('/stories/:id', (req, res) => {\n  const story = findStory(req.params.id)\n  res.send(story)\n})" },
      { scene: 5, say: 'The answer comes back. It starts with a number: 200 means it worked, 404 means not found.', in: 'What comes back', code: 'HTTP/1.1 200 OK\nContent-Type: text/html\n\n<h1>The lost star</h1>' },
    ],
    keep: 'A request is a question. A response is the answer. Nearly everything on the web is this, again and again.',
    tryIt: { say: 'See a real one. Lines with > are your question, lines with < are the answer.', code: 'curl -v http://example.com' },
  },
  network: {
    rows: [
      { scene: 0, say: 'A packet usually holds about 1,500 bytes. A photo is thousands of times bigger.', in: 'Quick sum', code: '3,000,000 bytes / 1,460 per packet = about 2,055 packets' },
      { scene: 1, say: 'TCP cuts the data up and numbers it, so it can be put back in order.', in: 'What is on each packet', code: 'seq 1:1461\nseq 1461:2921\nseq 2921:4381' },
      { scene: 2, say: 'Some packets get lost. Weak wifi and busy routers drop them. That is normal.' },
      { scene: 3, say: 'The other side keeps telling the sender which byte it is waiting for.', in: 'The answer from the other side', code: 'ack 1461     (I have part 1, but not part 2)' },
      { scene: 4, say: 'So the sender sends that part again.', in: 'Sent once more', code: 'seq 1461:2921' },
      { scene: 5, say: 'Your code never sees any of this. It just gets the data, in order.', in: 'In Node', code: "socket.on('data', (chunk) => save(chunk))" },
    ],
    keep: 'The network loses things. TCP counts and sends again, so your app does not have to. The price is waiting.',
    tryIt: { say: 'Send five small packets. Look at the time each one takes, and at “packet loss”.', code: 'ping -c 5 example.com' },
  },
  'names-and-locks': {
    rows: [
      { scene: 1, say: 'You know the name. Computers need the number, so yours asks DNS.', in: 'Asking DNS', code: '$ dig +short stories.example\n203.0.113.7' },
      { scene: 2, say: 'With plain HTTP, anybody on the way can read what you send. On shared wifi, for example.', in: 'What a stranger sees with HTTP', code: 'POST /login\n\nemail=nilo@sea.example&password=fish123' },
      { scene: 3, say: 'With HTTPS they see noise. They may still learn which site you visit, but not what you say.', in: 'What a stranger sees with HTTPS', code: '17 03 03 00 45 a8 1f 9c 52 e0 7b 3d …' },
      { scene: 4, say: 'Only your browser and the real server can open it. A certificate proves that the server is the real one.', in: 'What the certificate says', code: 'subject: stories.example\nissuer:  Let’s Encrypt\nexpires: in 90 days' },
    ],
    keep: 'DNS finds the place. HTTPS keeps the talk private, and proves who you are talking to.',
    tryIt: { say: 'Ask for the number behind a name.', code: 'dig +short example.com' },
  },
  vps: {
    rows: [
      { scene: 0, say: 'You can run a website on your laptop. Close the lid, and the website is gone.', in: 'On your laptop', code: '$ npm start\nListening on http://localhost:3000' },
      { scene: 2, say: 'So you rent a computer in a data centre. It has spare power and fast internet, and it stays on.' },
      { scene: 3, say: 'A VPS is one slice of a big computer. You get your own Linux and your own address.', in: 'A small one', code: '1 CPU\n1 GB memory\n25 GB disk\naddress 203.0.113.7' },
      { scene: 4, say: 'Is it too slow? Take a bigger size. The server usually has to restart for it.', in: 'Scaling up', code: '1 CPU, 1 GB   ->   4 CPU, 8 GB' },
    ],
    keep: 'A VPS gives you full control. It also makes you the one who installs the updates.',
    tryIt: { say: 'On any Linux server, see how much memory is left.', code: 'free -h' },
  },
  ssh: {
    rows: [
      { scene: 1, say: 'One command makes both parts: the lock and the key.', in: 'On your laptop', code: '$ ssh-keygen -t ed25519\n\n~/.ssh/id_ed25519       the key. Never share it\n~/.ssh/id_ed25519.pub   the lock. Share it freely' },
      { scene: 2, say: 'Put the lock on the server.', in: 'On your laptop', code: '$ ssh-copy-id nilo@203.0.113.7' },
      { scene: 3, say: 'Somebody without the key gets this. You will see it too, when you use the wrong key.', in: 'The answer', code: 'nilo@203.0.113.7: Permission denied (publickey).' },
      { scene: 4, say: 'With the key, you are in. Everything you type now runs on the server.', in: 'Logged in', code: '$ ssh nilo@203.0.113.7\nnilo@server:~$' },
    ],
    keep: 'The lock goes on servers. The key never leaves your computer.',
    tryIt: { say: 'Look if you already have a pair.', code: 'ls ~/.ssh' },
  },
  'go-live': {
    rows: [
      { scene: 0, say: 'The firewall decides which doors are open. Let SSH in first, or you lock yourself out.', in: 'On an Ubuntu server', code: "sudo ufw allow OpenSSH\nsudo ufw allow 'Nginx Full'\nsudo ufw enable" },
      { scene: 1, say: 'Nginx meets every visitor and passes them to your app.', in: 'Nginx settings', code: 'location / {\n  proxy_pass http://localhost:3000;\n}' },
      { scene: 2, say: 'Your app crashed, but Nginx is still there. So the visitor gets this.', in: 'In the browser', code: '502 Bad Gateway' },
      { scene: 3, say: 'Systemd sees that the app stopped, and starts it again.', in: 'The service file', code: '[Service]\nExecStart=/usr/bin/node /srv/app/server.js\nRestart=always' },
      { scene: 4, say: 'Now anybody can visit.', in: 'From any computer', code: '$ curl -I https://stories.example\nHTTP/2 200' },
    ],
    keep: 'Firewall, web server, app. When something breaks, check them in that order.',
    tryIt: { say: 'See which web server a site says it uses. Some sites hide it.', code: 'curl -I https://example.com' },
  },
  data: {
    rows: [
      { scene: 0, say: 'Your app writes things into tables, so they are still there after a restart.', in: 'SQL', code: "INSERT INTO stories (title, about)\nVALUES ('The lost star', 'star');" },
      { scene: 1, say: 'To find one row, the database may have to read all of them. Ask it with EXPLAIN.', in: 'PostgreSQL', code: "EXPLAIN SELECT * FROM stories WHERE about = 'star';\n\nSeq Scan on stories     (it reads every row)" },
      { scene: 2, say: 'An index takes it straight to the right rows. But every index makes writing a little slower.', in: 'SQL', code: 'CREATE INDEX ON stories (about);' },
      { scene: 4, say: 'Two changes that belong together go in a transaction. If one fails, both are undone.', in: 'SQL', code: "BEGIN;\nUPDATE shells  SET owner = 'moss' WHERE id = 1;\nUPDATE stories SET owner = 'sol'  WHERE id = 9;\nCOMMIT;" },
    ],
    keep: 'Slow to find? Think of an index. Must not half-happen? Use a transaction.',
    tryIt: { say: 'Put EXPLAIN in front of your slowest query. On a big table, look for “Seq Scan”.', code: 'EXPLAIN SELECT ...' },
  },
  'binary-search': {
    rows: [
      { scene: 0, say: 'The list must be in order. Start with all of it, and look in the middle.', in: 'JavaScript', code: 'let low = 0\nlet high = pages.length - 1\nconst middle = Math.floor((low + high) / 2)' },
      { scene: 1, say: 'Too small? Then forget the middle and everything before it.', in: 'JavaScript', code: 'if (pages[middle] < wanted) low = middle + 1' },
      { scene: 2, say: 'Too big? Then forget the middle and everything after it.', in: 'JavaScript', code: 'if (pages[middle] > wanted) high = middle - 1' },
      { scene: 3, say: 'Do it again until you find it. A million items take about 20 looks. People call that O(log n).', in: 'How many looks', code: '1,000 items           10\n1,000,000 items       20\n1,000,000,000 items   30' },
    ],
    keep: 'Every look throws half away. It works for any question where the answer flips once from no to yes.',
    tryIt: { say: 'Git can do this for you, to find the commit that broke your app. Here is how it works.', code: 'git help bisect' },
  },
  cache: {
    rows: [
      { scene: 0, say: 'The same slow question, thousands of times a day.', in: 'Every single visit', code: "SELECT * FROM stories WHERE id = 9;   -- 300 ms" },
      { scene: 1, say: 'The first time, keep the answer somewhere fast. Give it a time limit.', in: 'Redis, from Node', code: "await redis.set('story:9', JSON.stringify(story), { EX: 60 })" },
      { scene: 2, say: 'Next time, look there first.', in: 'Redis, from Node', code: "const saved = await redis.get('story:9')\nif (saved) return JSON.parse(saved)   // about 1 ms" },
      { scene: 3, say: 'Now you change the story in the database. The cache does not know, and keeps giving the old one.' },
      { scene: 4, say: 'So throw the copy away when the real one changes. The time limit is there for the day you forget.', in: 'After saving a change', code: "await redis.del('story:9')" },
    ],
    keep: 'Saving an answer is easy. Knowing when to throw it away is the hard part.',
    tryIt: { say: 'Open your browser’s developer tools, choose Network, and reload any site. Look for “memory cache” or “disk cache” in the Size column.' },
  },
  'sliding-window': {
    rows: [
      { scene: 0, say: 'Add up the first three.', in: 'JavaScript', code: 'let sum = row[0] + row[1] + row[2]\nlet best = sum' },
      { scene: 1, say: 'Then move along. Add the new one, take away the old one.', in: 'JavaScript', code: 'for (let i = 3; i < row.length; i++) {\n  sum += row[i] - row[i - 3]\n  best = Math.max(best, sum)\n}' },
      { scene: 4, say: 'With three it hardly matters. With a window of 1,000, each move takes 2 steps, not 1,000.', in: 'The same idea at work', code: 'No more than 100 requests in the last 60 seconds' },
    ],
    keep: 'When you hear “in a row” or “in the last minute”, think of a window that slides.',
    tryIt: { say: 'Paste this in your browser’s console. It gives 12.', code: 'let r=[2,1,4,3,5,1], s=r[0]+r[1]+r[2], b=s; for(let i=3;i<r.length;i++){s+=r[i]-r[i-3]; b=Math.max(b,s)} b' },
  },
  scale: {
    rows: [
      { scene: 0, say: 'One server can only do so much. When too many people come, they wait, and then they get an error.', in: 'In the browser', code: '504 Gateway Timeout' },
      { scene: 2, say: 'So you start more copies of the same app.', in: 'Three servers, same code', code: '10.0.0.1:3000\n10.0.0.2:3000\n10.0.0.3:3000' },
      { scene: 3, say: 'A load balancer stands in front and gives each visitor to one of them.', in: 'Nginx settings', code: 'upstream app {\n  server 10.0.0.1:3000;\n  server 10.0.0.2:3000;\n  server 10.0.0.3:3000;\n}' },
      { scene: 4, say: 'When one stops, the others go on. But a login kept in that server’s memory is gone. So keep logins in a shared place.', in: 'A shared place', code: 'app 1  \\\napp 2   ->  Redis\napp 3  /' },
    ],
    keep: 'Copies only work if every copy can answer every visitor. Keep nothing important in one server’s memory.',
    tryIt: { say: 'Send your own local app 1,000 requests, 50 at a time. Never do this to somebody else’s site.', code: 'npx autocannon -a 1000 -c 50 http://localhost:3000' },
  },
  'two-pointers': {
    rows: [
      { scene: 0, say: 'The list must be in order. Put one finger on each end.', in: 'JavaScript', code: 'let left = 0\nlet right = shells.length - 1' },
      { scene: 1, say: 'Too light? The light one cannot fit with anything, not even the heaviest. Move past it.', in: 'JavaScript', code: 'const sum = shells[left] + shells[right]\nif (sum < 10) left++' },
      { scene: 3, say: 'Too heavy? Then the heavy one cannot fit. Move past that one.', in: 'JavaScript', code: 'if (sum > 10) right--' },
      { scene: 4, say: 'Every step drops one item. So 1,000 items take fewer than 1,000 steps, not 500,000.', in: 'JavaScript', code: 'if (sum === 10) return [left, right]' },
    ],
    keep: 'In order, and you need a pair? Start at both ends and walk to the middle.',
    tryIt: { say: 'Write the whole loop yourself, and run it here on the site. Go to the problems for this chapter.' },
  },
  design: {
    rows: [
      { scene: 0, say: 'Start with one server. For most projects, that is enough for a long time.', in: 'Day one', code: 'browser -> app' },
      { scene: 1, say: 'You must remember things. Add a database.', in: 'Then', code: 'browser -> app -> database' },
      { scene: 2, say: 'Everybody asks for the same few things. Add a cache.', in: 'Then', code: 'browser -> app -> cache -> database' },
      { scene: 3, say: 'One server is too busy. Add copies, with a load balancer in front.', in: 'Then', code: 'browser -> load balancer -> app 1, 2, 3 -> cache -> database' },
      { scene: 4, say: 'Each part is there because something hurt. In an interview, build it in this order and say what hurt.' },
    ],
    keep: 'Do not begin with the big picture. Begin small, find what is slow, and fix that one thing.',
    tryIt: { say: 'Draw the parts of an app you use every day. For each part, say what would break without it.' },
  },
  'hash-maps': {
    rows: [
      { scene: 2, say: 'Looking at every hook gets slower with every new cloak. A list works like that.', in: 'JavaScript', code: "const mine = cloaks.find((c) => c.name === 'Bramble')\n// 1,000 cloaks: up to 1,000 looks" },
      { scene: 3, say: 'A hash function turns the name into a number. The number says where to look.', in: 'Our toy version. Real ones mix the letters much better', code: "const hook = (name) => name.length\nhook('Bramble')   // 7" },
      { scene: 4, say: 'In real code you never write that part. Map does it for you.', in: 'JavaScript', code: "const cloaks = new Map()\ncloaks.set('Nilo', 'the blue cloak')\ncloaks.get('Nilo')   // straight to it" },
      { scene: 5, say: 'Two names on one hook is a collision. The map handles it, and it adds hooks when it gets crowded.' },
    ],
    keep: 'Need to find things by name, again and again? Put them in a map once. Then every look takes about one step.',
    tryIt: { say: 'Paste this in your browser’s console. It counts the letters in a word.', code: "let m=new Map(); for(const c of 'moonwell') m.set(c,(m.get(c)??0)+1); m" },
  },
  trees: {
    rows: [
      { scene: 0, say: 'A tree is one thing that holds more things like itself. You see them every day.', in: 'Trees you know', code: 'folders inside folders\nHTML tags inside HTML tags\nreplies to replies' },
      { scene: 1, say: 'In a search tree, each step asks one question and goes left or right.', in: 'JavaScript', code: 'while (node && node.value !== wanted) {\n  node = wanted < node.value ? node.left : node.right\n}' },
      { scene: 3, say: 'Seven books, three looks. A million books, about 20. But only while the tree is balanced.', in: 'How many looks', code: 'balanced:                O(log n)\nall on one long branch:  O(n)' },
      { scene: 4, say: 'To visit everything, a function calls itself on each side. That is recursion.', in: 'JavaScript', code: 'function visit(node) {\n  if (!node) return\n  visit(node.left)\n  console.log(node.value)\n  visit(node.right)\n}' },
    ],
    keep: 'Do the work for one node, and let the function call itself for the rest. Always say when to stop.',
    tryIt: { say: 'Paste this in the console on any website. It counts how deep the page’s HTML tree goes.', code: '(function d(n){return 1+Math.max(0,...[...n.children].map(d))})(document.body)' },
  },
  'stacks-queues': {
    rows: [
      { scene: 0, say: 'A queue is fair: first in, first out. Join at the back, leave from the front.', in: 'JavaScript', code: "const line = []\nline.push('Pico')\nline.push('Bramble')\nline.shift()   // 'Pico'" },
      { scene: 1, say: 'Slow work goes in a queue, so nobody has to wait for it. Emails, for example.', in: 'On the server', code: 'jobs.add(email)\nres.status(202).json({ ok: true })' },
      { scene: 2, say: 'A stack is the other way round: last in, first out.', in: 'JavaScript', code: 'const pile = []\npile.push(1)\npile.push(2)\npile.push(3)\npile.pop()   // 3' },
      { scene: 3, say: 'Undo is a stack. So is the call stack: the function that started last must finish first.', in: 'An error message is a stack too', code: 'Error: too much magic\n    at float (spells.js:3)\n    at glow (spells.js:2)\n    at grow (spells.js:1)' },
    ],
    keep: 'Fair waiting? A queue. Going back the way you came? A stack.',
    tryIt: { say: 'Paste this in the console. It answers “three, two, one”.', code: "let s=['one','two','three'], out=[]; while(s.length) out.push(s.pop()); out" },
  },
  apis: {
    rows: [
      { scene: 0, say: 'Your app never touches another program’s database. It asks, through one small opening.' },
      { scene: 1, say: 'The menu is a list of addresses, and what each one does.', in: 'A REST API', code: 'GET    /v1/stories      read many\nGET    /v1/stories/2    read one\nPOST   /v1/stories      add one\nDELETE /v1/stories/2    remove one' },
      { scene: 2, say: 'Ask for something that is not there, and you get a clear “no”.', in: 'What comes back', code: 'HTTP/1.1 404 Not Found\n\n{ "error": "There is no such story" }' },
      { scene: 3, say: 'Ask the right way, and you get what you wanted.', in: 'In your JavaScript', code: "const res = await fetch('/v1/stories', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ title: 'The lost star' }),\n})\nres.status   // 201: made" },
      { scene: 4, say: 'You can change everything behind the API. Break the menu, and you break everybody’s app.', in: 'Safe, and not safe', code: 'add a new field       safe\nrename a field        breaks people. Make a /v2' },
    ],
    keep: 'An API is a promise. Change the kitchen as often as you like, but keep the menu.',
    tryIt: { say: 'Ask a real one. GitHub answers this without a login.', code: 'curl https://api.github.com/repos/nodejs/node' },
  },
  logins: {
    rows: [
      { scene: 0, say: 'Not logged in? The server says 401. That means: I do not know who you are.', in: 'What comes back', code: 'HTTP/1.1 401 Unauthorized' },
      { scene: 1, say: 'Never save a password. Save a slow hash of it. Then a thief who gets the list has only dust.', in: 'On the server', code: "import bcrypt from 'bcrypt'\n\nconst dust = await bcrypt.hash(password, 12)\nawait bcrypt.compare(password, dust)   // true" },
      { scene: 2, say: 'After login, the browser gets a cookie and shows it with every request.', in: 'What comes back', code: 'Set-Cookie: session=k3Jx…; HttpOnly; Secure; SameSite=Lax' },
      { scene: 3, say: 'Knowing who you are is not enough. 403 means: I know you, and the answer is no.', in: 'On the server', code: "if (user.role !== 'teacher') return res.sendStatus(403)" },
      { scene: 4, say: 'Whoever has the cookie is you. So it must end soon, and you must be able to cancel it.', in: 'On the server', code: 'req.session.destroy()' },
    ],
    keep: '401: who are you? 403: I know you, but no. Check both on the server, every single time.',
    tryIt: { say: 'Log in to any site. Open the developer tools, then Application or Storage, then Cookies. Look for the ones marked HttpOnly. Never show their values to anybody.' },
  },
  git: {
    rows: [
      { scene: 0, say: 'A change broke the app. It happens to everybody, so stay calm and look at the list.', in: 'In your project', code: '$ git log --oneline\n9c2f4e1 Change one word in the spell\n51ab7d0 Make the stars brighter\nd07e3b8 Light the first star' },
      { scene: 1, say: 'Each line is a commit. You can look at any of them.', in: 'See what changed', code: 'git show 9c2f4e1' },
      { scene: 2, say: 'Revert makes a new commit that does the opposite. Nothing is lost, so it is safe for a team.', in: 'Undo it', code: 'git revert 9c2f4e1' },
      { scene: 3, say: 'Try new things on a branch. Main keeps working while you play.', in: 'Make a branch', code: 'git switch -c singing-star\ngit commit -am "Let one star sing"' },
      { scene: 4, say: 'Send it and open a pull request. Somebody reads it, the tests run, and then it is merged.', in: 'Send it', code: 'git push -u origin singing-star' },
    ],
    keep: 'Commit small and often. Try things on a branch. If it is already shared, revert it and do not rewrite it.',
    tryIt: { say: 'In any project with Git, draw its whole history.', code: 'git log --oneline --graph --all' },
  },
}
