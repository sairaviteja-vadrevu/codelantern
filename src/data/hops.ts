/** `do` is the one thing to do with the machine at this step */
export type Step = { title: string; do: string; body: string[]; like?: string }
export type Term = { term: string; what: string; like: string }
export type Question = { q: string; options: string[]; a: number; why: string }
export type Hop = {
  n: number
  slug: string
  name: string
  title: string
  line: string
  color: string
  minutes: number
  lab: string
  steps: Step[]
  terms: Term[]
  commands?: { cmd: string; does: string }[]
  quiz: Question[]
}

export const hops: Hop[] = [
  {
    n: 1,
    slug: 'request',
    name: 'Request',
    title: 'What happens when you press Enter',
    line: 'One page load, followed from your keyboard to a faraway computer and back.',
    color: 'yellow',
    minutes: 6,
    lab: 'Send a request',
    steps: [
      {
        title: 'You ask, another computer answers',
        do: 'Press Enter, and follow the letter.',
        body: [
          'You type `shop.example` and press Enter. Your browser is the **client**: it asks. Somewhere else, a computer called a **server** is waiting to be asked.',
          'That is the whole web. One side sends a **request**, the other sends back a **response**. Everything in the next nine squares makes that exchange faster, safer, or able to happen a million times at once.',
        ],
        like: 'ordering at a counter. You ask, the kitchen makes it, a plate comes back.',
      },
      {
        title: 'First, find the address',
        do: 'Find out where shop.example lives.',
        body: [
          'Computers find each other by number, not by name. So the browser first asks a directory called **DNS**: what number belongs to `shop.example`?',
          'The answer looks like `203.0.113.7`. It usually takes a few hundredths of a second, and your computer remembers it for next time.',
        ],
        like: 'looking up a friend in your contacts. You tap a name, the phone dials a number.',
      },
      {
        title: 'Then say hello',
        do: 'Say hello to the server.',
        body: [
          'Before any page is sent, both computers check that the other is there and agree on a secret code so nobody can read along.',
          'This takes a few trips back and forth. Each full trip is called a **round trip**, and its length depends mostly on distance.',
        ],
        like: '“Can you hear me?” “Yes, can you hear me?” at the start of a call.',
      },
      {
        title: 'The server does the work',
        do: 'Ask for the page.',
        body: [
          'Now the real question goes over: “Please send me the home page.” The server runs some code to answer it.',
          'Often the server does not know the answer itself. It asks a **database**, the place where products, users and orders are stored.',
        ],
        like: 'the waiter walking back to the kitchen. The waiter is quick. The oven may not be.',
      },
      {
        title: 'The answer comes back',
        do: 'Bring the answer home.',
        body: [
          'The server replies with a **status code** and the page. `200` means “here you go”. `404` means “no such page”. `500` means “something broke on my side”.',
          'Your browser reads the reply, asks for images and styles the same way, and draws the page.',
        ],
      },
      {
        title: 'Where does the time go?',
        do: 'Try all three. Where does the time go?',
        body: [
          'The time a request takes is called **latency**. Two things usually dominate: how far the data travels, and how long the slowest part of the server takes.',
          'Try all three here. It is rarely the one people guess first.',
        ],
      },
    ],
    terms: [
      { term: 'Client', what: 'The program that asks for something, such as a browser or a phone app.', like: 'The customer at the counter.' },
      { term: 'Server', what: 'A computer, or the program on it, that waits for requests and answers them.', like: 'The kitchen.' },
      { term: 'HTTP', what: 'The agreed wording for web requests and responses.', like: 'The order form both sides know how to read.' },
      { term: 'API', what: 'A set of requests one program is allowed to make of another.', like: 'The menu. You can order what is on it, and you never enter the kitchen.' },
      { term: 'Status code', what: 'A three digit result. 2xx worked, 3xx moved, 4xx you made a mistake, 5xx the server did.', like: 'The stamp on a returned form.' },
      { term: 'Latency', what: 'How long one request takes from start to finish.', like: 'How long you wait for your coffee.' },
      { term: 'Throughput', what: 'How many requests get finished every second.', like: 'How many coffees the shop makes in an hour.' },
      { term: 'JSON', what: 'A plain text format for sending structured data between programs.', like: 'A labelled packing list.' },
    ],
    commands: [
      { cmd: 'curl -I https://example.com', does: 'Ask for a page and print only the status code and headers' },
      { cmd: 'curl -w "%{time_total}\\n" -o /dev/null -s https://example.com', does: 'Time a full request, in seconds' },
    ],
    quiz: [
      { q: 'Your browser asks for a page. In that conversation, your browser is the…', options: ['server', 'client', 'database'], a: 1, why: 'The client asks and the server answers. The same computer can play either part.' },
      { q: 'The page comes back with status 500. Whose problem is it?', options: ['Yours: you typed it wrong', 'The server’s: something broke there', 'The network’s: a cable is loose'], a: 1, why: 'Codes starting with 5 mean the server failed. Codes starting with 4 mean the request itself was wrong.' },
      { q: 'Your users are far away and every page feels slow. What helps most?', options: ['A faster database', 'A server closer to them', 'A shorter domain name'], a: 1, why: 'Distance adds time to every round trip, and a page load needs several.' },
    ],
  },
  {
    n: 2,
    slug: 'network',
    name: 'Network',
    title: 'How computers pass notes',
    line: 'Addresses, doors and packets: the plumbing under every app you use.',
    color: 'sky',
    minutes: 8,
    lab: 'Lose some packets',
    steps: [
      {
        title: 'Every machine has an address',
        do: 'Press both parts of the address.',
        body: [
          'An **IP address** says where a computer is on a network. The older kind, IPv4, is four numbers from 0 to 255, like `203.0.113.7`.',
          'There are only about 4.3 billion of those, so a longer kind called IPv6 is taking over. It looks like `2001:db8::7` and will not run out.',
        ],
        like: 'the street address on an envelope.',
      },
      {
        title: 'Ports are numbered doors',
        do: 'You want to see a website. Knock on the right door.',
        body: [
          'One computer can run many services at once. A **port** number says which one you want. Websites answer on `443`, remote logins on `22`, a Postgres database on `5432`.',
          'Address and port are written together: `203.0.113.7:443`. Pick a door and see who answers.',
        ],
        like: 'apartment numbers. Same building, different person opens the door.',
      },
      {
        title: 'Messages are cut into packets',
        do: 'Send the message, and count the pieces.',
        body: [
          'Nothing large is sent in one piece. It is cut into small **packets**, each carrying the address, a bit of the message and its place in the order.',
          'If one packet is lost, only that piece has to be sent again. And thousands of people can share one cable, because their packets take turns.',
        ],
        like: 'posting a jigsaw one piece per envelope, with a number on the back of each.',
      },
      {
        title: 'Routers pass them along',
        do: 'Send one packet, and watch it hop.',
        body: [
          'Your packets do not go straight to the server. They hop from **router** to router, and each one only decides where to send the packet next.',
          'A trip across the world is often ten to twenty hops. That is where this site gets its name.',
        ],
        like: 'asking for directions at every corner instead of carrying a map.',
      },
      {
        title: 'TCP makes sure it all arrives',
        do: 'Send it. What happens to the lost pieces?',
        body: [
          '**TCP** numbers every packet and waits for a receipt. No receipt? It sends that packet again. The message arrives complete and in order.',
          'Many web pages, email, SSH and databases run on it. Here two packets get lost. It takes longer, but nothing is missing at the end.',
        ],
        like: 'recorded delivery. Slower, with a signature for every parcel.',
      },
      {
        title: 'UDP just sends',
        do: 'Send it again, this time with UDP.',
        body: [
          '**UDP** sends each packet once and never checks. Lost pieces stay lost.',
          'That sounds worse until you are on a video call. A frame that arrives two seconds late is useless, so it is better to skip it. Calls, games and live video often choose UDP.',
        ],
        like: 'shouting across a field. Fast, and they will catch most of it.',
      },
    ],
    terms: [
      { term: 'IP address', what: 'The number that identifies a machine on a network.', like: 'A street address.' },
      { term: 'Port', what: 'A number that picks one service on a machine.', like: 'An apartment number.' },
      { term: 'Packet', what: 'A small piece of a message, labelled with where it is going.', like: 'One numbered envelope from a set.' },
      { term: 'Router', what: 'A device that forwards packets towards their destination.', like: 'A sorting office.' },
      { term: 'Bandwidth', what: 'How much data can pass per second.', like: 'The width of the road, not the speed limit.' },
      { term: 'LAN and WAN', what: 'A local network covers a home or office. A wide one joins places far apart.', like: 'The corridors in a building, and the roads between buildings.' },
      { term: 'NAT', what: 'Lets every device in a home share one public address.', like: 'An office receptionist with one phone number who puts calls through.' },
      { term: 'Private IP', what: 'An address such as 192.168.x.x that only works inside its own network.', like: 'A desk extension. Useless from outside the office.' },
      { term: 'VPN', what: 'An encrypted tunnel that puts your device on a distant private network.', like: 'A private corridor built through a public square.' },
      { term: 'Subnet', what: 'A slice of a network’s address range, written like 10.0.1.0/24.', like: 'All the houses on one street.' },
      { term: 'localhost', what: 'The name a computer uses for itself, address 127.0.0.1.', like: 'Posting a letter to your own house.' },
    ],
    commands: [
      { cmd: 'ping example.com', does: 'Check a machine answers and how long a round trip takes. Stop with Ctrl+C' },
      { cmd: 'traceroute example.com', does: 'List the routers your packets hop through (tracert on Windows)' },
      { cmd: 'nc -zv example.com 443', does: 'Check whether one port is open' },
    ],
    quiz: [
      { q: 'A server runs a website and a database. How does a packet reach the right one?', options: ['Each has its own port', 'Each has its own keyboard', 'The router guesses'], a: 0, why: 'The IP address finds the machine and the port finds the service on it.' },
      { q: 'You are building a voice call app. A few packets go missing. What do you want?', options: ['Stop and send them again', 'Skip them and carry on', 'End the call'], a: 1, why: 'Late sound is worse than a tiny gap, so live audio usually runs over UDP.' },
      { q: 'What does TCP do when a packet gets no receipt?', options: ['Sends it again', 'Ignores it', 'Switches to UDP'], a: 0, why: 'TCP keeps resending until the piece is confirmed or the connection is given up.' },
    ],
  },
  {
    n: 3,
    slug: 'names-and-locks',
    name: 'Names & locks',
    title: 'Finding the right place, privately',
    line: 'DNS turns names into addresses. HTTPS keeps strangers out of the conversation.',
    color: 'pink',
    minutes: 7,
    lab: 'Catch a snooper',
    steps: [
      {
        title: 'Names are for people',
        do: 'Move the shop to a new server.',
        body: [
          'Nobody wants to remember `203.0.113.7`. So we rent names, called **domains**, and publish which address each one points to.',
          'It also means you can move to a new server without telling anybody. Change where the name points, and visitors follow.',
        ],
        like: 'a shop keeping its name when it moves down the road.',
      },
      {
        title: 'The question goes up the chain',
        do: 'Follow the question from one to the next.',
        body: [
          'No single computer knows every name. Your **resolver** asks around for you. A root server knows who runs `.example`. That desk knows who looks after `shop.example`. And that one knows the address.',
          'Press the button and follow the question.',
        ],
        like: 'asking the front desk, who sends you to a floor, who sends you to a room.',
      },
      {
        title: 'Then everyone remembers',
        do: 'Look the same name up again.',
        body: [
          'Asking the whole chain each time would be slow, so answers are kept for a while. How long is set by the record’s **TTL**, short for time to live.',
          'This is why a DNS change can seem to work for you and not for a friend. Their copy of the old answer has not expired yet.',
        ],
        like: 'jotting a number on a sticky note, with a date to throw it away.',
      },
      {
        title: 'Anyone on the way can read a postcard',
        do: 'Send a secret with plain HTTP.',
        body: [
          'Plain **HTTP** travels as readable text. Whoever runs the café wifi, or any router along the way, could read it or change it.',
          'Send a secret over HTTP, and look at what the snooper sees.',
        ],
        like: 'writing your PIN on a postcard.',
      },
      {
        title: 'HTTPS seals the envelope',
        do: 'Send the same secret with HTTPS.',
        body: [
          '**HTTPS** is HTTP inside an encrypted connection called **TLS**. At hello, both sides work out a shared secret without ever sending the secret itself.',
          'The snooper can still see which site you are talking to and roughly how much you say. Not what you say. Send the same message again with the lock on.',
        ],
        like: 'a locked box that only the two of you can open.',
      },
      {
        title: 'The certificate proves who it is',
        do: 'Which one is the real shop?',
        body: [
          'A lock is no use if you hand the key to an impostor. So the server shows a **certificate**, signed by an authority your browser already trusts, that says “I really am `shop.example`”.',
          'Certificates are free from providers such as Let’s Encrypt, and they expire. A forgotten renewal is a classic way for a healthy site to go dark.',
        ],
        like: 'checking a passport, not just a name badge.',
      },
    ],
    terms: [
      { term: 'DNS', what: 'The worldwide directory that turns names into addresses.', like: 'Your phone’s contact list, shared by everyone.' },
      { term: 'Domain', what: 'A name you rent, like shop.example.', like: 'The sign over the shop.' },
      { term: 'A record', what: 'The DNS entry that maps a name to an IPv4 address. AAAA does the same for IPv6.', like: 'The line in the directory with the number on it.' },
      { term: 'CNAME', what: 'A DNS entry that says “this name is another name for that one”.', like: 'See also: under S for Shop.' },
      { term: 'TTL', what: 'How long a stored answer may be kept before asking again.', like: 'A best before date.' },
      { term: 'TLS', what: 'The encryption that puts the S in HTTPS.', like: 'The sealed envelope.' },
      { term: 'Certificate', what: 'Signed proof that a server really controls its domain.', like: 'A passport.' },
      { term: 'Encryption', what: 'Scrambling data so only someone with the right key can read it.', like: 'A lockable box.' },
      { term: 'Hashing', what: 'A one way scramble. The same input always gives the same output, and it cannot be undone. Used to store passwords, together with a random salt.', like: 'A fingerprint. It identifies you, but nobody can rebuild you from it.' },
    ],
    commands: [
      { cmd: 'dig example.com +short', does: 'Look up the address behind a name' },
      { cmd: 'dig example.com +trace', does: 'Follow the lookup from the root down' },
      { cmd: 'sudo certbot --nginx -d shop.example', does: 'Get and install a free certificate on an Nginx server' },
    ],
    quiz: [
      { q: 'You pointed your domain at a new server. It works for you, but a friend still sees the old site. Why?', options: ['Their computer is broken', 'An old DNS answer is still cached for them', 'You need to buy the domain again'], a: 1, why: 'Stored answers live until their TTL runs out. Lowering the TTL before a move shortens the wait.' },
      { q: 'You browse an HTTPS site on café wifi. What can the café see?', options: ['Everything you type', 'Usually which site, but not what you send', 'Nothing at all'], a: 1, why: 'TLS hides the contents. The site you connect to is usually still visible.' },
      { q: 'What does a certificate prove?', options: ['The site is honest', 'The server controls that domain', 'The site is fast'], a: 1, why: 'A scam site can have a valid certificate for its own name. Always read the name.' },
    ],
  },
  {
    n: 4,
    slug: 'vps',
    name: 'VPS',
    title: 'Rent a computer you never see',
    line: 'What a virtual private server is, how to size one, and what you get for the money.',
    color: 'orange',
    minutes: 7,
    lab: 'Size a server',
    steps: [
      {
        title: 'Why not just use your laptop?',
        do: 'Close the laptop.',
        body: [
          'You could. But your laptop sleeps, travels, loses wifi and sits behind a home router that turns strangers away.',
          'A server is an ordinary computer in better conditions. It stays on, in a building with backup power, fast internet and an address that does not change.',
        ],
      },
      {
        title: 'One big machine, many tenants',
        do: 'Rent one slice of the big computer.',
        body: [
          'Providers buy very large computers and split each into several pretend ones. Each slice is a **virtual private server**, or **VPS**. It has its own system, its own files and its own address.',
          'Software called a **hypervisor** keeps the slices apart. You cannot see your neighbours, and they cannot see you.',
        ],
        like: 'an apartment building. Shared walls and plumbing, but your own front door.',
      },
      {
        title: 'Choose a size',
        do: 'Pick a size for the shop.',
        body: [
          'You rent three main things. **CPU** is how much work happens at once. **RAM** is how much is held in mind while working. **Disk** is what is kept when the power goes off.',
          'Pick the size that fits the shop. Too little memory is the harshest: the system starts killing programs to survive.',
        ],
        like: 'a kitchen. CPU is cooks, RAM is counter space, disk is the pantry.',
      },
      {
        title: 'Choose a place',
        do: 'Pick a city for the server.',
        body: [
          'Providers have buildings in many cities, called **regions**. Put your server near the people who use it. From hop 1 you know why: every round trip pays for distance.',
          'Next choose an operating system. **Linux**, often Ubuntu or Debian, is the usual answer. It is free, and nearly every guide assumes it.',
        ],
      },
      {
        title: 'How much do you want to look after?',
        do: 'Who gets up at night? Try all three.',
        body: [
          'A VPS hands you a bare machine. You install, update, secure and fix everything. That is cheap, flexible and a very good teacher.',
          'A **managed platform** runs your code and handles the machine. **Serverless** goes further and only starts your code when a request arrives. You give up control and get your evenings back.',
        ],
        like: 'renting an empty flat, a serviced one, or a hotel room by the night.',
      },
    ],
    terms: [
      { term: 'VPS', what: 'A virtual machine you rent and fully control.', like: 'An apartment with your own front door.' },
      { term: 'Hypervisor', what: 'The software that splits one real machine into many virtual ones.', like: 'The building’s walls and manager.' },
      { term: 'CPU', what: 'The part that does the work, measured in cores.', like: 'Cooks in the kitchen.' },
      { term: 'RAM', what: 'Fast, temporary memory. It is empty after a restart.', like: 'Counter space.' },
      { term: 'Disk', what: 'Slower, permanent storage. SSDs are the fast kind.', like: 'The pantry.' },
      { term: 'Linux', what: 'The free operating system most servers run.', like: 'The house rules most buildings share.' },
      { term: 'Region', what: 'A place where a provider has data centres.', like: 'Which city your flat is in.' },
      { term: 'Bare metal', what: 'Renting a whole physical machine, with no virtual slices.', like: 'Renting the entire house.' },
      { term: 'Serverless', what: 'You upload a function. The provider runs it when needed and bills per use.', like: 'A taxi instead of a car.' },
      { term: 'IaaS, PaaS, SaaS', what: 'Rent machines, rent a place to run code, or rent finished software.', like: 'Buy ingredients, buy a meal kit, or eat out.' },
    ],
    commands: [
      { cmd: 'free -h', does: 'How much memory is used and left' },
      { cmd: 'df -h', does: 'How full the disks are' },
      { cmd: 'nproc', does: 'How many CPU cores you have' },
      { cmd: 'htop', does: 'A live view of what is using the machine' },
    ],
    quiz: [
      { q: 'What makes a VPS “virtual”?', options: ['It only exists in your browser', 'It is a software slice of a bigger real machine', 'It has no memory'], a: 1, why: 'There is always a physical computer underneath. A hypervisor shares it out.' },
      { q: 'Your app keeps vanishing, and the log says “out of memory”. What ran out?', options: ['Disk', 'RAM', 'CPU'], a: 1, why: 'When RAM is full, Linux kills a process to keep the machine alive.' },
      { q: 'You want a small app online and never want to patch a server. Best fit?', options: ['Bare metal', 'A VPS', 'A managed platform'], a: 2, why: 'With a VPS, updates and security are your job. A managed platform takes that on.' },
    ],
  },
  {
    n: 5,
    slug: 'ssh',
    name: 'SSH',
    title: 'Your hands on a faraway keyboard',
    line: 'Make a key, open the door and control a server from a terminal you can type in right here.',
    color: 'lilac',
    minutes: 9,
    lab: 'Log in to a server',
    steps: [
      {
        title: 'A terminal with a very long cable',
        do: 'Ask the computer who you are.',
        body: [
          'Your VPS has no screen. You control it by typing commands, and **SSH** (secure shell) carries your typing there and the results back, encrypted all the way.',
          'The terminal here is a safe pretend one. Nothing you type can break anything. Press the suggested command, or type it yourself.',
        ],
        like: 'a walkie-talkie to someone sitting at the server, doing exactly what you say.',
      },
      {
        title: 'Make a pair of keys',
        do: 'Make your two keys.',
        body: [
          'You could log in with a password, but passwords get guessed. Instead, make a **key pair**: two matching files. The **private key** stays on your laptop and is never shared. The **public key** can go anywhere.',
          'Run `ssh-keygen -t ed25519`. On a real machine, add a passphrase when it asks.',
        ],
        like: 'making a padlock and its only key. You can hand out padlocks all day.',
      },
      {
        title: 'Fit your lock to the server',
        do: 'Give the server your public key.',
        body: [
          'Now give the server your public key. `ssh-copy-id` adds it to a list on the server called `authorized_keys`: the people allowed in.',
          'This is the last time you need the password.',
        ],
        like: 'fitting your padlock to the server’s door.',
      },
      {
        title: 'Walk in',
        do: 'Log in to the server.',
        body: [
          'Run `ssh deploy@203.0.113.7`. Read it as: log in as the user `deploy`, on the machine at that address.',
          'The server sends a challenge that only your private key can answer. Your laptop signs it, the server checks the signature, and you are in. The key itself never leaves your laptop.',
        ],
      },
      {
        title: 'Look around',
        do: 'Read a file on the server.',
        body: [
          'The prompt has changed: you are now typing on the server. `whoami` says who you are, `ls` lists files, `cat` prints one, `uptime` says how long it has been running.',
          '`exit` brings you home. Always check which prompt you are on before you delete anything.',
        ],
      },
      {
        title: 'Then lock the other doors',
        do: 'Stop the password guessing.',
        body: [
          'A new server on the internet starts getting password guesses within minutes, from bots that try every address.',
          'So: use keys, turn off password login, do not log in as `root`, and keep the system updated. Lose a laptop? Remove its public key from the list and that key is worthless.',
        ],
      },
    ],
    terms: [
      { term: 'SSH', what: 'An encrypted way to control another computer by typing.', like: 'A private walkie-talkie to the server.' },
      { term: 'Shell', what: 'The program that reads your commands and runs them, such as bash or zsh.', like: 'The person at the other end of the walkie-talkie.' },
      { term: 'Private key', what: 'The secret half of a key pair. Never send it to anyone.', like: 'The only key to your padlock.' },
      { term: 'Public key', what: 'The half you can share. Servers use it to check it is really you.', like: 'The padlock.' },
      { term: 'root', what: 'The all-powerful user on a Linux machine.', like: 'The master key. Keep it in the safe.' },
      { term: 'sudo', what: 'Runs one command with root’s powers.', like: 'Borrowing the master key for a single door.' },
      { term: 'SFTP and scp', what: 'Copying files over an SSH connection.', like: 'A parcel through the same private door.' },
      { term: 'Port forwarding', what: 'Reaching a service on the server through your SSH connection.', like: 'A pipe from their tap to your sink.' },
      { term: 'Known hosts', what: 'Your laptop’s list of servers it has met, so it can warn you if one changes.', like: 'Recognising a face.' },
    ],
    commands: [
      { cmd: 'ssh-keygen -t ed25519', does: 'Create a modern key pair' },
      { cmd: 'ssh-copy-id deploy@203.0.113.7', does: 'Put your public key on the server' },
      { cmd: 'ssh deploy@203.0.113.7', does: 'Log in' },
      { cmd: 'scp notes.txt deploy@203.0.113.7:~/', does: 'Copy a file to the server' },
      { cmd: 'ssh -L 5432:localhost:5432 deploy@203.0.113.7', does: 'Reach the server’s database as if it were on your laptop' },
    ],
    quiz: [
      { q: 'Which key do you put on the server?', options: ['The private key', 'The public key', 'Both, to be safe'], a: 1, why: 'The private key never leaves your laptop. If it does, make a new pair.' },
      { q: 'In ssh deploy@203.0.113.7, what is “deploy”?', options: ['The command to run', 'The user you log in as', 'The server’s name'], a: 1, why: 'It reads as user@machine. That user must already exist on the server.' },
      { q: 'You lost your laptop. How do you stop its key working?', options: ['Remove its public key from each server', 'Change your wifi password', 'Restart the server'], a: 0, why: 'A key only opens servers that list its public half in authorized_keys.' },
    ],
  },
  {
    n: 6,
    slug: 'go-live',
    name: 'Go live',
    title: 'Put your app on the internet',
    line: 'Firewall, web server, app: three gates every visitor passes, and the error each one gives.',
    color: 'lime',
    minutes: 8,
    lab: 'Fix a broken site',
    steps: [
      {
        title: 'Get the code running',
        do: 'Visit the site.',
        body: [
          'You are logged in. Fetch your code with `git clone`, install what it needs and start it. The app now listens on a port of its own, say `3000`.',
          'It works on the server, but visitors still cannot reach it. Press **Visit the site** and see where they get stuck.',
        ],
      },
      {
        title: 'Open the right door',
        do: 'Open the door, then visit again.',
        body: [
          'A **firewall** decides which ports the outside world may knock on. Closed ports usually stay silent, so a blocked visitor waits and then sees **timed out**.',
          'Open `80` and `443` for the web and `22` for yourself. Leave your database port closed. It has no business talking to strangers.',
        ],
        like: 'a doorman with a short list.',
      },
      {
        title: 'Put a receptionist in front',
        do: 'Start Nginx, then visit again.',
        body: [
          'A web server such as **Nginx** or **Caddy** answers on 443, handles HTTPS and passes each request to your app. In that job it is called a **reverse proxy**.',
          'If it is off, nobody is at the desk: **connection refused**. If it is on but your app is not, it apologises for you: **502 Bad Gateway**. The error tells you where to look.',
        ],
      },
      {
        title: 'Keep it alive',
        do: 'Crash the app. Then make it come back by itself.',
        body: [
          'Programs crash. If you started yours by hand, it stays down until you notice. A manager such as **systemd** can start it again: put `Restart=on-failure` in its service file. Run `systemctl enable` too, so it also starts after a reboot.',
          'Crash the app with the restarter off. Then switch it on and crash it again.',
        ],
        like: 'someone who picks the plant up every time the cat knocks it over.',
      },
      {
        title: 'Pack it in a container',
        do: 'Make the app run on the server too.',
        body: [
          '“It works on my machine” usually means the machines differ. A **container** packs your app with everything it needs, so it runs the same everywhere. **Docker** is the best known tool.',
          'It is lighter than a virtual machine because containers share the host’s system core. With dozens of containers on many servers, **Kubernetes** can decide what runs where. With one server, you do not need it.',
        ],
        like: 'a shipping container. The crane does not care what is inside.',
      },
      {
        title: 'Let a robot do the deploy',
        do: 'Push something good, then something bad.',
        body: [
          'Copying files by hand works until the night you forget one. With **CI/CD**, every push runs your tests and, if they pass, puts the new version live.',
          'Keep a quick way back to the last version. Calm teams are not the ones that never break things, but the ones that can undo it in a minute.',
        ],
      },
    ],
    terms: [
      { term: 'Firewall', what: 'Rules for which traffic may come in or go out.', like: 'A doorman with a list.' },
      { term: 'Reverse proxy', what: 'A server that takes requests and passes them to your app.', like: 'A receptionist.' },
      { term: 'Nginx', what: 'A popular web server and reverse proxy.', like: 'A very fast receptionist.' },
      { term: 'systemd', what: 'The Linux tool that starts, stops and restarts programs.', like: 'The caretaker.' },
      { term: 'Container', what: 'An app packed with everything it needs to run.', like: 'A shipping container.' },
      { term: 'Docker', what: 'The best known tool for building and running containers.', like: 'The packing machine.' },
      { term: 'Kubernetes', what: 'Runs many containers across many machines.', like: 'The harbour master.' },
      { term: 'CI/CD', what: 'Automatic testing and releasing whenever code changes.', like: 'A conveyor belt with an inspector on it.' },
      { term: 'Environment variable', what: 'A setting handed to the app from outside, such as a database password.', like: 'A sealed note passed to the cook. Never printed in the recipe.' },
      { term: 'Rollback', what: 'Going back to the last version that worked.', like: 'Undo.' },
      { term: 'Infrastructure as code', what: 'Describing servers in files, so they can be rebuilt exactly.', like: 'A recipe instead of a memory.' },
    ],
    commands: [
      { cmd: 'sudo ufw allow 443/tcp', does: 'Open the HTTPS port (allow OpenSSH before enabling ufw)' },
      { cmd: 'sudo systemctl status myapp', does: 'Is the app running, and what did it last say?' },
      { cmd: 'sudo systemctl enable --now myapp', does: 'Start it now and after every reboot' },
      { cmd: 'journalctl -u myapp -f', does: 'Watch its log live' },
      { cmd: 'docker compose up -d', does: 'Start every container described in compose.yaml' },
    ],
    quiz: [
      { q: 'A visitor sees 502 Bad Gateway. Where do you look first?', options: ['Their wifi', 'Your app, behind the web server', 'The domain name'], a: 1, why: 'A 502 means the web server is fine but got no good answer from the app behind it.' },
      { q: 'The browser hangs and then says “timed out”. A likely cause?', options: ['A firewall is silently dropping the request', 'The page has a typo', 'The app returned an error'], a: 0, why: 'Silence usually means something dropped the packets. An error page would mean somebody answered.' },
      { q: 'Should your database port be open to the internet?', options: ['Yes, or the app cannot reach it', 'No, only the app needs it', 'Only at night'], a: 1, why: 'The app reaches the database privately. An open database port invites attacks.' },
    ],
  },
  {
    n: 7,
    slug: 'data',
    name: 'Data',
    title: 'Remember things, and find them again',
    line: 'Tables, indexes and transactions: how a database stays quick and never half-finishes a job.',
    color: 'pink',
    minutes: 8,
    lab: 'Race an index',
    steps: [
      {
        title: 'Why not just a file?',
        do: 'Let two people buy at the same moment.',
        body: [
          'A file is fine until two people save at once, or the power fails halfway through, or there are ten million lines and you want one of them.',
          'A **database** solves those three problems: many users at once, no half-finished writes, and fast finding.',
        ],
      },
      {
        title: 'Rows and columns',
        do: 'Find Asha without any help.',
        body: [
          'A **relational** database keeps data in tables. Each row is one thing, each column is one fact about it. You ask questions in **SQL**: `SELECT * FROM users WHERE email = \'asha@example.com\'`.',
          'Without help, it reads every row, because nothing says where Asha is or that there is only one. Run the search and count.',
        ],
        like: 'a very strict spreadsheet.',
      },
      {
        title: 'An index is a shortcut',
        do: 'Find Asha with an index.',
        body: [
          'An **index** keeps one column sorted, with pointers to the rows. Now each look throws away half of what is left, or more. A million rows take about twenty looks instead of a million.',
          'It is not free. Every write must update the index too, so index what you search by, not everything.',
        ],
        like: 'the index at the back of a book, instead of reading every page.',
      },
      {
        title: 'All of it, or none of it',
        do: 'Crash a payment, and lose nothing.',
        body: [
          'Moving money takes two writes: take 50 from Asha, give 50 to Ben. If the server dies in between, the money is gone.',
          'A **transaction** ties writes together. Either both happen or neither does. Crash the transfer both ways and compare the totals.',
        ],
        like: 'a swap with a stranger. You both let go at the same moment.',
      },
      {
        title: 'Tables or documents?',
        do: 'Look at the same orders both ways.',
        body: [
          '**SQL** databases such as PostgreSQL want you to agree a shape first, and are superb at joining things together. **NoSQL** is a family of other shapes: documents, key and value pairs, graphs.',
          'Not sure? Start with PostgreSQL. It is a safe default that carries most products a very long way.',
        ],
      },
      {
        title: 'Backups you have tested',
        do: 'Lose everything, then get it back.',
        body: [
          'Disks fail, and people run the wrong command. Copy your database automatically, keep a copy somewhere else, and practise restoring it.',
          'A backup you have never restored is a hope, not a backup.',
        ],
      },
    ],
    terms: [
      { term: 'SQL', what: 'The language for asking relational databases questions.', like: 'A very literal librarian’s order form.' },
      { term: 'NoSQL', what: 'Databases that store data in shapes other than tables.', like: 'Folders, labels and maps instead of a spreadsheet.' },
      { term: 'Index', what: 'A sorted shortcut that makes finding rows fast.', like: 'The back of a book.' },
      { term: 'Primary key', what: 'The value that uniquely identifies a row.', like: 'A passport number.' },
      { term: 'Transaction', what: 'A group of changes that all happen, or none do.', like: 'A fair swap.' },
      { term: 'ACID', what: 'Four promises about transactions: complete, valid, separate from each other and permanent.', like: 'The terms on a proper receipt.' },
      { term: 'Join', what: 'Combining rows from two tables that share a value.', like: 'Matching coats to coat check tickets.' },
      { term: 'Migration', what: 'A scripted change to the shape of your tables.', like: 'Renovating while people still live there.' },
      { term: 'ORM', what: 'A library that lets you use database rows as objects in your code.', like: 'An interpreter. Handy, but check what it says.' },
      { term: 'N+1 query', what: 'Running one extra query per item when a single one would do.', like: 'Going to the shop once for every egg.' },
      { term: 'Connection pool', what: 'A set of open database connections that requests share.', like: 'Shopping trolleys. Borrow one, bring it back.' },
    ],
    commands: [
      { cmd: 'CREATE INDEX ON users (email);', does: 'Make searches by email fast' },
      { cmd: 'EXPLAIN ANALYZE SELECT * FROM users WHERE email = \'a@b.co\';', does: 'See how the database actually runs a query' },
      { cmd: 'pg_dump shop > backup.sql', does: 'Save a copy of a PostgreSQL database' },
    ],
    quiz: [
      { q: 'Searching users by email got slower as you grew. First thing to try?', options: ['Buy a bigger server', 'Add an index on email', 'Delete old users'], a: 1, why: 'Without an index, the database reads every row. An index turns that into a handful of looks.' },
      { q: 'Why not index every column?', options: ['Each index slows down writes and takes space', 'Indexes are illegal', 'Only one is allowed'], a: 0, why: 'Every insert or update has to maintain every index.' },
      { q: 'A transfer crashes after taking the money but before giving it. With a transaction…', options: ['the money is lost', 'the money is doubled', 'everything goes back to how it was'], a: 2, why: 'That is called a rollback. The half-finished change never happened.' },
    ],
  },
  {
    n: 8,
    slug: 'cache',
    name: 'Cache',
    title: 'Do the work once, keep the answer',
    line: 'The cheapest speed-up there is, and the oldest bug in the book.',
    color: 'sky',
    minutes: 7,
    lab: 'Stock the shelf',
    steps: [
      {
        title: 'The same question, again and again',
        do: 'Ask for the mug three times.',
        body: [
          'Ten thousand people open the home page and your server builds the same page ten thousand times. That is a lot of work for one answer.',
          'A **cache** keeps a recent answer somewhere quick to reach. **Redis** is a popular one. It holds data in memory, so replies take around a millisecond.',
        ],
        like: 'keeping the milk in the fridge instead of walking to the shop for every cup of tea.',
      },
      {
        title: 'Hit or miss',
        do: 'Ask for the mug twice. Watch the time.',
        body: [
          'If the answer is on the shelf, that is a **hit**: quick. If not, it is a **miss**: go to the database, bring it back and leave a copy on the shelf.',
          'Ask for the mug. Then ask again, and watch the time.',
        ],
      },
      {
        title: 'The shelf is small',
        do: 'Ask for one more thing. What falls off?',
        body: [
          'Memory costs more than disk, so a cache cannot hold everything. When it is full, something has to go.',
          'The usual rule is **LRU**: least recently used. Whatever nobody has asked for in the longest time makes room. Here the shelf is full. Ask for a book, and see what falls off.',
        ],
      },
      {
        title: 'Stale milk',
        do: 'Change a price, then fix the old copy.',
        body: [
          'Change a price in the database and the shelf still has the old one. Customers now see something that is not true.',
          'Two fixes: give each copy an expiry time (**TTL**), or remove the copy whenever the original changes. Deciding when to throw things away is the hard part of caching.',
        ],
      },
      {
        title: 'Shelves all over the world',
        do: 'Get the picture from both places.',
        body: [
          'A **CDN** is a cache with branches in many cities. It keeps copies of your images, styles and pages near your visitors, so most requests never reach your server.',
          'Your browser has a shelf too. That is why the second visit to a site feels quicker, and why “have you tried a hard refresh?” works.',
        ],
        like: 'a chain of corner shops, instead of one warehouse in the capital.',
      },
    ],
    terms: [
      { term: 'Cache', what: 'A small, fast store of recent answers.', like: 'The fridge.' },
      { term: 'Hit rate', what: 'The share of requests the cache could answer.', like: 'How often the milk was already in.' },
      { term: 'LRU', what: 'When full, drop whatever was used longest ago.', like: 'Clearing out the back of the fridge.' },
      { term: 'Invalidation', what: 'Removing a stored copy because the original changed.', like: 'Throwing out the old menu.' },
      { term: 'CDN', what: 'Caches in many cities that serve your files from nearby.', like: 'Corner shops.' },
      { term: 'Redis', what: 'A popular in-memory store, often used as a cache.', like: 'A very quick notepad.' },
      { term: 'Cache stampede', what: 'A popular copy expires and everyone hits the database at once.', like: 'The shop opening on sale day.' },
      { term: 'Write-through', what: 'Updating the cache and the database together on every write.', like: 'Changing the shelf label and the price list at the same time.' },
      { term: 'Eviction', what: 'Removing something from a cache to make space.', like: 'One in, one out.' },
    ],
    commands: [
      { cmd: 'curl -I https://example.com/logo.png', does: 'Look for cache-control and age in the reply' },
      { cmd: 'redis-cli SET price:hat 12 EX 60', does: 'Store a value that expires after 60 seconds' },
      { cmd: 'redis-cli TTL price:hat', does: 'Ask how long it has left' },
    ],
    quiz: [
      { q: 'You changed a price, and some shoppers still see the old one. Likely cause?', options: ['The database refused the change', 'A cached copy has not expired', 'They are on Linux'], a: 1, why: 'The database is right and the copy is old. Remove the copy when you change the original.' },
      { q: 'Which is the worst thing to cache for everyone?', options: ['The logo', 'A blog post', 'Somebody’s bank balance'], a: 2, why: 'It is private and must be correct. Shared caches suit things that are the same for everyone.' },
      { q: 'What does a CDN mainly shorten?', options: ['The distance to your visitors', 'Your code', 'Your domain name'], a: 0, why: 'Copies sit in many cities, so data travels less far.' },
    ],
  },
  {
    n: 9,
    slug: 'scale',
    name: 'Scale',
    title: 'When one server is not enough',
    line: 'Send live traffic at a row of servers, crash some, and keep the site up.',
    color: 'orange',
    minutes: 8,
    lab: 'Crash a server',
    steps: [
      {
        title: 'Bigger, or more?',
        do: 'Your server is full. Help it.',
        body: [
          'Your server is full. You can get a bigger one, called **vertical scaling**. It is simple, and often right. But there is a biggest size, and there is still only one of it.',
          'Or you can get more of them: **horizontal scaling**. The ceiling is much higher, and when one dies the others carry on.',
        ],
        like: 'a faster cashier, or more tills.',
      },
      {
        title: 'Someone has to share out the work',
        do: 'Add servers until nothing is dropped.',
        body: [
          'With several servers, visitors need one front door. A **load balancer** takes every request and picks a server for it.',
          'Here one server gets too much work, so requests are dropped. Add servers until that stops.',
        ],
        like: 'the person in the airport queue pointing people to free desks.',
      },
      {
        title: 'Notice when one dies',
        do: 'Press a server to crash it.',
        body: [
          'The balancer keeps asking each server, “are you all right?” That is a **health check**. A server that stops answering gets no more visitors.',
          'Crash one and watch closely. For a moment, before the check notices, requests still go to the dead server and fail.',
        ],
      },
      {
        title: 'Taking turns is not always fair',
        do: 'Server B is slow. Share the work better.',
        body: [
          '**Round robin** gives each server the next request in turn. Fine, unless one is slower. Here, server B is an old machine with half the power.',
          '**Least connections** sends each request to whoever is least busy. Try both.',
        ],
      },
      {
        title: 'Servers should forget',
        do: 'Find out why the basket is empty.',
        body: [
          'If server A remembers your shopping basket and the next request goes to server C, the basket is empty. So keep nothing important on the server itself.',
          'Put it in a shared database or cache. Servers that hold no memory of you are **stateless**. You can add, remove or crash them freely.',
        ],
      },
      {
        title: 'The database is next',
        do: 'Give the database some help.',
        body: [
          'Now all those servers lean on one database. Most apps read far more than they write, so add **replicas**: copies that answer reads.',
          'When writes outgrow one machine, split the data: customers A to M here, N to Z there. That is **sharding**. It works, but it makes everything harder, so do it last.',
        ],
      },
    ],
    terms: [
      { term: 'Load balancer', what: 'Shares requests between servers.', like: 'The person pointing to the free desk.' },
      { term: 'Vertical scaling', what: 'Using a bigger machine.', like: 'A faster cashier.' },
      { term: 'Horizontal scaling', what: 'Using more machines.', like: 'More tills.' },
      { term: 'Autoscaling', what: 'Adding and removing servers as traffic changes.', like: 'Opening tills when the queue grows.' },
      { term: 'Health check', what: 'A regular test that a server still answers.', like: 'A nurse on their rounds.' },
      { term: 'Stateless', what: 'A server that keeps nothing about you between requests.', like: 'A till, not a personal shopper.' },
      { term: 'Replica', what: 'A copy of a database that answers reads.', like: 'Extra copies of a library book.' },
      { term: 'Replication lag', what: 'The delay before a copy catches up with the original.', like: 'News reaching the next village.' },
      { term: 'Sharding', what: 'Splitting data across several databases.', like: 'Encyclopedia volumes, A to C, D to F.' },
      { term: 'Failover', what: 'Switching to a standby when the main one dies.', like: 'The understudy going on stage.' },
      { term: 'Single point of failure', what: 'One part that takes everything down with it.', like: 'The only bridge into town.' },
    ],
    quiz: [
      { q: 'What can several small servers do that one huge one cannot?', options: ['Survive losing one', 'Run Linux', 'Use HTTPS'], a: 0, why: 'Redundancy is the big win. With one machine, its bad day is everybody’s bad day.' },
      { q: 'Users keep getting logged out at random after you added a second server. Why?', options: ['Logins are stored on one server’s own memory', 'The load balancer is rude', 'Cookies expired worldwide'], a: 0, why: 'Move sessions to a shared store so any server can recognise the user.' },
      { q: 'Your app reads a lot and writes little, and the database is struggling. Try first:', options: ['Sharding', 'Read replicas or a cache', 'A new programming language'], a: 1, why: 'Both take reads off the main database with far less upheaval than sharding.' },
    ],
  },
  {
    n: 10,
    slug: 'design',
    name: 'Design',
    title: 'Put it all together',
    line: 'Design a link shortener, then grow it from a thousand people to ten million.',
    color: 'yellow',
    minutes: 10,
    lab: 'Grow to ten million',
    steps: [
      {
        title: 'Ask before you draw',
        do: 'What do you ask first?',
        body: [
          '**System design** means choosing the parts and how they fit together. Start with questions. What must it do? Shorten a link, follow a link, count clicks. How many people? What happens if it is down for a minute?',
          'Half of a good design is knowing what you are not building.',
        ],
        like: 'an architect asking how many people will live in the house.',
      },
      {
        title: 'Do the sums on a napkin',
        do: 'Ten million a day. How many is that a second?',
        body: [
          'A million people following ten links a day is ten million requests. A day has 86,400 seconds, so that is about 116 a second. Busy hours are higher: say five times, or 580.',
          'Rough is fine. You want to know if this is a one server problem or a hundred server problem.',
        ],
      },
      {
        title: 'Start with one box',
        do: 'Bring more people until something turns red.',
        body: [
          'One server, one database. It is easy to understand and easy to fix, and it is enough for more products than people admit.',
          'Bring more people, and wait for something to turn red.',
        ],
      },
      {
        title: 'Fix the thing that is actually full',
        do: 'Fix the part that is full.',
        body: [
          'The part closest to its limit is the **bottleneck**. Making anything else faster changes nothing. Find it, fix it, look again. A new one will appear.',
          'You know the moves by now. App full? Add servers. Too many reads? Cache or replicas. Far away or repeated? CDN.',
        ],
        like: 'a chain. Strengthen any link except the weakest and it still snaps in the same place.',
      },
      {
        title: 'Put slow work in a queue',
        do: 'Save the database.',
        body: [
          'Every followed link also records a click. Nobody needs to wait for that. Drop it in a **queue** and a **worker** writes them in batches a moment later.',
          'Queues soak up bursts and let parts fail without taking the rest down. Emails, video processing and reports belong there too.',
        ],
        like: 'a post box. You drop the letter in and walk away.',
      },
      {
        title: 'Every choice costs something',
        do: 'What should your app do?',
        body: [
          'Copies of data can disagree for a moment. When the link between them breaks, you must choose: refuse to answer, or risk a slightly old one. That is the heart of the **CAP theorem**. Seat booking refuses, so nobody sells the same seat twice. A like counter does not mind.',
          'So a good answer sounds like “I chose this because, and it costs us that”. There is no perfect design, only one that suits the job.',
        ],
      },
      {
        title: 'Watch it run',
        do: 'Ten million people! Help whatever is red.',
        body: [
          'You cannot fix what you cannot see. Keep **logs** (what happened), **metrics** (how much, how fast) and **traces** (one request’s whole journey).',
          'Raise an alarm when users are hurting, not whenever a graph twitches. Now take it to ten million.',
        ],
      },
    ],
    terms: [
      { term: 'Bottleneck', what: 'The part that limits everything else.', like: 'The narrowest bit of the bottle.' },
      { term: 'Queue', what: 'A waiting line for work that can be done later.', like: 'A post box.' },
      { term: 'Worker', what: 'A program that takes jobs from a queue and does them.', like: 'The postal worker.' },
      { term: 'Kafka', what: 'A log of events that many programs can read at their own speed.', like: 'A shared diary. Anyone may read it, nobody edits it, and the oldest pages are cleared out.' },
      { term: 'CAP theorem', what: 'When the network splits, choose between always answering and always being up to date.', like: 'A shop with its phone line cut. Guess the stock, or close.' },
      { term: 'Eventual consistency', what: 'Copies may differ briefly, then agree.', like: 'Gossip. Everybody hears in the end.' },
      { term: 'Rate limiting', what: 'Capping how many requests one caller may make.', like: 'Two per customer.' },
      { term: 'Idempotent', what: 'Doing it twice has the same effect as doing it once.', like: 'Pressing a lift button again.' },
      { term: 'Microservices', what: 'Splitting an app into small services that run separately.', like: 'Food stalls instead of one restaurant.' },
      { term: 'Monolith', what: 'One app that does everything. A good place to start.', like: 'One restaurant with one kitchen.' },
      { term: 'Observability', what: 'Understanding a system from its logs, metrics and traces.', like: 'The dashboard in a car.' },
      { term: 'SLA and SLO', what: 'The reliability you promise customers, and the target you hold yourself to.', like: 'The delivery guarantee, and the earlier time you really aim for.' },
      { term: 'Webhook', what: 'One system calling another when something happens.', like: '“Don’t call us, we’ll call you.”' },
      { term: 'WebSocket', what: 'A connection that stays open so both sides can talk at any time.', like: 'A phone call instead of letters.' },
    ],
    quiz: [
      { q: 'The database is at 98% and the app servers at 20%. You add app servers. What happens?', options: ['It gets faster', 'Nothing much. The database is still the limit', 'The database shrinks'], a: 1, why: 'Only relieving the bottleneck helps. More app servers may even push the database harder.' },
      { q: 'Which job belongs in a queue?', options: ['Checking a password at login', 'Sending a welcome email', 'Loading the page someone asked for'], a: 1, why: 'Nobody is waiting for the email. The other two block the user until they finish.' },
      { q: 'What should you do first in a system design interview?', options: ['Draw Kafka', 'Ask what it must do and for how many', 'Pick a programming language'], a: 1, why: 'The requirements decide everything that follows.' },
    ],
  },
]

export const bySlug = (s?: string) => hops.find((h) => h.slug === s)

export type GlossaryEntry = Term & { hop: Hop }
export const glossary: GlossaryEntry[] = hops
  .flatMap((hop) => hop.terms.map((t) => ({ ...t, hop })))
  .sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }))
