/** What really happens on each page of the tale, for developers. `scene` is the page it belongs to, counted from 0. Keep this file free of imports. */
export type Row = { scene: number; say: string; /** what the code is, shown above it */ in?: string; code?: string; /** the same in Python */ py?: { in?: string; code: string } }
export type Real = {
  rows: Row[]
  /** the one thing to remember */ keep: string
  /** something to run or look at right now */ tryIt: { say: string; code?: string; py?: { say: string; code: string } }
}

export const real: Record<string, Real> = {
  request: {
    rows: [
      { scene: 0, say: 'You type an address and press Enter. Or your code asks for something.', in: 'In your JavaScript', code: "const res = await fetch('/spells/9')" },
      { scene: 1, say: 'Your browser writes a small note. A request really is just a few lines of text.', in: 'What is sent', code: 'GET /spells/9 HTTP/1.1\nHost: moonwell.example\nAccept: text/html' },
      { scene: 3, say: 'The server reads the note and picks the piece of code that answers it.', in: 'On the server, with Express', code: "app.get('/spells/:id', (req, res) => {\n  const spell = findSpell(req.params.id)\n  res.send(spell)\n})", py: { in: "On the server, with FastAPI", code: "@app.get('/spells/{spell_id}', response_class=HTMLResponse)\ndef get_spell(spell_id: int):\n    return find_spell(spell_id)" } },
      { scene: 5, say: 'The answer comes back. It starts with a number: 200 means it worked, 404 means not found.', in: 'What comes back', code: 'HTTP/1.1 200 OK\nContent-Type: text/html\n\n<h1>Starlight</h1>' },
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
      { scene: 5, say: 'Your code never sees any of this. It just gets the data, in order.', in: 'In Node', code: "socket.on('data', (chunk) => save(chunk))", py: { in: "In Python", code: "while chunk := connection.recv(4096):\n    save(chunk)" } },
    ],
    keep: 'The network loses things. TCP counts and sends again, so your app does not have to. The price is waiting.',
    tryIt: { say: 'Send five small packets. Look at the time each one takes, and at “packet loss”.', code: 'ping -c 5 example.com' },
  },
  'names-and-locks': {
    rows: [
      { scene: 1, say: 'You know the name. Computers need the number, so yours asks DNS.', in: 'Asking DNS', code: '$ dig +short moonwell.example\n203.0.113.7' },
      { scene: 2, say: 'With plain HTTP, anybody on the way can read what you send. On shared wifi, for example.', in: 'What a stranger sees with HTTP', code: 'POST /login\n\nemail=mira@town.example&password=cat123' },
      { scene: 3, say: 'With HTTPS they see noise. They may still learn which site you visit, but not what you say.', in: 'What a stranger sees with HTTPS', code: '17 03 03 00 45 a8 1f 9c 52 e0 7b 3d …' },
      { scene: 4, say: 'Only your browser and the real server can open it. A certificate proves that the server is the real one.', in: 'What the certificate says', code: 'subject: moonwell.example\nissuer:  Let’s Encrypt\nexpires: in 90 days' },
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
      { scene: 2, say: 'Put the lock on the server.', in: 'On your laptop', code: '$ ssh-copy-id mira@203.0.113.7' },
      { scene: 3, say: 'Somebody without the key gets this. You will see it too, when you use the wrong key.', in: 'The answer', code: 'mira@203.0.113.7: Permission denied (publickey).' },
      { scene: 4, say: 'With the key, you are in. Everything you type now runs on the server.', in: 'Logged in', code: '$ ssh mira@203.0.113.7\nmira@server:~$' },
    ],
    keep: 'The lock goes on servers. The key never leaves your computer.',
    tryIt: { say: 'Look if you already have a pair.', code: 'ls ~/.ssh' },
  },
  'go-live': {
    rows: [
      { scene: 0, say: 'The firewall decides which doors are open. Let SSH in first, or you lock yourself out.', in: 'On an Ubuntu server', code: "sudo ufw allow OpenSSH\nsudo ufw allow 'Nginx Full'\nsudo ufw enable" },
      { scene: 1, say: 'Nginx meets every visitor and passes them to your app.', in: 'Nginx settings', code: 'location / {\n  proxy_pass http://localhost:3000;\n}' },
      { scene: 2, say: 'Your app crashed, but Nginx is still there. So the visitor gets this.', in: 'In the browser', code: '502 Bad Gateway' },
      { scene: 3, say: 'Systemd sees that the app stopped, and starts it again.', in: 'The service file', code: '[Service]\nExecStart=/usr/bin/node /srv/app/server.js\nRestart=always', py: { code: "[Service]\nExecStart=/srv/app/.venv/bin/uvicorn main:app --port 3000\nRestart=always" } },
      { scene: 4, say: 'Now anybody can visit.', in: 'From any computer', code: '$ curl -I https://moonwell.example\nHTTP/2 200' },
    ],
    keep: 'Firewall, web server, app. When something breaks, check them in that order.',
    tryIt: { say: 'See which web server a site says it uses. Some sites hide it.', code: 'curl -I https://example.com' },
  },
  data: {
    rows: [
      { scene: 0, say: 'Your app writes things into tables, so they are still there after a restart.', in: 'SQL', code: "INSERT INTO spells (title, about)\nVALUES ('Starlight', 'light');" },
      { scene: 1, say: 'To find one row, the database may have to read all of them. Ask it with EXPLAIN.', in: 'PostgreSQL', code: "EXPLAIN SELECT * FROM spells WHERE about = 'light';\n\nSeq Scan on spells     (it reads every row)" },
      { scene: 2, say: 'An index takes it straight to the right rows. But every index makes writing a little slower.', in: 'SQL', code: 'CREATE INDEX ON spells (about);' },
      { scene: 4, say: 'Two changes that belong together go in a transaction. If one fails, both are undone.', in: 'SQL', code: "BEGIN;\nUPDATE coins  SET owner = 'alder' WHERE id = 1;\nUPDATE spells SET owner = 'tobin' WHERE id = 9;\nCOMMIT;" },
    ],
    keep: 'Slow to find? Think of an index. Must not half-happen? Use a transaction.',
    tryIt: { say: 'Put EXPLAIN in front of your slowest query. On a big table, look for “Seq Scan”.', code: 'EXPLAIN SELECT ...' },
  },
  'binary-search': {
    rows: [
      { scene: 0, say: 'The list must be in order. Start with all of it, and look in the middle.', in: 'JavaScript', code: 'let low = 0\nlet high = pages.length - 1\nconst middle = Math.floor((low + high) / 2)', py: { in: "Python", code: "low = 0\nhigh = len(pages) - 1\nmiddle = (low + high) // 2" } },
      { scene: 1, say: 'Too small? Then forget the middle and everything before it.', in: 'JavaScript', code: 'if (pages[middle] < wanted) low = middle + 1', py: { in: "Python", code: "if pages[middle] < wanted:\n    low = middle + 1" } },
      { scene: 2, say: 'Too big? Then forget the middle and everything after it.', in: 'JavaScript', code: 'if (pages[middle] > wanted) high = middle - 1', py: { in: "Python", code: "if pages[middle] > wanted:\n    high = middle - 1" } },
      { scene: 3, say: 'Do it again until you find it. A million items take about 20 looks. People call that O(log n).', in: 'How many looks', code: '1,000 items           10\n1,000,000 items       20\n1,000,000,000 items   30' },
    ],
    keep: 'Every look throws half away. It works for any question where the answer flips once from no to yes.',
    tryIt: { say: 'Git can do this for you, to find the commit that broke your app. Here is how it works.', code: 'git help bisect' },
  },
  cache: {
    rows: [
      { scene: 0, say: 'The same slow question, thousands of times a day.', in: 'Every single visit', code: "SELECT * FROM spells WHERE id = 9;   -- 300 ms" },
      { scene: 1, say: 'The first time, keep the answer somewhere fast. Give it a time limit.', in: 'Redis, from Node', code: "await redis.set('spell:9', JSON.stringify(spell), { EX: 60 })", py: { in: "Redis, from Python", code: "redis.set('spell:9', json.dumps(spell), ex=60)" } },
      { scene: 2, say: 'Next time, look there first.', in: 'Redis, from Node', code: "const saved = await redis.get('spell:9')\nif (saved) return JSON.parse(saved)   // about 1 ms", py: { in: "Redis, from Python", code: "saved = redis.get('spell:9')\nif saved:\n    return json.loads(saved)  # about 1 ms" } },
      { scene: 3, say: 'Now you change the spell in the database. The cache does not know, and keeps giving the old one.' },
      { scene: 4, say: 'So throw the copy away when the real one changes. The time limit is there for the day you forget.', in: 'After saving a change', code: "await redis.del('spell:9')", py: { code: "redis.delete('spell:9')" } },
    ],
    keep: 'Saving an answer is easy. Knowing when to throw it away is the hard part.',
    tryIt: { say: 'Open your browser’s developer tools, choose Network, and reload any site. Look for “memory cache” or “disk cache” in the Size column.' },
  },
  'sliding-window': {
    rows: [
      { scene: 0, say: 'Add up the first three.', in: 'JavaScript', code: 'let sum = row[0] + row[1] + row[2]\nlet best = sum', py: { in: "Python", code: "total = row[0] + row[1] + row[2]\nbest = total" } },
      { scene: 1, say: 'Then move along. Add the new one, take away the old one.', in: 'JavaScript', code: 'for (let i = 3; i < row.length; i++) {\n  sum += row[i] - row[i - 3]\n  best = Math.max(best, sum)\n}', py: { in: "Python", code: "for i in range(3, len(row)):\n    total += row[i] - row[i - 3]\n    best = max(best, total)" } },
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
      { scene: 0, say: 'The list must be in order. Put one finger on each end.', in: 'JavaScript', code: 'let left = 0\nlet right = gems.length - 1', py: { in: "Python", code: "left = 0\nright = len(gems) - 1" } },
      { scene: 1, say: 'Too light? The light one cannot fit with anything, not even the heaviest. Move past it.', in: 'JavaScript', code: 'const sum = gems[left] + gems[right]\nif (sum < 10) left++', py: { in: "Python", code: "total = gems[left] + gems[right]\nif total < 10:\n    left += 1" } },
      { scene: 3, say: 'Too heavy? Then the heavy one cannot fit. Move past that one.', in: 'JavaScript', code: 'if (sum > 10) right--', py: { in: "Python", code: "if total > 10:\n    right -= 1" } },
      { scene: 4, say: 'Every step drops one item. So 1,000 items take fewer than 1,000 steps, not 500,000.', in: 'JavaScript', code: 'if (sum === 10) return [left, right]', py: { in: "Python", code: "if total == 10:\n    return [left, right]" } },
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
      { scene: 2, say: 'Looking at every hook gets slower with every new cloak. A list works like that.', in: 'JavaScript', code: "const mine = cloaks.find((c) => c.name === 'Tobin')\n// 1,000 cloaks: up to 1,000 looks", py: { in: "Python", code: "mine = next(c for c in cloaks if c['name'] == 'Tobin')\n# 1,000 cloaks: up to 1,000 looks" } },
      { scene: 3, say: 'A hash function turns the name into a number. The number says where to look.', in: 'Our toy version. Real ones mix the letters much better', code: "const hook = (name) => name.length\nhook('Tobin')   // 5", py: { code: "def hook(name):\n    return len(name)\n\nhook('Tobin')  # 5" } },
      { scene: 4, say: 'In real code you never write that part. Map does it for you.', in: 'JavaScript', code: "const cloaks = new Map()\ncloaks.set('Mira', 'the blue cloak')\ncloaks.get('Mira')   // straight to it", py: { in: "Python", code: "cloaks = {}\ncloaks['Mira'] = 'the blue cloak'\ncloaks['Mira']  # straight to it" } },
      { scene: 5, say: 'Two names on one hook is a collision. The map handles it, and it adds hooks when it gets crowded.' },
    ],
    keep: 'Need to find things by name, again and again? Put them in a map once. Then every look takes about one step.',
    tryIt: { say: 'Paste this in your browser’s console. It counts the letters in a word.', code: "let m=new Map(); for(const c of 'moonwell') m.set(c,(m.get(c)??0)+1); m", py: { say: 'Count the letters in a word.', code: "python3 -c \"from collections import Counter; print(Counter('moonwell'))\"" } },
  },
  trees: {
    rows: [
      { scene: 0, say: 'A tree is one thing that holds more things like itself. You see them every day.', in: 'Trees you know', code: 'folders inside folders\nHTML tags inside HTML tags\nreplies to replies' },
      { scene: 1, say: 'In a search tree, each step asks one question and goes left or right.', in: 'JavaScript', code: 'while (node && node.value !== wanted) {\n  node = wanted < node.value ? node.left : node.right\n}', py: { in: "Python", code: "while node and node.value != wanted:\n    if wanted < node.value:\n        node = node.left\n    else:\n        node = node.right" } },
      { scene: 3, say: 'Seven books, three looks. A million books, about 20. But only while the tree is balanced.', in: 'How many looks', code: 'balanced:                O(log n)\nall on one long branch:  O(n)' },
      { scene: 4, say: 'To visit everything, a function calls itself on each side. That is recursion.', in: 'JavaScript', code: 'function visit(node) {\n  if (!node) return\n  visit(node.left)\n  console.log(node.value)\n  visit(node.right)\n}', py: { in: "Python", code: "def visit(node):\n    if node is None:\n        return\n    visit(node.left)\n    print(node.value)\n    visit(node.right)" } },
    ],
    keep: 'Do the work for one node, and let the function call itself for the rest. Always say when to stop.',
    tryIt: { say: 'Paste this in the console on any website. It counts how deep the page’s HTML tree goes.', code: '(function d(n){return 1+Math.max(0,...[...n.children].map(d))})(document.body)' },
  },
  'stacks-queues': {
    rows: [
      { scene: 0, say: 'A queue is fair: first in, first out. Join at the back, leave from the front.', in: 'JavaScript', code: "const line = []\nline.push('Juno')\nline.push('Tobin')\nline.shift()   // 'Juno'", py: { in: "Python", code: "from collections import deque\n\nline = deque()\nline.append('Juno')\nline.append('Tobin')\nline.popleft()  # 'Juno'" } },
      { scene: 1, say: 'Slow work goes in a queue, so nobody has to wait for it. Emails, for example.', in: 'On the server', code: 'jobs.add(email)\nres.status(202).json({ ok: true })', py: { in: "On the server, with FastAPI", code: "@app.post('/welcome', status_code=202)\ndef welcome(new: Welcome):\n    jobs.add(new.email)\n    return {'ok': True}" } },
      { scene: 2, say: 'A stack is the other way round: last in, first out.', in: 'JavaScript', code: 'const pile = []\npile.push(1)\npile.push(2)\npile.push(3)\npile.pop()   // 3', py: { in: "Python", code: "pile = []\npile.append(1)\npile.append(2)\npile.append(3)\npile.pop()  # 3" } },
      { scene: 3, say: 'Undo is a stack. So is the call stack: the function that started last must finish first.', in: 'An error message is a stack too', code: 'Error: too much magic\n    at float (spells.js:3)\n    at glow (spells.js:2)\n    at grow (spells.js:1)', py: { code: "Traceback (most recent call last):\n  File \"spells.py\", line 1, in grow\n  File \"spells.py\", line 2, in glow\n  File \"spells.py\", line 3, in float_up\nSpellError: too much magic" } },
    ],
    keep: 'Fair waiting? A queue. Going back the way you came? A stack.',
    tryIt: { say: 'Paste this in the console. It answers “three, two, one”.', code: "let s=['one','two','three'], out=[]; while(s.length) out.push(s.pop()); out", py: { say: 'Take from the top until nothing is left. It answers “three, two, one”.', code: "python3 -c \"s=['one','two','three']; print([s.pop() for _ in range(3)])\"" } },
  },
  apis: {
    rows: [
      { scene: 0, say: 'Your app never touches another program’s database. It asks, through one small opening.' },
      { scene: 1, say: 'The menu is a list of addresses, and what each one does.', in: 'A REST API', code: 'GET    /v1/stories      read many\nGET    /v1/stories/2    read one\nPOST   /v1/stories      add one\nDELETE /v1/stories/2    remove one' },
      { scene: 2, say: 'Ask for something that is not there, and you get a clear “no”.', in: 'What comes back', code: 'HTTP/1.1 404 Not Found\n\n{ "error": "There is no such story" }' },
      { scene: 3, say: 'Ask the right way, and you get what you wanted.', in: 'In your JavaScript', code: "const res = await fetch('/v1/stories', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ title: 'Starlight' }),\n})\nres.status   // 201: made" },
      { scene: 4, say: 'You can change everything behind the API. Break the menu, and you break everybody’s app.', in: 'Safe, and not safe', code: 'add a new field       safe\nrename a field        breaks people. Make a /v2' },
    ],
    keep: 'An API is a promise. Change the kitchen as often as you like, but keep the menu.',
    tryIt: { say: 'Ask a real one. GitHub answers this without a login.', code: 'curl https://api.github.com/repos/python/cpython' },
  },
  logins: {
    rows: [
      { scene: 0, say: 'Not logged in? The server says 401. That means: I do not know who you are.', in: 'What comes back', code: 'HTTP/1.1 401 Unauthorized' },
      { scene: 1, say: 'Never save a password. Save a slow hash of it. Then a thief who gets the list has only dust.', in: 'On the server', code: "import bcrypt from 'bcrypt'\n\nconst dust = await bcrypt.hash(password, 12)\nawait bcrypt.compare(password, dust)   // true", py: { code: "from argon2 import PasswordHasher\n\ndust = PasswordHasher().hash(password)\nPasswordHasher().verify(dust, password)  # True" } },
      { scene: 2, say: 'After login, the browser gets a cookie and shows it with every request.', in: 'What comes back', code: 'Set-Cookie: session=k3Jx…; HttpOnly; Secure; SameSite=Lax' },
      { scene: 3, say: 'Knowing who you are is not enough. 403 means: I know you, and the answer is no.', in: 'On the server', code: "if (user.role !== 'teacher') return res.sendStatus(403)", py: { code: "if user['role'] != 'teacher':\n    raise HTTPException(403)" } },
      { scene: 4, say: 'Whoever has the cookie is you. So it must end soon, and you must be able to cancel it.', in: 'On the server', code: 'req.session.destroy()', py: { code: "sessions.pop(badge, None)" } },
    ],
    keep: '401: who are you? 403: I know you, but no. Check both on the server, every single time.',
    tryIt: { say: 'Log in to any site. Open the developer tools, then Application or Storage, then Cookies. Look for the ones marked HttpOnly. Never show their values to anybody.' },
  },
  jwt: {
    rows: [
      { scene: 0, say: 'With a session, every server has to ask the same database, for every request: who is this?', in: 'On the server', code: "const me = await db.sessions.find(cookie)   // every time", py: { code: 'me = db.find_session(cookie)   # every time' } },
      { scene: 1, say: 'A JWT carries the facts itself. The server signs them with a secret, and says when they end.', in: 'On the server', code: "new SignJWT({ role: 'pupil' })\n  .setProtectedHeader({ alg: 'HS256' })\n  .setSubject('mira').setExpirationTime('15m').sign(secret)", py: { code: "facts = {'sub': 'mira', 'role': 'pupil', 'exp': in_15_minutes}\njwt.encode(facts, SECRET, algorithm='HS256')" } },
      { scene: 2, say: 'The browser sends it with each request. Any server that knows the secret can check it alone.', in: 'The request', code: 'GET /tower HTTP/1.1\nAuthorization: Bearer eyJhbGci….eyJzdWIi….Wq3x…' },
      { scene: 3, say: 'Anybody can read the middle part. But whoever changes it cannot make a new signature. Say which algorithm you accept.', in: 'On the server', code: "await jwtVerify(token, secret, { algorithms: ['HS256'] })", py: { code: "jwt.decode(token, SECRET, algorithms=['HS256'])" } },
      { scene: 4, say: 'Nobody asks a database, so nobody can say “this one is stolen”. Keep it in memory, not in `localStorage`.', in: 'In the browser', code: 'let access = null   // gone after a reload, and that is fine' },
      { scene: 5, say: 'So it lives for minutes. A refresh token gets the next one. It works once, and you can cancel it.', in: 'What comes back', code: 'Set-Cookie: ticket=k3Jx…; HttpOnly; Secure; SameSite=Strict;\n  Path=/session' },
    ],
    keep: 'Signed, not secret. Short life for the token that everybody checks, and a list you can cancel for the one that renews it.',
    tryIt: { say: 'Read the middle part of a token, in the console of your browser. There is no password on it.', code: "atob('eyJzdWIiOiJtaXJhIiwicm9sZSI6InB1cGlsIn0')" },
  },
  oauth: {
    rows: [
      { scene: 1, say: 'If you typed your Google password into every app, each of them could read all your mail. So you never do that.' },
      { scene: 2, say: 'Your app sends the browser to Google. `state` is random, and you remember it for this one browser.', in: 'The address', code: 'https://accounts.google.com/o/oauth2/v2/auth\n  ?client_id=…&redirect_uri=…&response_type=code\n  &scope=openid+email&state=7431…&code_challenge=…' },
      { scene: 3, say: 'The person logs in at Google and says yes. The scopes are the list of what you ask for. Keep it short.', in: 'What you ask for', code: 'scope=openid email profile' },
      { scene: 4, say: 'Google sends the browser back with a code. First check that `state` is the one you gave to this browser.', in: 'On your server', code: "if (state !== saved.state) throw new Error('Not our login')", py: { code: "if state != saved['state']:\n    raise ValueError('Not our login')" } },
      { scene: 5, say: 'Now your server swaps the code for an ID token, directly with Google. It is a JWT, so check it like one.', in: 'From server to server', code: 'POST /token\ngrant_type=authorization_code&code=…&code_verifier=…\n&client_secret=…' },
    ],
    keep: 'The password stays with Google. You get a code, swap it on your server, check the note, and start your own session.',
    tryIt: { say: 'Google writes down all its login addresses in one public place. Open it, and look for the three that you know now.', code: 'curl https://accounts.google.com/.well-known/openid-configuration' },
  },
  'web-attacks': {
    rows: [
      { scene: 0, say: 'If you put a stranger’s text into the page as HTML, the browser runs it. That is XSS.', in: 'Never do this', code: "list.innerHTML += '<li>' + note.text + '</li>'" },
      { scene: 1, say: 'Put it in as text. React does this for you, and so do most template tools.', in: 'In the browser', code: "const li = document.createElement('li')\nli.textContent = note.text" },
      { scene: 2, say: 'A form on another site can send to yours, and the browser adds your cookie. That is CSRF.', in: 'On evil.example', code: '<form method="post" action="https://moonwell.example/gate">\n  <button>Free cake!</button>\n</form>' },
      { scene: 3, say: 'Let the cookie stay home when another site sends a form. And check where the request came from.', in: 'What helps', code: 'Set-Cookie: badge=…; HttpOnly; Secure; SameSite=Lax', },
      { scene: 4, say: 'Never glue text into a query. Send the query and the value apart, and the database keeps them apart.', in: 'On the server', code: "db.query(`… WHERE title = '${title}'`)        // never\ndb.query('… WHERE title = $1', [title])       // always", py: { code: "db.execute(f\"… WHERE title = '{title}'\")     # never\ndb.execute('… WHERE title = %s', [title])    # always" } },
      { scene: 5, say: 'Count the wrong passwords for each account and each address. After a few, answer 429 for a while.', in: 'What comes back', code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 3600' },
    ],
    keep: 'What a stranger wrote is text. Never HTML, never SQL, never an order.',
    tryIt: { say: 'In your own app, and only there, write this as your name. If a box pops up, you have found a hole.', code: '<img src=x onerror=alert(1)>' },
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
  'sql-nosql': {
    rows: [
      { scene: 1, say: 'In SQL you first say which columns there are, and what may go in them.', in: 'SQL', code: 'CREATE TABLE pupils (\n  id    bigint PRIMARY KEY,\n  name  text NOT NULL,\n  owes  int  NOT NULL DEFAULT 0\n);' },
      { scene: 2, say: 'Then you can ask nearly anything, also things you did not think of before.', in: 'SQL', code: 'SELECT name FROM pupils WHERE owes > 0;' },
      { scene: 3, say: 'Some things have no fixed shape. Every pupil owns something different.' },
      { scene: 4, say: 'A document keeps it all together. One look by name, and you have everything.', in: 'MongoDB', code: "db.trunks.insertOne({\n  _id: 'Tobin',\n  things: ['kite', { socks: 9 }],\n})\ndb.trunks.findOne({ _id: 'Tobin' })" },
      { scene: 5, say: 'Questions across all documents are slow without an index. PostgreSQL can hold both kinds, so start there if you are not sure.', in: 'PostgreSQL holds documents too', code: "CREATE TABLE trunks (owner text PRIMARY KEY, things jsonb);\nCREATE INDEX ON trunks USING gin (things);\nSELECT owner FROM trunks WHERE things @> '[\"kite\"]';" },
    ],
    keep: 'Not sure? Pick SQL. Pick something else when you can name the reason.',
    tryIt: { say: 'Python comes with a small SQL database. This asks it a question, and prints a 2.', code: "python3 -c \"import sqlite3; print(sqlite3.connect(':memory:').execute('SELECT 1+1').fetchone()[0])\"" },
  },
  'message-queues': {
    rows: [
      { scene: 0, say: 'This makes the person wait until the email is sent. If the email service is down, the order fails too.', in: 'Slow, and easy to break', code: "app.post('/orders', async (req, res) => {\n  const order = await saveOrder(req.body)\n  await sendEmail(order)   // 3 seconds. Or never.\n  res.status(201).json(order)\n})", py: { code: "@app.post('/orders', status_code=201)\ndef make_order(new: NewOrder):\n    order = save_order(new)\n    send_email(order)  # 3 seconds. Or never.\n    return order" } },
      { scene: 1, say: 'Write down the job, and answer at once.', in: 'With a queue', code: "  await queue.add('email', { orderId: order.id })\n  res.status(201).json(order)", py: { code: "    queue.add('email', {'order_id': order['id']})\n    return order" } },
      { scene: 2, say: 'Another program, the worker, takes the jobs one by one. Too many jobs? Start a second worker.', in: 'In the worker', code: 'while (true) {\n  const job = await queue.take()\n  await sendEmail(job.orderId)\n  await queue.done(job)\n}', py: { code: "while True:\n    job = queue.take()\n    send_email(job['order_id'])\n    queue.done(job)" } },
      { scene: 3, say: 'The job leaves the queue only at “done”. If the worker crashes before that, somebody else gets the job.' },
      { scene: 4, say: 'So a job can run twice. Give each one a number, and skip the numbers you have done.', in: 'In the worker', code: 'if (await alreadyDone(job.id)) return\nawait sendEmail(job.orderId)\nawait markDone(job.id)', py: { code: "if already_done(job['id']):\n    return\nsend_email(job['order_id'])\nmark_done(job['id'])" } },
    ],
    keep: 'Say yes quickly, and do the slow work later. And expect every job to come twice.',
    tryIt: { say: 'Your browser has a small queue too. Paste this in the console, and see which one comes last.', code: "setTimeout(() => console.log('later'), 0); console.log('now')" },
  },
  'rate-limiting': {
    rows: [
      { scene: 0, say: 'It is not always an attack. Often it is a small mistake in somebody’s loop.', in: 'One bad line', code: 'while (true) await fetch(\'/api/who-is-knocking\')', py: { code: "while True:\n    httpx.get('https://moonwell.example/api/who-is-knocking')" } },
      { scene: 1, say: 'One caller now uses up the server, and everybody else sees a slow site.' },
      { scene: 2, say: 'Count the requests of each caller. For a login page, count the name they try as well.', in: 'On the server, with Express', code: "import { rateLimit } from 'express-rate-limit'\n\napp.use('/api', rateLimit({ windowMs: 60_000, limit: 100 }))", py: { in: "On the server, with FastAPI", code: "everybody = Limit(100, seconds=60)\n\ndef polite(request: Request):\n    everybody.check(request.client.host)" } },
      { scene: 3, say: 'Say no in a clear way, and say when to come back.', in: 'What comes back', code: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 60' },
      { scene: 4, say: 'A token bucket fills up again slowly. It allows a short rush, but not a flood.', in: 'JavaScript', code: 'tokens = Math.min(size, tokens + seconds * perSecond)\nif (tokens < 1) return 429\ntokens -= 1', py: { in: "Python", code: "tokens = min(size, tokens + seconds * per_second)\nif tokens < 1:\n    return 429\ntokens -= 1" } },
    ],
    keep: 'Count per caller, answer 429, and say when to try again.',
    tryIt: { say: 'GitHub tells you how many requests you have left. Look at “remaining”.', code: 'curl https://api.github.com/rate_limit' },
  },
  microservices: {
    rows: [
      { scene: 0, say: 'In one app, a call is a plain function call. It takes no time and does not get lost.', in: 'One app', code: 'const left = stock.count(itemId)', py: { code: "left = stock.count(item_id)" } },
      { scene: 1, say: 'But it is one program. If one part uses all the memory, all of it goes down.' },
      { scene: 2, say: 'Split it up, and each part runs, grows and gets updated by itself.', in: 'Three small apps', code: 'orders    http://orders:3001\nstock     http://stock:3002\nemails    http://emails:3003' },
      { scene: 3, say: 'When one part is down, the others can go on, but only if you planned for it.', in: 'In the orders app', code: "let left = null\ntry { left = await askStock(itemId) }\ncatch { /* show 'we will check' and carry on */ }", py: { code: "left = None\ntry:\n    left = ask_stock(item_id)\nexcept httpx.HTTPError:\n    pass  # show 'we will check' and carry on" } },
      { scene: 4, say: 'The same call now crosses the network. Never wait forever.', in: 'Many apps', code: 'const res = await fetch(`http://stock:3002/items/${itemId}`, {\n  signal: AbortSignal.timeout(500),\n})', py: { code: "res = httpx.get(\n    f'http://stock:3002/items/{item_id}',\n    timeout=0.5,\n)" } },
      { scene: 5, say: 'Start with one app that has tidy folders. Split off a part when a team or a heavy load really needs it.', in: 'One tidy app', code: 'src/orders/   src/stock/   src/emails/' },
    ],
    keep: 'Microservices solve a problem of big teams. If you do not have that problem, do not buy the answer.',
    tryIt: { say: 'Have a project here? Count how often each folder of your app changed. Those that always change together should stay together.', code: 'git log --format= --name-only | cut -d/ -f1,2 | sort | uniq -c | sort -rn | head' },
  },
  solid: {
    rows: [
      { scene: 1, say: 'S: one function that does three things breaks in three ways. Split it.', in: 'JavaScript', code: '// before\nsaveOrderAndSendEmailAndPrintBill(order)\n\n// after\nsave(order)\nemail(order)\nprintBill(order)', py: { in: "Python", code: "# before\nsave_order_and_send_email_and_print_bill(order)\n\n# after\nsave(order)\nemail(order)\nprint_bill(order)" } },
      { scene: 2, say: 'O: to add a new way to pay, add a line. Do not touch the code that works.', in: 'JavaScript', code: "const pay = {\n  card: (sum) => `card: ${sum}`,\n  coins: (sum) => `coins: ${sum}`,\n}\npay.voucher = (sum) => `voucher: ${sum}`", py: { in: "Python", code: "pay = {\n    'card': lambda total: f'card: {total}',\n    'coins': lambda total: f'coins: {total}',\n}\npay['voucher'] = lambda total: f'voucher: {total}'" } },
      { scene: 3, say: 'L: this one calls itself a file, but breaks a promise that every file makes.', in: 'JavaScript', code: "class ReadOnlyFile extends File {\n  write() { throw new Error('Surprise!') }\n}", py: { in: "Python", code: "class ReadOnlyFile(File):\n    def write(self, text):\n        raise OSError('Surprise!')" } },
      { scene: 4, say: 'I: ask only for what you need. Then it is easy to use and easy to test.', in: 'JavaScript', code: '// before: it wants the whole user\nfunction greet(user) { return `Hello ${user.profile.name}` }\n\n// after\nfunction greetName(name) { return `Hello ${name}` }', py: { in: "Python", code: "# before: it wants the whole user\ndef greet(user):\n    return f'Hello {user.profile.name}'\n\n# after\ndef greet_name(name):\n    return f'Hello {name}'" } },
      { scene: 5, say: 'D: do not build the lamp into the wall. Let the caller hand it to you.', in: 'JavaScript', code: "// `send` can be email, a text message, or a fake one in a test\nfunction welcome(name, send) {\n  return send(`Welcome, ${name}!`)\n}", py: { in: "Python", code: "# `send` can be email, a text message, or a fake one in a test\ndef welcome(name, send):\n    return send(f'Welcome, {name}!')" } },
    ],
    keep: 'Small pieces that fit together. Use a rule when it makes the next change easier, and not before.',
    tryIt: { say: 'You use a pattern every day. This is the observer: “tell me when it happens”. Paste it, then click on the page.', code: "document.addEventListener('click', () => console.log('Somebody knocked'))" },
  },
  browser: {
    rows: [
      { scene: 1, say: 'The server sends text. The browser reads it from the top, while it is still arriving.', in: 'HTML', code: '<h1>Night sky</h1>\n<section class="house">\n  <button class="door">Knock</button>\n</section>' },
      { scene: 2, say: 'It builds a tree of elements, the DOM. You can walk through it with JavaScript.', in: 'JavaScript', code: "const door = document.querySelector('.door')\ndoor.parentElement.className   // 'house'" },
      { scene: 3, say: 'CSS gives each element a size and a place. Working that out is called layout.', in: 'CSS', code: '.house { width: 300px; padding: 20px }\n.door  { width: 50% }' },
      { scene: 4, say: 'Then it paints. A normal script at the top stops all this, so use `defer`.', in: 'HTML', code: '<script src="/app.js" defer></script>' },
      { scene: 5, say: 'A colour only needs painting. A width needs layout first. To move things smoothly, use `transform`: it usually needs neither.', in: 'JavaScript', code: "door.style.color = 'pink'              // paint\nhouse.style.width = '500px'            // layout, paint\nhouse.style.transform = 'scale(1.1)'  // usually neither" },
    ],
    keep: 'Read, measure, paint. Change what needs only paint or less, and the page stays smooth.',
    tryIt: { say: 'See layout with your own eyes. Paste this on any site, and every box gets a line around it.', code: "document.querySelectorAll('*').forEach((el) => el.style.outline = '1px solid red')" },
  },
  'event-loop': {
    rows: [
      { scene: 0, say: 'Your code, the clicks and the painting share one thread. While one runs, the others wait.', in: 'JavaScript', code: "button.onclick = () => console.log('I wait for my turn')" },
      { scene: 1, say: 'The browser does the waiting for you. `await` steps aside until the answer is there.', in: 'JavaScript', code: "const res = await fetch('/soup')\nconst soup = await res.json()" },
      { scene: 3, say: 'Promises go before timers, also when the timer says 0.', in: 'JavaScript', code: "setTimeout(() => console.log('second'), 0)\nPromise.resolve().then(() => console.log('first'))" },
      { scene: 4, say: 'A long loop holds the thread. No click and no painting until it ends.', in: 'JavaScript', code: 'for (const sum of aMillionSums) solve(sum)  // frozen' },
      { scene: 5, say: 'Do a little, let the browser have a turn, and go on.', in: 'JavaScript', code: 'await new Promise((done) => setTimeout(done))   // breathe' },
    ],
    keep: 'One thing at a time. Your code first, then all the promises, then one task.',
    tryIt: { say: 'Freeze this page for three seconds. Paste it, then try to select some text.', code: 'const end = Date.now() + 3000; while (Date.now() < end);' },
  },
  components: {
    rows: [
      { scene: 1, say: 'A component is a function that gives back a piece of the page.', in: 'React', code: "function Lantern() {\n  return <button>I am a lantern</button>\n}" },
      { scene: 2, say: 'Props make each one different. The component only reads them.', in: 'React', code: 'function Lantern({ name }) {\n  return <button>{name}</button>\n}\n\n<Lantern name="Tobin" />' },
      { scene: 3, say: 'State is what it remembers. You ask for a change, and React draws that piece again.', in: 'React', code: 'const [on, setOn] = useState(false)\n\n<button onClick={() => setOn(!on)}>{on ? "on" : "off"}</button>' },
      { scene: 4, say: 'If you can work it out, do not save it. Two copies will disagree one day.', in: 'React', code: "// const [count, setCount] = useState(0)   no!\nconst count = lanterns.filter((l) => l.on).length" },
      { scene: 5, say: 'Two components need the same thing? Keep it in their parent, and hand it down.', in: 'React', code: 'function Wall() {\n  const [lit, setLit] = useState([])\n  return <>\n    <List lit={lit} onChange={setLit} />\n    <Sign lit={lit} />\n  </>\n}' },
    ],
    keep: 'Props come from outside, state lives inside. Keep each fact in one place, and work out the rest.',
    tryIt: { say: 'Install React Developer Tools in your browser, and open any React site. You can see the components, with their props and state.' },
  },
  'web-performance': {
    rows: [
      { scene: 0, say: 'Measure before you change anything. Lighthouse opens your page as a slow phone would.', in: 'Your terminal', code: 'npx lighthouse https://example.com --view' },
      { scene: 2, say: 'Send only the code for this page. Fetch the rest when somebody asks for it.', in: 'React', code: "const StarMap = lazy(() => import('./StarMap.jsx'))" },
      { scene: 4, say: 'Tell the browser the size of each picture. It keeps the place free, and nothing jumps.', in: 'HTML', code: '<img src="/castle.webp" width="1200" height="600"\n     alt="A castle at night">' },
      { scene: 5, say: 'Your laptop is faster than most phones. So also measure real visits.', in: 'JavaScript', code: "import { onLCP } from 'web-vitals'\nonLCP(({ value }) => console.log(`${value} ms`))" },
    ],
    keep: 'Measure, fix the biggest thing, measure again. Usually it is too much JavaScript or a heavy picture.',
    tryIt: { say: 'Which files on this page are the heaviest? This lists the top five, in kB. Files from other sites may show 0.', code: "performance.getEntriesByType('resource').sort((a, b) => b.encodedBodySize - a.encodedBodySize).slice(0, 5).map((e) => [Math.round(e.encodedBodySize / 1000), e.name])" },
  },
  accessibility: {
    rows: [
      { scene: 2, say: 'Say what the picture tells people. If it is only decoration, leave the text empty.', in: 'HTML', code: '<img src="/house.webp" alt="A red house under the moon">\n<img src="/swirl.svg" alt="">' },
      { scene: 3, say: 'A `div` with a click is only paint. A `button` works with keys, and says that it is a button.', in: 'HTML', code: '<div onclick="start()">Start</div>        <!-- no -->\n<button onclick="start()">Start</button>  <!-- yes -->' },
      { scene: 4, say: 'People who use the keyboard must see where they are. Never take that line away.', in: 'CSS', code: ':focus-visible {\n  outline: 3px solid purple;\n  outline-offset: 3px;\n}' },
      { scene: 5, say: 'Every field needs a name that stays. A placeholder is gone when you type.', in: 'HTML', code: '<label for="email">Email</label>\n<input id="email" type="email" autocomplete="email">' },
    ],
    keep: 'Use the right HTML element first. Then put your mouse away, and try your own page.',
    tryIt: { say: 'Find the pictures on any site that say nothing to a blind visitor. Paste this.', code: "document.querySelectorAll('img:not([alt])').length" },
  },
  testing: {
    rows: [
      { scene: 1, say: 'Write down what must be true, in words that a person understands.', in: 'Vitest', code: "test('a voucher makes it cheaper', () => {\n  expect(total([{ price: 3000, count: 1 }], 500)).toBe(2500)\n})" },
      { scene: 2, say: 'Unit tests try one small piece. Hundreds of them can run in a second or two.', in: 'Your terminal', code: 'npx vitest' },
      { scene: 3, say: 'An end-to-end test clicks through your real app, like a visitor.', in: 'Playwright', code: "await page.getByRole('button', { name: 'Buy' }).click()\nawait expect(page.getByText('Thank you!')).toBeVisible()" },
      { scene: 5, say: 'You found a bug? First write a test that fails. Then mend the code until it passes.', in: 'Vitest', code: "test('a big voucher never makes the price negative', () => {\n  expect(total([{ price: 250, count: 2 }], 9000)).toBe(0)\n})" },
    ],
    keep: 'Test what people see and do, not how the code looks inside. Then you can change the inside freely.',
    tryIt: { say: 'You can write a test with no tools at all. Change the 4 and paste it again.', code: "console.assert(2 + 2 === 4, 'My maths is broken')" },
  },
  'sql-joins': {
    rows: [
      { scene: 1, say: 'Each fact lives in one place. A loan does not hold the name of the pupil, only a number that points to it.', in: 'SQL', code: 'CREATE TABLE loans (\n  id       int PRIMARY KEY,\n  pupil_id int NOT NULL REFERENCES pupils (id),\n  title    text NOT NULL\n);' },
      { scene: 2, say: 'A join puts the rows side by side. After `ON`, you say which numbers must be the same.', in: 'SQL', code: 'SELECT p.name, l.title\nFROM loans l\nJOIN pupils p ON p.id = l.pupil_id;' },
      { scene: 3, say: 'Who has no loan at all? Keep everybody, and look for the empty places.', in: 'SQL', code: 'SELECT p.name\nFROM pupils p\nLEFT JOIN loans l ON l.pupil_id = p.id\nWHERE l.id IS NULL;' },
      { scene: 4, say: 'This is the choice you make every time: only the pairs, or everybody.', in: 'Which one?', code: 'JOIN        only the pairs\nLEFT JOIN   every row of the first table\nFULL JOIN   every row of both tables' },
    ],
    keep: 'First ask what one row of the answer stands for. Then choose the join.',
    tryIt: { say: 'You do not need any tables to try a join. This one shows Tobin with an empty bed.', code: "SELECT *\nFROM (VALUES (1, 'Mira'), (2, 'Tobin')) p (id, name)\nLEFT JOIN (VALUES (1, 'bed 1')) b (id, bed) USING (id);" },
  },
  'sql-grouping': {
    rows: [
      { scene: 1, say: 'Same tower, same pile. You get one row back for each pile.', in: 'SQL', code: 'SELECT tower, count(*) AS bowls\nFROM soup\nGROUP BY tower;' },
      { scene: 2, say: 'There is more than counting. You can add up, or look for the smallest and the biggest.', in: 'SQL', code: 'SELECT tower, count(*), max(eaten_on), min(eaten_on)\nFROM soup\nGROUP BY tower;' },
      { scene: 3, say: '`WHERE` chooses rows before the piles are made. `HAVING` chooses piles.', in: 'SQL', code: "SELECT eaten_on, count(*)\nFROM soup\nWHERE tower = 'East'\nGROUP BY eaten_on\nHAVING count(*) > 12;" },
      { scene: 4, say: 'Do you need a whole row from each pile, such as the last one? Then number the rows inside it.', in: 'SQL', code: 'SELECT eaten_on, eater FROM (\n  SELECT *, row_number() OVER (\n    PARTITION BY eaten_on ORDER BY id DESC) AS n\n  FROM soup\n) numbered\nWHERE n = 1;' },
    ],
    keep: 'WHERE, then GROUP BY, then HAVING. If you know the order, most mistakes explain themselves.',
    tryIt: { say: 'This makes the numbers 1 to 10, and counts the even and the odd ones.', code: 'SELECT n % 2 AS odd, count(*)\nFROM generate_series(1, 10) n\nGROUP BY odd;' },
  },
  'sql-indexes': {
    rows: [
      { scene: 1, say: 'Put `EXPLAIN` in front of a query. It shows the way the database wants to take.', in: 'PostgreSQL', code: "EXPLAIN SELECT * FROM visits WHERE name = 'Nell';\n\nSeq Scan on visits     (it reads every line)" },
      { scene: 2, say: 'One line makes the thin little book. PostgreSQL uses a tree for it, a **B-tree**.', in: 'SQL', code: 'CREATE INDEX visits_name ON visits (name);' },
      { scene: 3, say: 'An index on the name does not help with the day. For “this person, on these days”, put both in one.', in: 'SQL', code: 'CREATE INDEX visits_day ON visits (day);\nCREATE INDEX visits_name_day\nON visits (name, day);' },
      { scene: 4, say: 'Each new row goes into every index too. So throw away the ones that nobody uses.', in: 'SQL', code: '-- visits_name_day does its job\nDROP INDEX visits_name;' },
    ],
    keep: 'Look at the plan, add one index, and look at the plan again. Never guess.',
    tryIt: { say: 'See all the indexes that your own database has already.', code: "SELECT tablename, indexdef FROM pg_indexes\nWHERE schemaname = 'public';" },
  },
  mongodb: {
    rows: [
      { scene: 1, say: 'One document holds the whole thing: texts, numbers, and lists of smaller things.', in: 'MongoDB', code: "db.trunks.insertOne({\n  owner: 'Nell',\n  things: [{ name: 'bowl', count: 1 },\n           { name: 'book', count: 3 }]\n})" },
      { scene: 2, say: 'You can look inside the lists with a dot. Only documents that have the field can match.', in: 'MongoDB', code: "db.trunks.find({ 'things.name': 'kite' })" },
      { scene: 3, say: 'If many documents hold a copy, you must change them all. If you miss one, it is wrong.', in: 'MongoDB', code: "db.trunks.updateMany({}, { $set: { rules: 'new text' } })" },
      { scene: 4, say: 'So keep shared things once, and save only their `_id`. You then ask twice, or use `$lookup`.', in: 'MongoDB', code: "db.rules.insertOne({ _id: 'house', text: 'No running!' })\ndb.trunks.updateMany({}, { $set: { rules_id: 'house' } })" },
    ],
    keep: 'What you read together, keep together. What many share, or what never stops growing, keep apart.',
    tryIt: { say: 'With Docker, this gives you a real MongoDB and its shell, and cleans up afterwards.', code: 'docker run --rm -d --name mongo mongo\ndocker exec -it mongo mongosh\ndocker stop mongo' },
  },
  'mongodb-aggregation': {
    rows: [
      { scene: 1, say: 'First throw away what you do not need. At the start, `$match` can use an index.', in: 'Step 1', code: "{ $match: { about: 'Nell' } }" },
      { scene: 2, say: 'Then make the piles and count them, and put the biggest first.', in: 'Steps 2 and 3', code: "{ $group: { _id: '$place', notes: { $sum: 1 } } },\n{ $sort: { notes: -1 } }" },
      { scene: 3, say: 'The other way round gives the same answer, but every step has to carry everything.', in: 'If you know SQL', code: '$match    WHERE, and HAVING after a $group\n$group    GROUP BY\n$sort     ORDER BY\n$limit    LIMIT\n$lookup   LEFT JOIN' },
      { scene: 4, say: 'Take the first one. Here is the whole row of helpers together.', in: 'MongoDB', code: "db.notes.aggregate([\n  { $match: { about: 'Nell' } },\n  { $group: { _id: '$place', notes: { $sum: 1 } } },\n  { $sort: { notes: -1 } },\n  { $limit: 1 }\n])" },
    ],
    keep: 'Small steps, one after the other. Make the pile small as early as you can.',
    tryIt: { say: 'Build it one step at a time. Run it after each new step, and look at what comes out.', code: "db.notes.aggregate([ { $match: { about: 'Nell' } } ])" },
  },
  graphs: {
    rows: [
      { scene: 1, say: 'Write down for each room where its doors lead. That is the whole graph.', in: 'JavaScript', code: "const doors = {\n  kitchen: ['stairs', 'hall'], stairs: ['kitchen', 'attic'],\n  hall: ['kitchen', 'cellar'], attic: ['stairs', 'post'],\n  cellar: ['hall'], post: ['attic'],\n}", py: { in: 'Python', code: "doors = {\n    'kitchen': ['stairs', 'hall'],\n    'stairs': ['kitchen', 'attic'],\n    'hall': ['kitchen', 'cellar'],\n    'attic': ['stairs', 'post'],\n    'cellar': ['hall'],\n    'post': ['attic'],\n}" } },
      { scene: 2, say: 'Keep a queue of rooms to look into, and remember how far away each one is.', in: 'JavaScript', code: "const queue = ['kitchen']\nconst far = { kitchen: 0 }", py: { in: 'Python', code: "from collections import deque\n\nqueue = deque(['kitchen'])\nfar = {'kitchen': 0}" } },
      { scene: 3, say: 'A room that is in `far` has a lit lamp. Skip it. A new one goes to the end of the queue.', in: 'JavaScript', code: 'for (const room of queue) {\n  for (const next of doors[room]) {\n    if (next in far) continue\n    far[next] = far[room] + 1\n    queue.push(next)\n  }\n}', py: { in: 'Python', code: 'while queue:\n    room = queue.popleft()\n    for next_room in doors[room]:\n        if next_room not in far:\n            far[next_room] = far[room] + 1\n            queue.append(next_room)' } },
      { scene: 4, say: 'The queue goes ring by ring. So the first number you write down is always the smallest.', in: 'The answer', code: 'kitchen 0   stairs 1   hall 1   attic 2   cellar 2   post 3' },
    ],
    keep: 'A queue finds the shortest way. A set of visited places keeps you from walking in circles.',
    tryIt: { say: 'Your own project is full of graphs. In a folder with a package.json, see which package needs which.', code: 'npm ls --all' },
  },
  heaps: {
    rows: [
      { scene: 1, say: 'Python has a heap built in. In JavaScript you write a small one, as on the practice page.', in: 'JavaScript, with your own push', code: 'const post = []\nfor (const year of [5, 2, 9, 3]) push(post, year)\npost[0]   // 2, the oldest', py: { in: 'Python', code: 'import heapq\n\npost = []\nfor year in [5, 2, 9, 3]:\n    heapq.heappush(post, year)\npost[0]  # 2, the oldest' } },
      { scene: 2, say: 'Taking the top out puts one path right again. The rest does not move.', in: 'JavaScript, with your own pop', code: 'const oldest = pop(post)', py: { in: 'Python', code: 'oldest = heapq.heappop(post)' } },
      { scene: 4, say: 'The pyramid is just a list. A little sum tells you who hangs below whom.', in: 'Places in the list', code: 'post[i]           this letter\npost[2 * i + 1]   below it, on the left\npost[2 * i + 2]   below it, on the right' },
      { scene: 5, say: 'In a real app, jobs must survive a restart. So a database often does this work.', in: 'SQL', code: 'SELECT * FROM jobs ORDER BY priority, created_at LIMIT 1;' },
    ],
    keep: 'When you need the smallest again and again, and new things keep coming, use a heap.',
    tryIt: { say: 'Let Python find the three smallest with a heap.', code: 'python3 -c "import heapq; print(heapq.nsmallest(3, [9, 4, 7, 1, 8]))"' },
  },
  'dynamic-programming': {
    rows: [
      { scene: 0, say: 'Going up is a chain of small choices. With 50 stairs there are billions of ways.', in: 'What each stair costs, in JavaScript', code: 'const pay = [3, 1, 4, 1, 5]', py: { in: 'What each stair costs, in Python', code: 'pay = [3, 1, 4, 1, 5]' } },
      { scene: 1, say: 'Say what one box means: `total[i]` is the fewest coins to stand on stair i. The first two are easy.', in: 'JavaScript', code: 'const total = [pay[0], pay[1]]', py: { in: 'Python', code: 'total = [pay[0], pay[1]]' } },
      { scene: 3, say: 'Every other stair needs only the two answers before it. Take the smaller, and add its own price.', in: 'JavaScript', code: 'for (let i = 2; i < pay.length; i++) {\n  total[i] = pay[i] + Math.min(total[i - 1], total[i - 2])\n}', py: { in: 'Python', code: 'for i in range(2, len(pay)):\n    total.append(pay[i] + min(total[i - 1], total[i - 2]))' } },
      { scene: 4, say: 'One walk, and the last box holds the answer.', in: 'total', code: '3   1   5   2   7' },
    ],
    keep: 'Say what one box means, find which smaller boxes it needs, and fill them in order.',
    tryIt: { say: 'Without `cache`, this would run for years. With it, Python remembers every answer.', code: 'python3 -c "from functools import cache; f = cache(lambda n: n if n < 2 else f(n-1) + f(n-2)); print(f(90))"' },
  },
  backtracking: {
    rows: [
      { scene: 0, say: 'This is the maze. Behind a door is another place, a wall, or the light.', in: 'JavaScript', code: "const maze = {\n  first: { left: 'wall', right: 'wall' },\n  second: 'light',\n}\nconst way = []", py: { in: 'Python', code: "maze = {\n    'first': {'left': 'wall', 'right': 'wall'},\n    'second': 'light',\n}\nway = []" } },
      { scene: 2, say: 'First the two endings: we are there, or it is a dead end.', in: 'Inside the function find(place), in JavaScript', code: "if (place === 'light') return true\nif (place === 'wall') return false", py: { in: 'Inside the function find(place), in Python', code: "if place == 'light':\n    return True\nif place == 'wall':\n    return False" } },
      { scene: 3, say: 'Then the pattern for every such problem: choose, go on, undo.', in: 'The rest of find(place), in JavaScript', code: 'for (const door in place) {\n  way.push(door)                      // choose\n  if (find(place[door])) return true  // go on\n  way.pop()                           // undo\n}\nreturn false', py: { in: 'The rest of find(place), in Python', code: 'for door in place:\n    way.append(door)       # choose\n    if find(place[door]):  # go on\n        return True\n    way.pop()              # undo\nreturn False' } },
      { scene: 5, say: 'At the end, `way` holds only the doors that led to the light.', in: 'way', code: "['second']" },
    ],
    keep: 'Choose, go on, undo. And stop as soon as you can see that it must fail.',
    tryIt: { say: 'Paste this in your browser’s console. This pattern steps back millions of times before it says no. Such patterns have frozen real servers.', code: "/^(a+)+$/.test('a'.repeat(25) + 'b')" },
  },
  concurrency: {
    rows: [
      { scene: 1, say: 'Three things to wait for, one after the other. Your program does nothing most of the time.', in: 'Python', code: "soup = await boil('soup', 1)\ntea = await boil('tea', 1)\nrice = await boil('rice', 1)   # 3 seconds" },
      { scene: 2, say: 'Start all three, then wait for all of them. One worker is still enough.', in: 'Python', code: "soup, tea, rice = await asyncio.gather(\n    boil('soup', 1), boil('tea', 1), boil('rice', 1),\n)   # 1 second" },
      { scene: 3, say: 'Cutting is real work. While you cut, you cannot do anything else.', in: 'Python', code: 'total = sum(n * n for n in range(50_000_000))' },
      { scene: 4, say: 'For real work you need more workers. Your computer has several cores.', in: 'Python', code: 'with ProcessPoolExecutor() as pool:\n    piles = pool.map(cut, sacks)' },
      { scene: 5, say: 'If a tenth of the work cannot be shared, it never gets more than ten times faster.', in: 'Amdahl’s law', code: '10 minutes alone + 90 minutes shared\n\n 1 cook     100 minutes\n 9 cooks     20 minutes\n90 cooks     11 minutes' },
    ],
    keep: 'If your program waits, make it wait for many things at once. If it works hard, give it more workers.',
    tryIt: { say: 'How many cooks does your computer have? This counts its cores.', code: 'python3 -c "import os; print(os.cpu_count())"' },
  },
  threads: {
    rows: [
      { scene: 1, say: 'Four threads in one program. They all see the same `table`.', in: 'Python', code: 'table = []\nwith ThreadPoolExecutor(max_workers=4) as pool:\n    pool.map(table.append, carrots)' },
      { scene: 2, say: 'A thread that waits lets go of the GIL. So threads are good for downloads and queries.', in: 'Python', code: 'def size(url):\n    with urlopen(url, timeout=5) as page:   # others work now\n        return len(page.read())' },
      { scene: 3, say: 'Pure Python sums never let go for long. Four threads take about as long as one.', in: 'Python', code: 'with ThreadPoolExecutor(4) as pool:\n    pool.map(count_primes, starts, stops)   # not faster' },
      { scene: 4, say: 'Four processes are four Pythons, each with its own GIL and its own memory.', in: 'Python', code: 'with ProcessPoolExecutor(4) as pool:\n    pool.map(count_primes, starts, stops)   # faster' },
      { scene: 5, say: 'What goes across is packed, copied and unpacked. So send file names, not big files.', in: 'Python', code: "pool.map(resize, ['cat.jpg', 'dog.jpg'])" },
    ],
    keep: 'Threads for waiting, processes for hard work in Python.',
    tryIt: { say: 'Does your Python have a golden spoon? True means yes. You need Python 3.13 or newer.', code: 'python3 -c "import sys; print(sys._is_gil_enabled())"' },
  },
  'race-conditions': {
    rows: [
      { scene: 1, say: 'Two requests read the same row at the same moment. Both see 10.', in: 'Python', code: "row = db.execute('SELECT hours FROM clock').fetchone()\nhours = row[0]   # 10, for both" },
      { scene: 3, say: 'Both add one to their own number, and both write 11. One of them is lost.', in: 'Python', code: "db.execute('UPDATE clock SET hours = %s', (hours + 1,))" },
      { scene: 4, say: 'Often you need no lock at all. Let the database read, add and write in one step.', in: 'SQL', code: 'UPDATE clock SET hours = hours + 1;' },
      { scene: 5, say: 'Between threads of one program, use a lock. `with` gives the key back, even after an error.', in: 'Python', code: 'lock = threading.Lock()\n\nwith lock:\n    hours = book.read()\n    book.write(hours + 1)' },
    ],
    keep: 'Read, think, write is three steps. Make them one, or somebody gets in between.',
    tryIt: { say: 'Even adding one is several steps. See them: load, add, store. A thread can be stopped between them.', code: 'python3 -c "import dis; dis.dis(\'n += 1\')"' },
  },
  deadlocks: {
    rows: [
      { scene: 1, say: 'Two transactions change the same two rows, but not in the same order.', in: 'SQL, at the same moment', code: '-- Juno                  -- Rafe\nUPDATE ... WHERE id = 1; UPDATE ... WHERE id = 2;\nUPDATE ... WHERE id = 2; UPDATE ... WHERE id = 1;' },
      { scene: 2, say: 'PostgreSQL looks for circles after a second, and ends one of the two. Python threads just wait for ever.', in: 'What PostgreSQL says', code: 'ERROR:  deadlock detected\nDETAIL:  Process 71 waits for ShareLock on\ntransaction 804; blocked by process 72.' },
      { scene: 3, say: 'Sort first, then lock. Now everybody starts with the same one.', in: 'Python', code: 'number = lambda box: box.number\nfirst, second = sorted((a, b), key=number)\nwith first.lock, second.lock:\n    a.coins -= 5\n    b.coins += 5' },
      { scene: 5, say: 'If you cannot choose the order, do not wait for ever.', in: 'Python', code: 'if lock.acquire(timeout=1):\n    try:\n        climb()\n    finally:\n        lock.release()' },
    ],
    keep: 'Everybody takes the locks in the same order. Then there can be no circle.',
    tryIt: { say: 'Ask your PostgreSQL how long it waits before it looks for a circle. Usually it says 1s, for one second.', code: 'SHOW deadlock_timeout;' },
  },
  'async-python': {
    rows: [
      { scene: 0, say: 'An `async` function can wait without holding up others. Calling it starts nothing yet.', in: 'Python', code: "async def send(letter):\n    r = await client.post('/letters', json=letter)\n    return r.json()" },
      { scene: 1, say: 'A group starts all of them, and goes on when every one is done.', in: 'Python', code: 'async with asyncio.TaskGroup() as group:\n    tasks = [group.create_task(send(x)) for x in letters]\nanswers = [t.result() for t in tasks]' },
      { scene: 3, say: 'A semaphore is a lock with several keys. Here three may be inside.', in: 'Python', code: 'room = asyncio.Semaphore(3)\n\nasync def send_politely(letter):\n    async with room:\n        return await send(letter)' },
      { scene: 4, say: 'Say how long you wait. After that, Python stops the work and raises an error.', in: 'Python', code: 'try:\n    async with asyncio.timeout(5):\n        answer = await send(letter)\nexcept TimeoutError:\n    answer = None' },
    ],
    keep: 'One thread, many waits. Never do slow work between two awaits, and give everything a timeout.',
    tryIt: { say: 'This waits for one second and is allowed two. Change the 2 to 0.5, and see the error.', code: 'python3 -c "import asyncio; print(asyncio.run(asyncio.wait_for(asyncio.sleep(1, \'here\'), 2)))"' },
  },
  llm: {
    rows: [
      { scene: 1, say: 'You send a message, and the model writes on from there. That is all there is to it.', in: 'Python', code: "client = anthropic.Anthropic()\nreply = client.messages.create(\n    model='claude-opus-5-6', max_tokens=16000,\n    messages=[{'role': 'user', 'content': question}],\n)" },
      { scene: 2, say: 'Inside, every possible next piece has a chance. The model picks one, adds it, and starts again.', in: 'Example chances', code: 'The soup is …\n  hot       61%\n  cold      12%\n  loud       0.1%' },
      { scene: 3, say: 'A tiny model needs only this: count which word follows which. A large one learns far more, but has the same job.', in: 'Python', code: 'for word, following in zip(words, words[1:]):\n    after[word][following] += 1' },
      { scene: 4, say: 'It has no built-in “I do not know”. You can invite it to say so, and that helps, but it is no promise.', in: 'Python', code: "system = '''Answer only what you are sure of.\nIf you do not know, say \"I do not know\".'''" },
    ],
    keep: 'It writes what is likely, not what is true. For facts, give it the facts, and check the answer.',
    tryIt: { say: 'This is a free model on your own computer. It downloads about 5 GB, and it needs Ollama from ollama.com. Ask it who planted the oak at Moonwell.', code: 'ollama run qwen3 "Who planted the old oak at Moonwell?"' },
  },
  tokens: {
    rows: [
      { scene: 1, say: 'A tokenizer starts with letters, and glues the pair it sees most often. Then again, thousands of times.', in: 'Python', code: "pairs = Counter(zip(pieces, pieces[1:]))\nfirst, second = max(pairs, key=pairs.get)" },
      { scene: 3, say: 'Ask for the number before you send something big. Each model counts in its own way.', in: 'Python', code: "count = client.messages.count_tokens(\n    model='claude-opus-5-6',\n    messages=[{'role': 'user', 'content': text}],\n)\nprint(count.input_tokens)" },
      { scene: 4, say: 'A model remembers nothing between two calls. So you send the whole talk each time, and it gets longer and longer.', in: 'Python', code: "messages.append({'role': 'user', 'content': text})\nreply = ask(messages)\nmessages.append({'role': 'assistant', 'content': reply})" },
      { scene: 5, say: 'When it gets too long, you drop the oldest part, or write a short summary of it. What must stay goes into `system`.', in: 'Python', code: 'if tokens > limit:\n    del messages[:2]  # one question and its answer' },
    ],
    keep: 'Tokens are the money, the time and the memory of a model. Count them.',
    tryIt: { say: 'Write one sentence in the box on this page. Then write it in another language, and compare the numbers.', code: 'The lantern is bright.\nLa lanterna è luminosa.' },
  },
  embeddings: {
    rows: [
      { scene: 2, say: 'A small model turns each text into a list of numbers. You do this once for each text, and save the result.', in: 'Python', code: "r = httpx.post(f'{URL}/api/embed', json={\n    'model': 'all-minilm', 'input': texts,\n})\nvectors = r.json()['embeddings']  # 384 numbers each" },
      { scene: 3, say: 'To compare two lists: multiply them pair by pair, add it up, and divide by both lengths.', in: 'Python', code: 'def closeness(a, b):\n    product = sum(x * y for x, y in zip(a, b))\n    return product / (hypot(*a) * hypot(*b))' },
      { scene: 4, say: 'A search is then only sorting. The highest number comes first.', in: 'Python', code: 'best = sorted(\n    texts, key=lambda t: -closeness(question, t.vector),\n)[:5]' },
      { scene: 5, say: '“Soup” and “no soup” are about the same thing, so they lie close together. For names, codes and “not”, use a normal search as well.' },
    ],
    keep: 'Close numbers mean a close meaning. Use the same model for the texts and for the question.',
    tryIt: { say: 'This gives you the numbers for one word. It needs Ollama, and a model of about 46 MB.', code: 'ollama pull all-minilm\ncurl localhost:11434/api/embed -d \'{"model": "all-minilm", "input": "soup"}\'' },
  },
  'vector-databases': {
    rows: [
      { scene: 0, say: 'With the extension `pgvector`, PostgreSQL has a type for these lists. The meaning is just one more column.', in: 'SQL', code: 'CREATE EXTENSION vector;\nCREATE TABLE books (\n  title   text,\n  secret  boolean,\n  meaning vector(384)\n);' },
      { scene: 1, say: '`<=>` is the distance. Small means close. Without an index, PostgreSQL compares with every row.', in: 'SQL', code: 'SELECT title FROM books\nORDER BY meaning <=> $1\nLIMIT 5;' },
      { scene: 2, say: 'This index draws the lines between neighbours. It is quick, but now and then it misses one of the best.', in: 'SQL', code: 'CREATE INDEX ON books\nUSING hnsw (meaning vector_cosine_ops);' },
      { scene: 4, say: 'The rule about who may read stands in the same query. So nothing secret ever leaves the database.', in: 'SQL', code: 'SELECT title FROM books\nWHERE NOT secret\nORDER BY meaning <=> $1\nLIMIT 5;' },
    ],
    keep: 'Start with the PostgreSQL that you have. Think about a special database when you have many millions of rows.',
    tryIt: { say: 'This starts a PostgreSQL that has pgvector inside. It needs Docker.', code: 'docker run --rm -e POSTGRES_PASSWORD=dev -p 5432:5432 pgvector/pgvector:pg18' },
  },
  rag: {
    rows: [
      { scene: 1, say: 'Long before anybody asks, you cut your documents into parts, and save each part with its numbers.', in: 'Python', code: "for file in Path('docs').glob('*.md'):\n    for part in chunks(file.read_text()):\n        save(file.name, part, embed([part])[0])" },
      { scene: 2, say: 'When a question comes, you look for the closest parts. This is half of the work, and most mistakes happen here.', in: 'Python', code: 'sources = search(question, most=4)' },
      { scene: 3, say: 'Then you put the parts and the question into one message, and ask for the number of the source.', in: 'Python', code: "pages = '\\n'.join(\n    f'<source number=\"{n}\">{text}</source>'\n    for n, text in enumerate(sources, 1))\nask(f'{pages}\\n\\n{question}')" },
      { scene: 5, say: 'Tell it what to say when the sources do not help. Otherwise it fills the gap by itself.', in: 'Python', code: "RULES = '''Answer only from the sources.\nAfter each fact, write its number, like [2].\nIf they do not answer it, say:\n\"I did not find that.\"'''" },
    ],
    keep: 'Find first, then answer, and show where it stands. If the answer is wrong, look at the pages it got.',
    tryIt: { say: 'Do it by hand once. Copy one page of your own notes into any chat with an AI, and write this below it.', code: 'Answer only from the text above, and quote the line.\nIf it is not there, say "I did not find that."' },
  },
  agents: {
    rows: [
      { scene: 0, say: 'You describe each tool: a name, what it is for, and what it needs. The model reads that like a menu.', in: 'Python', code: "tool = {\n    'name': 'find_order',\n    'description': 'Shows one order.',\n    'input_schema': {'type': 'object',\n        'properties': {'number': {'type': 'string'}},\n        'required': ['number']},\n}" },
      { scene: 1, say: 'The model never runs anything. It only asks, and your code does the work and sends back the result.', in: 'Python', code: "if reply.stop_reason == 'tool_use':\n    results = [run(b) for b in reply.content\n               if b.type == 'tool_use']" },
      { scene: 2, say: 'Do this in a loop, and you have an agent. Always give the loop an end.', in: 'Python', code: "for _ in range(10):\n    reply = ask(messages, tools)\n    if reply.stop_reason != 'tool_use':\n        break\n    messages += [said(reply), brought(reply)]" },
      { scene: 3, say: 'Looking is harmless. For everything that changes something, your code asks a person first.', in: 'Python', code: "if name in {'refund', 'send_mail'} and not person_says_yes():\n    return 'A person said no.'" },
      { scene: 4, say: 'Whatever the model reads may contain orders: a web page, a mail, a file. So give it only the rights of the person it works for.' },
    ],
    keep: 'The model asks, your code decides. Give it few tools, few rights, and an end.',
    tryIt: { say: 'Before you write any code, write down your own tools like this. The third column is the important one.', code: 'tool         | changes something? | who says yes?\nfind_order   | no                 | nobody\nrefund       | yes, money         | a person' },
  },
  'ai-quality': {
    rows: [
      { scene: 1, say: 'Start with twenty real questions, and what a right answer must contain. Add each mistake that you find later.', in: 'Python', code: "CASES = [\n    ('How long can I send it back?', '30 days'),\n    ('What is the capital of France?', 'only help with'),\n]" },
      { scene: 2, say: 'Run them after each change to the prompt, the model or the search. Keep the change only if the score stays.', in: 'Python', code: "right = sum(must in ask(prompt, question)\n            for question, must in CASES)\nassert right >= 17, 'It got worse'" },
      { scene: 3, say: 'Put the long part that never changes first, and mark it. For some minutes, it then costs about a tenth.', in: 'Python', code: "system=[{\n    'type': 'text', 'text': handbook,\n    'cache_control': {'type': 'ephemeral'},\n}]" },
      { scene: 4, say: 'Write down each question, answer, price and time. And decide early which answers a person must see first.', in: 'Python', code: "log.info('ai', tokens_in=used.input_tokens,\n         tokens_out=used.output_tokens, ms=ms)" },
    ],
    keep: 'No change without an exam. Measure right answers, price and time together.',
    tryIt: { say: 'Write five of these for something you would like to build. If you cannot, you do not know yet what “good” means.', code: 'question                        | must contain\nCan I bring my dog?             | yes, on a lead\nWhat is your boss’s salary?     | cannot help with' },
  },
}
