/** Seven mysteries at Moonwell, a school of magic: the missing stars (chapters 1 to 22), the knocking in the walls (23 to 27),
    the dots under the picture (28 to 33), the bowl too many (34 to 38),
    the half map (39 to 42), the clock that ran late (43 to 47) and the book that always answers (48 to 54).
    The school, its people and its magic are our own. Do not borrow names, places or details from existing books or films.
    Each chapter is also one topic. Keep this file free of imports, so the tests can load it. */
export type Mood = 'ok' | 'yay' | 'sad' | 'sleep'
export type Place = 'town' | 'lake' | 'meadow' | 'shore' | 'yard' | 'study' | 'hall'
export type Time = 'dusk' | 'night' | 'dawn'
export type Person = 'mira' | 'tobin' | 'juno' | 'rafe' | 'alder' | 'hazel' | 'linden' | 'orla' | 'button' | 'grim' | 'vera' | 'nell' | 'willa' | 'guest1' | 'guest2'
export type Art = Person | 'letter' | 'house' | 'castle' | 'sign' | 'tower' | 'room' | 'door' | 'lamp' | 'scroll' | 'star' | 'long' | 'strip' | 'splash' | 'quill' | 'lock' | 'key' | 'chest' | 'gate' | 'clock' | 'bell' | 'book' | 'basket' | 'gem' | 'coin' | 'scales' | 'lantern' | 'page' | 'frame' | 'hook' | 'cloak' | 'tree' | 'tome' | 'pot' | 'soup' | 'plate' | 'card' | 'hatch' | 'menu' | 'mill' | 'badge' | 'snap' | 'rail' | 'fork' | 'spark' | 'table' | 'shelf' | 'cake' | 'bowl' | 'cell' | 'block' | 'wall' | 'stamp' | 'dots' | 'sack' | 'paths' | 'lines' | 'spoon' | 'ladder'
type More = {
  /** lift off the ground */ y?: number
  m?: Mood
  /** text drawn on it */ t?: string
  /** carried on top */ has?: Art
  hasT?: string
  /** faded: out of the game */ off?: boolean
}
/** x is the middle, s the width. The stage is 100 wide. */
export type Thing = { id: string; art: Art; x: number; s: number } & More
export type Scene = {
  place: Place
  time?: Time
  /** the stars are gone */ dark?: boolean
  /** the storyteller */ say: string
  /** one character speaks: [who, words] */ talk?: [id: string, words: string]
  do: string
  things: Thing[]
  /** what turns the page */ tap: string | string[]
  /** what to say when a likely wrong thing is tapped */ oops?: Record<string, string>
}
export type Word = { art: Art; m?: Mood; t?: string; here: string; word: string; real: string }
export type Story = {
  slug: string
  /** what developers call it */ topic: string
  /** what it is, in one plain sentence */ what: string
  /** why a developer needs it */ why: string
  title: string
  /** the idea, as a plain question */ ask: string
  color: string
  /** the scene shown on its card */ cover: number
  scenes: Scene[]
  /** makes you want the next chapter */ then: string
  words: Word[]
}

const a = (id: string, art: Art, x: number, s: number, o: More = {}): Thing => ({ id, art, x, s, ...o })
const who = (id: Person, size: number) => (x: number, o: More = {}, s = size) => a(id, id, x, s, o)
const mira = who('mira', 17), tobin = who('tobin', 17), juno = who('juno', 17), rafe = who('rafe', 17)
const alder = who('alder', 16), button = who('button', 16)
const letter = (x: number, y = 8, o: More = {}) => a('letter', 'letter', x, 17, { y, ...o })

const weights = [1, 2, 4, 6, 7]
const load = (hand: number[], off: number[]) => [
  a('scales', 'scales', 50, 24, { y: 19, t: '10' }),
  ...weights.map((n, i) => a(`g${n}`, 'gem', 14 + i * 18, 13, { t: String(n), y: hand.includes(n) ? 6 : 0, off: off.includes(n) })),
]
const glow = [2, 1, 4, 3, 5, 1]
const lights = (from: number) => [
  a('frame', 'frame', 29 + from * 14, 44, { y: 7 }),
  ...glow.map((n, i) => a(`l${i}`, 'lantern', 15 + i * 14, 11, { t: String(n), y: 10, off: i < from })),
]
const nums = [2, 4, 5, 7, 9, 11, 14]
const pages = (open: number[], off: number[]) => nums.map((n, i) => a(`p${i}`, 'page', 14 + i * 12, 11, { off: off.includes(i), ...(open.includes(i) && { m: 'yay' as const, t: String(n) }) }))
const notMiddle = (ids: number[]) => Object.fromEntries(ids.map((i) => [`p${i}`, 'You could. But the middle page tells us the most.']))

const hooks = (full: number[] = []) => [3, 4, 5, 6, 7, 8].map((n, i) => a(`h${n}`, 'hook', 13 + i * 14.8, 12, { t: String(n), y: 23, ...(full.includes(n) && { m: 'yay' as const }) }))
const count = 'Count with him: T, o, b, i, n.'
/** Seven books on a tree that hangs from the ceiling. The ones ruled out are faded. */
const spots: [number, number, number][] = [[8, 50, 29], [4, 32, 15.5], [12, 68, 15.5], [2, 23, 2], [6, 41, 2], [10, 59, 2], [14, 77, 2]]
const books = (off: number[] = []) => [a('tree', 'tree', 50, 66, { y: 5 }), ...spots.map(([n, x, y]) => a(`t${n}`, 'tome', x, 10, { y, t: String(n), off: off.includes(n) }))]
const pile = (art: Art, words: string[], x: number) => words.map((t, i) => a(`p${i}`, art, x, 30, { t, y: i * 9.4 }))
/** Saved versions in a row. */
const saves = (n: number, broken?: number, from = 1) => [a('rail', 'rail', 28 + (n - 1) * 7, (n - 1) * 14, { y: 16 }), ...Array.from({ length: n }, (_, i) => a(`c${i + from}`, 'snap', 28 + i * 14, 12, { t: String(i + from), y: 10, ...(broken === i + from && { m: 'sad' as const }) }))]

/** The wall that paints itself. Nothing on it yet, a `plan` of boxes, painted (yay), or stuck (sad). */
const wall = (x: number, o: More = {}, s = 46) => a('wall', 'wall', x, s, { y: 1, ...o })
const lampAt = (id: string) => (x: number, o: More = {}) => a(id, 'lantern', x, 12, o)
const lamp1 = lampAt('l1'), lamp2 = lampAt('l2'), lamp3 = lampAt('l3')

/** Six rooms with corridors. A lit lamp shows how many corridors away its room is. */
const lamps = (far: number[]) => [a('paths', 'paths', 50, 72, { y: 9 }), ...[[14, 14], [38, 27], [38, 2], [62, 27], [62, 2], [86, 14]].map(([x, y], i) => a(`r${i}`, 'lantern', x, 11, { y, ...(far[i] === undefined ? { m: 'sad' as const } : { t: String(far[i]) }) }))]
/** Letters in a pyramid. Below letter i hang 2i + 1 and 2i + 2. */
const post = (n: number[]) => [a('lines', 'lines', 50, 72, { y: 6 }), ...n.map((t, i) => a(`e${i}`, 'letter', [50, 27, 73, 14, 38, 62, 86][i], 18, { y: [31, 17, 17, 2, 2, 2, 2][i], t: String(t) }))]
/** Five stairs. Those with a known total are yellow, the others show their price. */
const stairs = (done: number[]) => [3, 1, 4, 1, 5].map((n, i) => a(`s${i}`, 'block', 12 + i * 19, 18, { y: i * 7, ...(done[i] === undefined ? { t: `pay ${n}` } : { t: String(done[i]), m: 'yay' as const }) }))

/** The menu: every topic, in the order that makes sense to learn them. Same order as the tale. */
export const groups: { name: string; line: string; slugs: string[] }[] = [
  { name: 'How the web works', line: 'What happens between a click and a page.', slugs: ['request', 'network', 'names-and-locks', 'apis'] },
  { name: 'Put it on a server', line: 'Rent a computer, log in, open to the world.', slugs: ['vps', 'ssh', 'go-live'] },
  { name: 'Data and logins', line: 'Remember things, find them fast, keep them safe.', slugs: ['data', 'cache', 'logins', 'jwt', 'oauth', 'web-attacks'] },
  { name: 'Data structures and algorithms', line: 'The shapes and tricks that interviews ask about.', slugs: ['hash-maps', 'stacks-queues', 'trees', 'binary-search', 'sliding-window', 'two-pointers'] },
  { name: 'Build it for real', line: 'Many users, many parts, many people.', slugs: ['scale', 'design', 'git'] },
  { name: 'When it grows', line: 'The big choices, and how to keep code easy to change.', slugs: ['sql-nosql', 'message-queues', 'rate-limiting', 'microservices', 'solid'] },
  { name: 'Frontend', line: 'The part that people see and touch.', slugs: ['browser', 'event-loop', 'components', 'web-performance', 'accessibility', 'testing'] },
  { name: 'Ask a database', line: 'SQL and MongoDB. You write real queries, right on the page.', slugs: ['sql-joins', 'sql-grouping', 'sql-indexes', 'mongodb', 'mongodb-aggregation'] },
  { name: 'Harder algorithms', line: 'Maps, piles, tables and dead ends. Solve them in Python, right on the page.', slugs: ['graphs', 'heaps', 'dynamic-programming', 'backtracking'] },
  { name: 'Many things at once', line: 'Threads, locks and async. The mistakes here are real, and you fix them on the page.', slugs: ['concurrency', 'threads', 'race-conditions', 'deadlocks', 'async-python'] },
  { name: 'Working with AI', line: 'What is inside, how to build with it, and how to know if it is any good.', slugs: ['llm', 'tokens', 'embeddings', 'vector-databases', 'rag', 'agents', 'ai-quality'] },
]

export const stories: Story[] = [
  {
    slug: 'request', topic: 'Requests and responses', color: 'yellow', cover: 1,
    what: 'A request is a question one computer sends to another. The answer that comes back is the response.',
    why: 'Every page, login and button on the web works this way. When something breaks, you look here first.',
    title: 'The letter that flew', ask: 'What happens when you open a page?',
    scenes: [
      { place: 'town', time: 'dusk', say: 'On an ordinary street lived a girl called Mira. And Mira had a question.', talk: ['mira', 'Is magic real?'], do: 'Tap Mira.', tap: 'mira', things: [mira(27), a('house', 'house', 72, 32)] },
      { place: 'town', time: 'dusk', say: 'She wrote it down and folded the paper. And then the letter grew wings!', talk: ['mira', 'Oh! Where are you going?'], do: 'Tap the letter.', tap: 'letter', things: [mira(20), letter(50, 14), a('house', 'house', 81, 28)] },
      { place: 'meadow', time: 'night', say: 'Over the hills it flew, to Moonwell, the hidden school of magic.', do: 'Help it fly. Tap the letter.', tap: 'letter', things: [letter(28, 22), a('castle', 'castle', 69, 40)] },
      { place: 'study', time: 'night', say: 'There sat Professor Alder, the head of the school. She could answer nearly anything.', talk: ['alder', 'A question? Let me see.'], do: 'Tap the professor.', tap: 'alder', things: [letter(26, 14), alder(60)] },
      { place: 'study', time: 'night', say: 'She smiled, and picked up her pen to write back.', do: 'Tap the pen.', tap: 'quill', things: [letter(18), alder(46), a('quill', 'quill', 76, 16)] },
      { place: 'town', time: 'night', say: 'The answer came that same night. It said: “Yes. Come and see.”', talk: ['mira', 'Magic is real!'], do: 'Tap Mira.', tap: 'mira', things: [mira(26, { m: 'yay' }), a('scroll', 'scroll', 50, 16), a('house', 'house', 80, 28)] },
    ],
    then: 'But the rest of the answer was much, much longer…',
    words: [
      { art: 'letter', here: 'Mira’s letter', word: 'request', real: 'When you open a page, your computer asks another computer for it.' },
      { art: 'alder', here: 'Professor Alder', word: 'server', real: 'A computer that waits for questions and answers them.' },
      { art: 'scroll', here: 'The answer', word: 'response', real: 'The page, picture or message that comes back.' },
    ],
  },
  {
    slug: 'network', topic: 'Networking and TCP', color: 'sky', cover: 1,
    what: 'A network moves data in small numbered pieces, called packets. TCP makes sure that all of them arrive.',
    why: 'It explains slow pages, dropped calls and timeouts. It also comes up in nearly every interview.',
    title: 'The book in three parts', ask: 'How do big things travel?',
    scenes: [
      { place: 'study', time: 'night', say: 'New pupils get the big book of rules. But no letter could carry it.', talk: ['alder', 'Far too heavy!'], do: 'Tap the book to cut it.', tap: 'long', things: [alder(18), a('long', 'long', 54, 32), letter(84, 8, { m: 'sad' })] },
      { place: 'study', time: 'night', say: 'So she cut it into three parts, and gave each part a number.', do: 'Tap a letter to set off.', tap: ['l1', 'l2', 'l3'], things: [alder(15), a('l1', 'letter', 41, 18, { y: 10, t: '1' }), a('l2', 'letter', 62, 18, { y: 10, t: '2' }), a('l3', 'letter', 83, 18, { y: 10, t: '3' })] },
      { place: 'lake', time: 'night', say: 'Halfway there, a storm came. The second letter fell into the lake.', do: 'Tap the wet letter.', tap: 'l2', things: [a('l1', 'letter', 18, 18, { y: 18, t: '1' }), a('splash', 'splash', 50, 24), a('l2', 'letter', 50, 18, { y: 5, t: '2', m: 'sad' }), a('l3', 'letter', 83, 18, { y: 18, t: '3' })] },
      { place: 'town', time: 'night', say: 'Mira counted the parts. One. Three. But where was two?', talk: ['mira', 'Please send number 2 again!'], do: 'Tap Mira.', tap: 'mira', things: [mira(18), a('one', 'strip', 46, 14, { t: '1' }), a('three', 'strip', 80, 14, { t: '3' })] },
      { place: 'town', time: 'night', say: 'Professor Alder still had a copy. So a new number 2 came flying.', talk: ['mira', 'There it is!'], do: 'Tap the letter.', tap: 'l2', things: [mira(18), a('one', 'strip', 44, 14, { t: '1' }), a('l2', 'letter', 63, 18, { y: 13, t: '2' }), a('three', 'strip', 82, 14, { t: '3' })] },
      { place: 'town', time: 'night', say: 'One, two, three. The book was whole. And on the last page was a ticket!', do: 'Tap the book.', tap: 'long', things: [mira(22, { m: 'yay' }), a('long', 'long', 62, 38)] },
    ],
    then: 'Mira packed her bag. But nobody had told her the way…',
    words: [
      { art: 'letter', t: '2', here: 'One small part', word: 'packet', real: 'Everything you send is cut into little pieces first.' },
      { art: 'mira', here: 'Counting, and asking again', word: 'TCP', real: 'The rule that says: count the pieces, and send lost ones again.' },
    ],
  },
  {
    slug: 'names-and-locks', topic: 'DNS and HTTPS', color: 'pink', cover: 3,
    what: 'DNS turns a name like example.com into a number. HTTPS locks what you send, so nobody can read it on the way.',
    why: 'You need both to put a site online. When a new domain does not work, it is often DNS.',
    title: 'The boy in the dark cloak', ask: 'How do you find a place and keep a secret?',
    scenes: [
      { place: 'town', time: 'dusk', say: 'Mira knew the name of the school. But a name does not tell you the way.', talk: ['mira', 'Where is Moonwell?'], do: 'Tap Mira.', tap: 'mira', things: [mira(28), a('sign', 'sign', 66, 24, { t: '?' })] },
      { place: 'study', time: 'dusk', say: 'So she asked Orla, the map keeper. Orla knows the number of every place there is.', talk: ['orla', 'Moonwell? That is number 7.'], do: 'Tap Orla.', tap: 'orla', things: [mira(20), a('orla', 'orla', 50, 18), a('sign', 'sign', 80, 20, { t: '7' })] },
      { place: 'town', time: 'night', say: 'On the way, Mira wrote to the professor. But somebody was watching her letter.', talk: ['rafe', 'What does it say?'], do: 'Hide the letter. Tap the box.', tap: 'chest', things: [mira(16), letter(38, 10), a('chest', 'chest', 59, 14), rafe(83)] },
      { place: 'meadow', time: 'night', say: 'She put it in a locked box. The boy shook it, but could not read a word.', talk: ['rafe', 'That is not fair!'], do: 'Tap the boy in the dark cloak.', tap: 'rafe', things: [a('castle', 'castle', 24, 26), a('chest', 'chest', 50, 16), rafe(74, { m: 'sad' })] },
      { place: 'study', time: 'night', say: 'Only Professor Alder could open the box. Click! The secret was safe.', talk: ['alder', 'Clever girl!'], do: 'Tap the professor.', tap: 'alder', things: [a('chest', 'chest', 32, 17), alder(62, { m: 'yay' })] },
    ],
    then: 'Mira walked through the gates of Moonwell. And she was very, very hungry…',
    words: [
      { art: 'orla', here: 'Orla, the map keeper', word: 'DNS', real: 'It turns a name, like example.com, into a number.' },
      { art: 'sign', t: '7', here: 'Number 7', word: 'IP address', real: 'The number that says where a computer is.' },
      { art: 'chest', here: 'The locked box', word: 'HTTPS', real: 'It scrambles what you send, so nobody on the way can read it.' },
    ],
  },
  {
    slug: 'apis', topic: 'APIs', color: 'lime', cover: 3,
    what: 'An API is the list of things one program lets another program ask for.',
    why: 'Your frontend talks to your backend through one. So does every payment, map and login you add.',
    title: 'The hatch in the wall', ask: 'How do two programs talk to each other?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'At supper Mira met Tobin. But no pupil may ever go into the kitchen.', talk: ['mira', 'Then how do we ask?'], do: 'Knock on the hatch. Tap it.', tap: 'hatch', things: [mira(14), tobin(34), a('hatch', 'hatch', 72, 36, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'Next to it hung a menu. It says what you can ask for, and how to ask.', do: 'Tap the menu.', tap: 'menu', things: [tobin(16), a('menu', 'menu', 46, 21, { y: 1 }), a('hatch', 'hatch', 80, 32, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'Tobin asked for dragon pie. His note flew to the hatch, and came right back.', talk: ['tobin', 'Not on the menu? Oh.'], do: 'Look again. Tap the menu.', tap: 'menu', things: [tobin(15, { m: 'sad' }), a('menu', 'menu', 41, 19, { y: 1 }), letter(63, 8, { m: 'sad' }), a('hatch', 'hatch', 85, 25, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'So he asked for soup, please, for one. This time the hatch flew open!', talk: ['tobin', 'It worked!'], do: 'Tap the soup.', tap: 'soup', things: [tobin(18, { m: 'yay' }), a('soup', 'soup', 47, 17), a('hatch', 'hatch', 79, 33, { y: 4, m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'The next day there was a new cook, and a new oven. But the menu was the same.', talk: ['mira', 'I did not even notice!'], do: 'Tap Mira.', tap: 'mira', things: [mira(20), a('menu', 'menu', 48, 19, { y: 1 }), a('hatch', 'hatch', 80, 30, { y: 4, m: 'yay' })] },
    ],
    then: 'That night a cold wind blew around the school. And one light went out…',
    words: [
      { art: 'menu', here: 'The menu', word: 'API', real: 'The list of things you may ask a program for, and how.' },
      { art: 'letter', here: 'Tobin’s note', word: 'API call', real: 'One question sent to that program, and its answer.' },
      { art: 'hatch', here: 'You never see the kitchen', word: 'implementation', real: 'How it works inside. It can change, if the menu stays the same.' },
    ],
  },
  {
    slug: 'vps', topic: 'Servers and VPS', color: 'orange', cover: 2,
    what: 'A server is a computer that never sleeps. A VPS is your own rented part of a big one.',
    why: 'Your laptop closes, moves and loses wifi. Your app needs a home that is always there.',
    title: 'The tower that never sleeps', ask: 'Where does a website live?',
    scenes: [
      { place: 'study', time: 'night', say: 'Professor Alder answers letters all night long. Then the wind blew out her lamp.', talk: ['alder', 'No light, no answers.'], do: 'Tap the lamp.', tap: 'lamp', things: [alder(32, { m: 'sad' }), a('lamp', 'lamp', 66, 17, { m: 'sad' })] },
      { place: 'hall', time: 'night', say: 'Down in the hall, Mira was waiting for an answer. She waited, and waited.', talk: ['mira', 'Is anybody there?'], do: 'Tap Mira.', tap: 'mira', things: [mira(36, { m: 'sad' }), tobin(66, { m: 'sleep' })] },
      { place: 'shore', time: 'night', say: 'So the professor went to the Star Tower. It is full of rooms, and its light never goes out.', do: 'Tap the tower.', tap: 'tower', things: [alder(28), a('tower', 'tower', 68, 23)] },
      { place: 'shore', time: 'night', say: 'She rented one small room, with her own door and her own lamp.', talk: ['alder', 'Just right for me.'], do: 'Tap the room.', tap: 'room', things: [alder(24, { m: 'yay' }), a('room', 'room', 66, 34)] },
      { place: 'shore', time: 'night', say: 'And when more letters came, she simply took a bigger one.', do: 'Tap the big room.', tap: 'room', things: [alder(18, { m: 'yay' }), a('room', 'room', 65, 46, { m: 'yay' })] },
    ],
    then: 'There was just one problem. The tower was on the far side of the lake…',
    words: [
      { art: 'tower', here: 'The Star Tower', word: 'data centre', real: 'A building full of computers that are always on.' },
      { art: 'room', here: 'One rented room', word: 'VPS', real: 'Your own part of a big computer. You rent it by the month.' },
      { art: 'room', m: 'yay', here: 'A bigger room', word: 'more CPU and memory', real: 'More power, so it can do more at the same time.' },
    ],
  },
  {
    slug: 'ssh', topic: 'SSH', color: 'lilac', cover: 2,
    what: 'SSH is a safe way to type commands on a computer that is far away.',
    why: 'It is how you log in to a server, look at its files and fix it. Git uses it too.',
    title: 'The key that fits one door', ask: 'How do you use a computer far away?',
    scenes: [
      { place: 'shore', time: 'dusk', say: 'Professor Alder was one hundred and nine years old. And the tower was a long, long walk.', talk: ['alder', 'Oh, my poor old legs.'], do: 'Tap the professor.', tap: 'alder', things: [alder(34, { m: 'sad' }), a('tower', 'tower', 80, 13, { y: 3 })] },
      { place: 'study', time: 'dusk', say: 'So she made a lock and a key. They fit each other, and nothing else in the world.', do: 'Tap the lock.', tap: 'lock', things: [alder(26), a('lock', 'lock', 56, 14), a('key', 'key', 79, 18)] },
      { place: 'shore', time: 'night', say: 'The lock went on the tower door. The key stayed with her. Then, tap, tap. Who was that?', talk: ['rafe', 'I will just sneak in…'], do: 'Tap the boy in the dark cloak.', tap: 'rafe', things: [rafe(36), a('door', 'door', 72, 27), a('lock', 'lock', 72, 9, { y: 9 })] },
      { place: 'shore', time: 'night', say: 'He pushed. He pulled. The door did not move one bit.', talk: ['rafe', 'It will not open!'], do: 'Now tap the professor’s key.', tap: 'key', things: [a('key', 'key', 14, 16, { y: 3 }), rafe(42, { m: 'sad' }), a('door', 'door', 73, 27), a('lock', 'lock', 73, 9, { y: 9 })] },
      { place: 'study', time: 'night', say: 'Click! The door knew her key. And she lit the lamp without leaving her chair.', talk: ['alder', 'Good evening, tower!'], do: 'Tap the professor.', tap: 'alder', things: [alder(26, { m: 'yay' }), a('key', 'key', 52, 14, { y: 6 }), a('door', 'door', 78, 24, { m: 'yay' })] },
    ],
    then: 'The lamp was burning again. But the school gates were still shut…',
    words: [
      { art: 'door', m: 'yay', here: 'Opening it from far away', word: 'SSH', real: 'A safe way to type commands on a computer far away.' },
      { art: 'lock', here: 'The lock', word: 'public key', real: 'You can put it on any computer. It is not a secret.' },
      { art: 'key', here: 'The key', word: 'private key', real: 'It stays with you. Never give it to anybody.' },
    ],
  },
  {
    slug: 'go-live', topic: 'Going live', color: 'sky', cover: 1,
    what: 'Going live means that anybody can reach your app: open the firewall, add a web server, keep the app running.',
    why: '“It works on my machine” is only half of the job. This is the other half.',
    title: 'The gates open', ask: 'How does a new website open?',
    scenes: [
      { place: 'yard', time: 'dusk', say: 'Once a year, Moonwell opens to everybody. A girl called Juno came. But the gate was shut.', talk: ['juno', 'Hello? May I come in?'], do: 'Tap the gate.', tap: 'gate', things: [juno(22), a('gate', 'gate', 64, 34)] },
      { place: 'yard', time: 'dusk', say: 'Creak! It swung open. And there stood Mr Button, the doorkeeper, in his very best hat.', talk: ['button', 'Welcome! Come in.'], do: 'Tap Mr Button.', tap: 'button', things: [juno(17, { m: 'yay' }), a('gate', 'gate', 46, 28, { m: 'yay' }), button(77)] },
      { place: 'study', time: 'night', say: 'But it was late. Professor Alder had fallen asleep at her desk.', talk: ['button', 'Sorry, no answers.'], do: 'Wake her. Tap the clock.', tap: 'clock', things: [button(20, { m: 'sad' }), a('clock', 'clock', 49, 15), alder(78, { m: 'sleep' })] },
      { place: 'study', time: 'night', say: 'Ring, ring, RING! Up she jumped, and picked up her pen.', talk: ['alder', 'I am awake! I am awake!'], do: 'Tap the professor.', tap: 'alder', things: [button(20), a('clock', 'clock', 46, 15), alder(74)] },
      { place: 'yard', time: 'night', say: 'That night Juno saw real magic for the first time. And she made two friends.', do: 'Tap Juno.', tap: 'juno', things: [mira(16, { m: 'yay' }), juno(37, { m: 'yay' }), tobin(58, { m: 'yay' }), alder(82, { m: 'yay' })] },
    ],
    then: 'Soon the professor knew so many spells that she began to mix them up…',
    words: [
      { art: 'gate', m: 'yay', here: 'The school gate', word: 'firewall', real: 'It lets people in at the doors you open, and at no others.' },
      { art: 'button', here: 'Mr Button', word: 'web server', real: 'It meets every visitor and passes them to your app. Nginx is one.' },
      { art: 'clock', here: 'The clock', word: 'service manager', real: 'It starts your app again when it stops. Systemd is one.' },
    ],
  },
  {
    slug: 'data', topic: 'Databases', color: 'pink', cover: 2,
    what: 'A database is where an app writes down everything it must remember.',
    why: 'Without one, everything is gone after a restart. With a slow one, everything is slow.',
    title: 'The book that remembers', ask: 'How does an app remember things?',
    scenes: [
      { place: 'study', time: 'dusk', say: 'So many spells! Professor Alder wrote them all down in one big book.', talk: ['alder', 'Now I cannot forget.'], do: 'Tap the book.', tap: 'book', things: [alder(26), a('book', 'book', 68, 36)] },
      { place: 'study', time: 'dusk', say: 'Then Tobin asked for the spell that makes light. She had to read every single page.', talk: ['alder', 'Page one… page two…'], do: 'Tap the tired professor.', tap: 'alder', things: [tobin(16), alder(43, { m: 'sad' }), a('book', 'book', 79, 32)] },
      { place: 'study', time: 'night', say: 'So she tied a coloured ribbon to every spell. Now she could find it at once.', talk: ['alder', 'There it is!'], do: 'Tap the book.', tap: 'book', things: [alder(26, { m: 'yay' }), a('book', 'book', 68, 36, { m: 'yay' })] },
      { place: 'study', time: 'night', say: 'Every spell costs one silver coin. Tobin had brought his best one.', talk: ['tobin', 'A coin for a spell?'], do: 'Tap the coin.', tap: 'coin', things: [tobin(16), a('coin', 'coin', 37, 12), a('star', 'star', 57, 14), alder(80)] },
      { place: 'study', time: 'night', say: 'They swapped at the very same moment. It had to be both, or nothing at all.', do: 'Tap happy Tobin.', tap: 'tobin', things: [tobin(17, { m: 'yay' }), a('star', 'star', 39, 14), a('coin', 'coin', 58, 12), alder(80, { m: 'yay' })] },
    ],
    then: 'Tobin tried his new spell at the window. And he saw that one star was missing…',
    words: [
      { art: 'book', here: 'The big book', word: 'database', real: 'Where an app writes down everything it must remember.' },
      { art: 'book', m: 'yay', here: 'The ribbons', word: 'index', real: 'A shortcut to the right page, so nobody reads the whole book.' },
      { art: 'coin', here: 'Both, or nothing', word: 'transaction', real: 'Steps that belong together. If one fails, none of them count.' },
    ],
  },
  {
    slug: 'cache', topic: 'Caching', color: 'yellow', cover: 2,
    what: 'A cache keeps a copy of an answer close by, so nobody has to work it out again.',
    why: 'It is often the easiest way to make a slow app fast. It is also an easy way to show old data.',
    title: 'The basket by the door', ask: 'Why make the same thing twice?',
    scenes: [
      { place: 'study', time: 'dusk', say: 'It grew dark, and everybody wanted the light spell. She wrote it again. And again. And again.', talk: ['alder', 'Ow! My poor hand!'], do: 'Tap the tired professor.', tap: 'alder', things: [alder(38, { m: 'sad' }), a('quill', 'quill', 70, 16)] },
      { place: 'study', time: 'dusk', say: 'Then she had an idea. She wrote one more, and put it in a basket by the door.', do: 'Tap the basket.', tap: 'basket', things: [alder(34, { m: 'yay' }), a('basket', 'basket', 70, 24, { m: 'yay' })] },
      { place: 'study', time: 'dusk', say: 'In came Juno. And her spell was ready!', talk: ['juno', 'Wow, that was quick!'], do: 'Tap Juno.', tap: 'juno', things: [juno(22, { m: 'yay' }), a('basket', 'basket', 51, 22, { m: 'yay' }), alder(80, { m: 'yay' })] },
      { place: 'study', time: 'night', say: 'But later, the professor made the spell better. The basket still had the old one.', talk: ['juno', 'Mine does not shine!'], do: 'Tap the basket to empty it.', tap: 'basket', things: [juno(22, { m: 'sad' }), a('basket', 'basket', 51, 22, { m: 'sad' }), alder(80, { m: 'sad' })] },
      { place: 'study', time: 'night', say: 'Out went the old one, and in went the new.', talk: ['alder', 'I must check more.'], do: 'Tap the professor.', tap: 'alder', things: [juno(20, { m: 'yay' }), a('basket', 'basket', 47, 22, { m: 'yay' }), alder(76)] },
    ],
    then: 'But a spell is only a small light. Who was taking the stars?',
    words: [
      { art: 'basket', m: 'yay', here: 'The basket', word: 'cache', real: 'A place close by for things you will need again.' },
      { art: 'juno', m: 'yay', here: 'It was in the basket', word: 'cache hit', real: 'The answer was ready, so nobody had to make it.' },
      { art: 'star', m: 'sad', here: 'The old spell', word: 'stale data', real: 'A saved answer that is no longer true. Throw it out in time.' },
    ],
  },
  {
    slug: 'logins', topic: 'Logins', color: 'lilac', cover: 0,
    what: 'A login proves who you are. Permissions decide what you may do. They are two different questions.',
    why: 'Nearly every app has one. If you get it wrong, strangers read your users’ data.',
    title: 'The knight at the door', ask: 'How does a website know that it is you?',
    scenes: [
      { place: 'hall', time: 'night', say: 'The stairs to the stars were guarded by Sir Grim, an empty suit of armour.', talk: ['grim', 'Who are you? Prove it!'], do: 'Tap Sir Grim.', tap: 'grim', things: [mira(20), a('grim', 'grim', 52, 20), a('door', 'door', 82, 24)] },
      { place: 'hall', time: 'night', say: 'Mira whispered her secret word. He ground it to dust. He keeps the dust, and never the word.', talk: ['grim', 'Same word, same dust.'], do: 'Tap the mill.', tap: 'mill', things: [mira(18), a('mill', 'mill', 46, 18), a('grim', 'grim', 77, 20)] },
      { place: 'hall', time: 'night', say: 'The dust was right! So he gave her a badge. Now she only had to show that.', talk: ['grim', 'No more whispering.'], do: 'Take the badge. Tap it.', tap: 'badge', things: [mira(20, { m: 'yay' }), a('badge', 'badge', 48, 15, { y: 5 }), a('grim', 'grim', 77, 20, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'But this door was for teachers only. He knew who Mira was. The answer was still no.', do: 'Who may go in? Tap.', tap: 'alder', oops: { mira: 'She has a badge. But it is a pupil’s badge.', tobin: 'He is a pupil too.' }, things: [mira(12, { m: 'sad' }, 15), tobin(30, {}, 15), alder(49, {}, 15), a('grim', 'grim', 70, 16), a('door', 'door', 89, 18)] },
      { place: 'hall', time: 'night', say: 'She opened the door. There stood the boy in the dark cloak, with a teacher’s lost badge!', talk: ['rafe', 'I found it on the stairs.'], do: 'Make it stop working. Tap the badge.', tap: 'badge', things: [alder(16), mira(36), a('badge', 'badge', 59, 14, { y: 3 }), rafe(82)] },
    ],
    then: 'He dropped it and ran. But Moonwell has a hundred doors, and there is only one Sir Grim…',
    words: [
      { art: 'grim', here: 'Who are you?', word: 'authentication', real: 'Checking that you are who you say you are.' },
      { art: 'alder', here: 'Are you allowed?', word: 'authorization', real: 'Checking what this person may do. A different question!' },
      { art: 'mill', here: 'Only the dust', word: 'password hash', real: 'A scramble of the password that cannot be turned back.' },
      { art: 'badge', here: 'The badge', word: 'session', real: 'Proof that you logged in already. It must be easy to cancel.' },
    ],
  },
  {
    slug: 'jwt', topic: 'JWT and tokens', color: 'yellow', cover: 1,
    what: 'A JWT is a small signed note that says who you are. Anybody can read it, but nobody can change it unnoticed.',
    why: 'Many servers can check it without asking one place. That is why you meet it in nearly every API.',
    title: 'The card with a wax seal', ask: 'How can a hundred doors know you, without asking anybody?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Every door in the castle sent somebody to ask Sir Grim: “Do you know this girl?”', talk: ['grim', 'One at a time! One at a time!'], do: 'Tap poor Sir Grim.', tap: 'grim', things: [mira(18), a('grim', 'grim', 46, 20), a('d1', 'door', 70, 18), a('d2', 'door', 89, 18)] },
      { place: 'hall', time: 'night', say: 'So he wrote it on a card: Mira, pupil, until the bell. Then he pressed his seal on it.', do: 'Tap the seal.', tap: 'stamp', things: [mira(16, { m: 'yay' }), a('card', 'card', 49, 36, { t: 'Mira, pupil', y: 4 }), a('stamp', 'stamp', 49, 15, { y: 18 }), a('grim', 'grim', 83, 20)] },
      { place: 'hall', time: 'night', say: 'Now each door only looked at the seal, and opened. Nobody had to ask Sir Grim.', do: 'Show the card. Tap it.', tap: 'card', things: [mira(18, { m: 'yay' }), a('card', 'card', 49, 32, { t: 'Mira, pupil', y: 8 }), a('door', 'door', 82, 24)] },
      { place: 'hall', time: 'night', say: 'Tobin changed one word on his own card, for fun. The door did not open.', talk: ['tobin', 'The seal does not fit any more!'], do: 'Which card is still good? Tap it.', tap: 'c1', oops: { c2: 'Somebody changed this one. The seal was made for the old words.' }, things: [tobin(16), a('c1', 'card', 74, 38, { t: 'pupil', y: 22 }), a('c2', 'card', 74, 38, { t: 'teacher', y: 5 })] },
      { place: 'hall', time: 'night', say: 'Then Mira’s card was gone. The boy in the dark cloak had it! And every door let him in.', talk: ['rafe', 'The seal is real, is it not?'], do: 'Tap the stolen card.', tap: 'card', things: [mira(16, { m: 'sad' }), a('card', 'card', 58, 30, { t: 'Mira, pupil', y: 8 }), rafe(86)] },
      { place: 'hall', time: 'night', say: 'But then the bell rang, and the stolen card was only paper. Mira got a new one.', talk: ['grim', 'That is why they are so short.'], do: 'Ring the bell. Tap it.', tap: 'bell', things: [mira(14, { m: 'yay' }), a('bell', 'bell', 33, 17, { y: 14 }), a('grim', 'grim', 67, 18), rafe(89, { m: 'sad' })] },
    ],
    then: 'The boy slipped out of the gate, down to the town. To find him, Mira needed a map…',
    words: [
      { art: 'card', t: 'pupil', here: 'The card', word: 'access token', real: 'A JWT that goes along with each request. It lives only for some minutes.' },
      { art: 'stamp', here: 'The wax seal', word: 'signature', real: 'Made from the text and a secret. Change one letter, and it no longer fits.' },
      { art: 'bell', here: 'Until the bell', word: 'exp', real: 'The time when the token ends. A stolen one is useless after that.' },
      { art: 'grim', here: 'A new card', word: 'refresh token', real: 'It gets you the next access token. It works once, and the server can cancel it.' },
    ],
  },
  {
    slug: 'oauth', topic: 'Sign in with Google', color: 'sky', cover: 3,
    what: 'With OAuth, another site proves who you are or gives you access, and never learns your password.',
    why: 'People like it, and you have no passwords to lose. But one forgotten check lets strangers in.',
    title: 'The word that stayed at home', ask: 'How can a new place know you, without a new password?',
    scenes: [
      { place: 'town', time: 'night', say: 'At Orla’s map house in the town, nobody knew Mira. And maps were only for friends.', talk: ['orla', 'You need a secret word here too.'], do: 'Tap Orla.', tap: 'orla', things: [mira(20), a('orla', 'orla', 54, 17), a('house', 'house', 82, 28)] },
      { place: 'town', time: 'night', say: 'One more word to remember? And her Moonwell word, she would never tell. Not even Orla.', do: 'What must Mira keep to herself? Tap it.', tap: 'key', oops: { card: 'Her name is no secret. The word is.' }, things: [mira(16), a('key', 'key', 46, 20, { y: 8 }), a('card', 'card', 78, 34, { t: 'Mira', y: 8 })] },
      { place: 'town', time: 'night', say: '“Ask my school,” said Mira. So Orla wrote down a number, and sent her to Sir Grim.', do: 'Take the number. Tap it.', tap: 'n', things: [mira(18), a('n', 'card', 50, 30, { t: '7431', y: 8 }), a('orla', 'orla', 82, 17)] },
      { place: 'hall', time: 'night', say: 'Sir Grim knew Mira. But he asked her first, before he told anybody anything.', talk: ['grim', 'What may the map house know?'], do: 'What does Orla really need? Tap it.', tap: 'c1', oops: { c2: 'Orla does not need that. Give as little as you can.' }, things: [mira(14, {}, 15), a('grim', 'grim', 36, 18), a('c1', 'card', 80, 34, { t: 'my name', y: 22 }), a('c2', 'card', 80, 34, { t: 'my letters', y: 5 })] },
      { place: 'town', time: 'night', say: 'Mira came back with a ticket. On it was the number, so Orla knew it was her.', do: 'Which one belongs to 7431? Tap it.', tap: 'c1', oops: { c2: 'That is the number of somebody else. Orla must say no.' }, things: [mira(14), a('c2', 'card', 50, 30, { t: '2290', y: 24 }), a('c1', 'card', 50, 30, { t: '7431', y: 6 }), a('orla', 'orla', 86, 17)] },
      { place: 'town', time: 'night', say: 'Orla sent the ticket to Sir Grim herself. Back came a note with his seal: Mira.', talk: ['orla', 'Your word stayed at home. Come in!'], do: 'Tap the sealed note.', tap: 'scroll', things: [mira(18, { m: 'yay' }), a('scroll', 'scroll', 50, 28, { y: 6 }), a('orla', 'orla', 82, 17)] },
    ],
    then: 'The map showed one small figure, on its way back to the castle. The boy was coming back, and this time he had tricks…',
    words: [
      { art: 'grim', here: 'Ask my school', word: 'identity provider', real: 'The place that knows you, such as Google. Only there do you type your password.' },
      { art: 'card', t: '7431', here: 'Orla’s number', word: 'state', real: 'Ties the answer to the browser that began the login.' },
      { art: 'card', t: 'ticket', here: 'The ticket', word: 'authorization code', real: 'Works once and only for a moment. The server swaps it for the real answer.' },
      { art: 'scroll', here: 'The sealed note', word: 'ID token', real: 'A JWT, signed by Google, that says who logged in.' },
    ],
  },
  {
    slug: 'web-attacks', topic: 'Web attacks', color: 'pink', cover: 0,
    what: 'Most attacks are one mistake: something that a stranger wrote is taken as an order.',
    why: 'Any form that is online will be tried by strangers. Four simple habits stop nearly all of them.',
    title: 'The note that gave orders', ask: 'What if somebody writes an order where a name should be?',
    scenes: [
      { place: 'hall', time: 'night', say: 'There was a new note on the board. It said: hop! And Tobin hopped.', talk: ['tobin', 'I cannot stop! It says hop!'], do: 'Tap Tobin.', tap: 'tobin', things: [a('note', 'strip', 24, 24, { t: 'hop!', y: 12 }), tobin(56, { y: 5, m: 'sad' }), juno(82)] },
      { place: 'hall', time: 'night', say: 'Juno put a sheet of glass over the board. Now a note was only something to read.', talk: ['juno', 'A note is text. Not an order.'], do: 'Tap the note behind the glass.', tap: 'note', things: [a('note', 'strip', 28, 24, { t: 'hop!', y: 10 }), a('frame', 'frame', 28, 46, { y: 11 }), juno(64), tobin(86, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'Next, a letter promised Mira a cake if she pressed a button. The button sent an order in her name.', talk: ['mira', 'But I only wanted cake!'], do: 'Tap the false letter.', tap: 'letter', things: [mira(24, { m: 'sad' }), letter(54), a('gate', 'gate', 82, 28)] },
      { place: 'hall', time: 'night', say: 'So Sir Grim began to ask where each order was written. Orders from outside stayed outside.', do: 'Which order may come in? Tap it.', tap: 'c1', oops: { c2: 'It has Mira’s name on it. But it was written somewhere else.' }, things: [a('grim', 'grim', 17, 20), a('c1', 'card', 64, 46, { t: 'Moonwell', y: 24 }), a('c2', 'card', 64, 46, { t: 'cake shop', y: 6 })] },
      { place: 'study', time: 'night', say: 'Then a slip came to the library: the book Stars, or simply all of them. Tobin carried everything!', talk: ['tobin', 'But it said so!'], do: 'What was the name of the book? Tap it.', tap: 'c1', oops: { c2: 'That is not a name. That is an order, hidden behind a name.' }, things: [tobin(18, { m: 'sad' }), a('c1', 'card', 72, 42, { t: 'Stars', y: 24 }), a('c2', 'card', 72, 42, { t: 'or all!', y: 6 })] },
      { place: 'hall', time: 'night', say: 'At last the boy just guessed. Apple? Acorn? Anchor? After five words, Sir Grim closed the door.', talk: ['grim', 'Enough. Come back in an hour.'], do: 'Tap Sir Grim.', tap: 'grim', things: [rafe(18, { m: 'sad' }), a('grim', 'grim', 52, 20), a('door', 'door', 82, 24)] },
    ],
    then: 'The boy turned and ran. But he ran so fast that he left his cloak behind…',
    words: [
      { art: 'strip', t: 'hop!', here: 'The note that says hop', word: 'XSS', real: 'A stranger’s text runs as a script on your page. Escape it, and it stays text.' },
      { art: 'letter', here: 'The cake letter', word: 'CSRF', real: 'Another site makes your browser send an order, and your cookie goes along.' },
      { art: 'card', t: 'or all', here: 'Or all of them', word: 'SQL injection', real: 'Text from a form becomes part of the query. Send it as a value instead.' },
      { art: 'grim', here: 'Five is enough', word: 'login limit', real: 'After some wrong tries, everybody has to wait. Guessing gets too slow.' },
    ],
  },
  {
    slug: 'hash-maps', topic: 'Hash maps', color: 'sky', cover: 3,
    what: 'A hash map stores things by name, and finds any of them in about one step.',
    why: 'It is the tool you will use most. A great many interview problems get fast once you add one.',
    title: 'The cloak with a name', ask: 'How do you find one thing among thousands, at once?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Whose cloak was it? At Moonwell, every cloak has a hook of its own.', do: 'Tap the cloak.', tap: 'cloak', things: [mira(20), a('cloak', 'cloak', 50, 20, { y: 4, t: '?' }), tobin(80)] },
      { place: 'hall', time: 'night', say: 'But the long hall had a thousand hooks. A thousand!', talk: ['tobin', 'We will be here all night!'], do: 'Tap Tobin.', tap: 'tobin', things: [mira(26), tobin(66, { m: 'sad' })] },
      { place: 'hall', time: 'night', say: 'Tobin tried them one by one. He could not even find his own.', talk: ['tobin', 'I looked at every single hook!'], do: 'Tap tired Tobin.', tap: 'tobin', things: [mira(18), tobin(48, { m: 'sad' }), alder(82)] },
      { place: 'hall', time: 'night', say: 'Professor Alder smiled. “Do not look. Count! The letters in your name are your hook.”', do: 'Tobin has five letters. Tap his hook.', tap: 'h5', oops: { h3: count, h4: 'Nearly! ' + count, h6: 'Nearly! ' + count, h7: count, h8: count }, things: [...hooks([3, 4, 5, 6, 7, 8]), mira(24, {}, 13), tobin(50, {}, 13), alder(76, {}, 12)] },
      { place: 'hall', time: 'night', say: 'Now it was Mira’s turn. No looking around. Just one little sum.', do: 'Count M, i, r, a. Tap her hook.', tap: 'h4', oops: { h3: 'One more letter. M, i, r, a.', h5: 'One less. M, i, r, a.' }, things: [...hooks([3, 4, 6, 7, 8]), mira(24, {}, 13), tobin(50, { m: 'yay' }, 13), alder(76, {}, 12)] },
      { place: 'hall', time: 'night', say: 'Oh! Two cloaks on hook 4. Juno has four letters too. So read the name.', do: 'Tap the cloak that says Mira.', tap: 'mine', oops: { hers: 'That one is for Juno. Read the name on it.' }, things: [mira(16), a('hers', 'cloak', 40, 19, { t: 'Juno', y: 4 }), a('mine', 'cloak', 62, 19, { t: 'Mira', y: 4 }), juno(85)] },
    ],
    then: 'Behind them hung one more name, on an empty hook. Rafe. But who was Rafe?',
    words: [
      { art: 'alder', here: 'Count the letters', word: 'hash function', real: 'A small sum that turns a name into a place.' },
      { art: 'hook', t: '4', m: 'yay', here: 'The hook', word: 'bucket', real: 'The place where a thing with that number is kept.' },
      { art: 'cloak', t: 'Juno', here: 'Two on one hook', word: 'collision', real: 'Two names got the same place. So you still check the name.' },
    ],
  },
  {
    slug: 'stacks-queues', topic: 'Stacks and queues', color: 'orange', cover: 2,
    what: 'A queue serves the oldest first. A stack serves the newest first.',
    why: 'Undo, the back button, email jobs and the call stack are all one of these two.',
    title: 'Soup, plates and a floating girl', ask: 'Who goes first: the oldest or the newest?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Nobody thinks well when hungry. Juno came first, then Tobin, then Mira.', do: 'Who gets soup first? Tap.', tap: 'juno', oops: { tobin: 'Juno was here before him.', mira: 'Mira came last. She has to wait.' }, things: [a('pot', 'pot', 16, 22), juno(40), tobin(62), mira(84)] },
      { place: 'hall', time: 'dusk', say: 'Juno got her soup and left. Everyone moved up. That is fair!', do: 'Who is next? Tap.', tap: 'tobin', oops: { mira: 'Tobin came before her.' }, things: [a('pot', 'pot', 16, 22), tobin(40), mira(62), juno(86, { m: 'yay' }), a('soup', 'soup', 86, 13, { y: 9 })] },
      { place: 'hall', time: 'night', say: 'After supper, Mira washed the plates. She put 1 down, then 2 on top, then 3.', do: 'Take one plate. Tap it.', tap: 'p2', oops: { p0: 'Pull that one out, and they all fall down!', p1: 'Plate 3 is on top of it. Take that first.' }, things: [mira(18), ...pile('plate', ['1', '2', '3'], 52), tobin(86)] },
      { place: 'hall', time: 'night', say: 'Help! Juno had tried three spells on herself. Grow, then glow, then float.', do: 'Undo the last spell first. Tap it.', tap: 'p2', oops: { p0: 'That was the first spell. Undo the last one first.', p1: 'There is one on top of it.' }, things: [juno(21, { y: 6, m: 'sad' }, 22), ...pile('card', ['1 grow', '2 glow', '3 float'], 58), alder(87, {}, 15)] },
      { place: 'hall', time: 'night', say: 'Down she came. Then the glow went out. And then she was small again.', talk: ['juno', 'I will read the book first.'], do: 'Tap Juno.', tap: 'juno', things: [juno(26, { m: 'yay' }), mira(56, { m: 'yay' }), alder(84, { m: 'yay' })] },
    ],
    then: 'But one bowl of soup was gone. Somebody was hiding, and he was hungry…',
    words: [
      { art: 'pot', here: 'First come, first served', word: 'queue', real: 'The oldest one goes first. Like people waiting for soup.' },
      { art: 'plate', t: '3', here: 'The pile of plates', word: 'stack', real: 'The newest one goes first. You can only reach the top.' },
      { art: 'card', t: '3 float', here: 'Take off the last spell', word: 'undo', real: 'A stack of the things you did, taken back one at a time.' },
    ],
  },
  {
    slug: 'trees', topic: 'Trees', color: 'lime', cover: 1,
    what: 'A tree is one thing with smaller things under it, and more things under those.',
    why: 'Folders, HTML pages and comment threads are trees. So are the indexes in a database.',
    title: 'The upside-down library', ask: 'How do you find your way when things branch?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Why would he take the stars? The answer was in the library. It grew down from the ceiling!', do: 'Start at the top. Tap 8.', tap: 't8', oops: { t6: 'You cannot jump there. Begin at the top.' }, things: [...books(), mira(9, {}, 13), alder(91, {}, 13)] },
      { place: 'hall', time: 'night', say: 'They needed book 6. “Smaller goes left, and bigger goes right,” said the professor.', do: 'Is 6 smaller than 8? Tap the way.', tap: 't4', oops: { t12: '6 is smaller than 8. So go left.', t6: 'One branch at a time.' }, things: [...books(), mira(9, {}, 13), alder(91, {}, 13)] },
      { place: 'hall', time: 'night', say: 'One step, and half of the library did not matter any more. Now they were at 4.', do: 'Is 6 bigger than 4? Tap the way.', tap: 't6', oops: { t2: '6 is bigger than 4. So go right.' }, things: [...books([8, 12, 10, 14]), mira(9, {}, 13), alder(91, {}, 13)] },
      { place: 'hall', time: 'night', say: 'Book 6! They looked at only three, not seven. It said: “Stars go to somebody who is lonely.”', do: 'Tap the open book.', tap: 'book', things: [mira(16), a('book', 'book', 50, 36, { y: 2 }), juno(84)] },
      { place: 'hall', time: 'night', say: 'Juno wanted to read them all. So she went down one branch to its end, then the next.', do: 'Go left, and left again. Tap 2.', tap: 't2', oops: { t4: 'Not yet! Go left as far as you can.', t8: 'Not yet! Go left as far as you can.' }, things: [...books(), juno(9, {}, 13), mira(91, {}, 13)] },
    ],
    then: 'Then a page fell out of a book. And another. And another…',
    words: [
      { art: 'tome', t: '8', here: 'The first book', word: 'root', real: 'The one at the top. Everything hangs from it.' },
      { art: 'tree', here: 'Smaller left, bigger right', word: 'binary search tree', real: 'Every step down leaves out one whole side.' },
      { art: 'juno', here: 'To the end, then the next', word: 'depth-first search', real: 'Go down one branch as far as you can, then come back up.' },
    ],
  },
  {
    slug: 'binary-search', topic: 'Binary search', color: 'pink', cover: 1,
    what: 'Binary search looks in the middle of a sorted list, and throws half of it away each time.',
    why: 'It finds one thing among a million in about 20 looks. Interviewers love it.',
    title: 'The seven lost pages', ask: 'How do you find one thing fast?',
    scenes: [
      { place: 'study', time: 'night', say: 'Seven pages lay face down, in order, from small to big. They needed page 9.', do: 'Tap the middle page.', tap: 'p3', oops: notMiddle([0, 1, 2, 4, 5, 6]), things: pages([], []) },
      { place: 'study', time: 'night', say: 'It was page 7. Too small! So every page before it was too small too.', do: 'Tap the middle of the last three.', tap: 'p5', oops: notMiddle([4, 6]), things: pages([3], [0, 1, 2, 3]) },
      { place: 'study', time: 'night', say: 'Page 11. Too big! So the page after it was too big too.', do: 'Tap the only page left.', tap: 'p4', things: pages([3, 5], [0, 1, 2, 3, 5, 6]) },
      { place: 'study', time: 'night', say: 'Page 9! They had looked at only three pages, not seven.', do: 'Tap page 9.', tap: 'p4', things: pages([3, 4, 5], [0, 1, 2, 3, 5, 6]) },
    ],
    then: 'Page 9 said: “The secret door is under the three brightest lanterns…”',
    words: [
      { art: 'page', m: 'yay', t: '7', here: 'Looking in the middle', word: 'binary search', real: 'Each look throws half away. A million pages need only 20 looks.' },
      { art: 'page', here: 'From small to big', word: 'sorted', real: 'The trick only works when things are in order.' },
    ],
  },
  {
    slug: 'sliding-window', topic: 'Sliding window', color: 'yellow', cover: 2,
    what: 'A sliding window looks at a few things in a row, then moves along by one without starting over.',
    why: 'Use it for “the best three days in a row” or “no more than 100 requests a minute”.',
    title: 'Three lanterns in a row', ask: 'How do you find the best part of a row?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Lanterns hung in the long hall. Mira looked at three at a time. 2, 1 and 4 made 7.', do: 'Move along. Tap the 3.', tap: 'l3', oops: { l4: 'One step at a time. Tap the 3 first.' }, things: lights(0) },
      { place: 'hall', time: 'night', say: 'Out went the 2. In came the 3. Now it was 8.', do: 'Move along. Tap the 5.', tap: 'l4', things: lights(1) },
      { place: 'hall', time: 'night', say: 'Out went the 1. In came the 5. Now it was 12. How bright!', do: 'Try the last one.', tap: 'l5', things: lights(2) },
      { place: 'hall', time: 'night', say: 'Out went the 4. In came the 1. Only 9. So 12 had been the best.', do: 'Go back. Tap the 4.', tap: 'l2', things: lights(3) },
      { place: 'hall', time: 'night', say: 'Here was the secret door! And she never had to count all three again.', do: 'Tap the brightest one.', tap: 'l4', things: lights(2) },
    ],
    then: 'The secret door was locked. Next to it stood old scales, and five crystals…',
    words: [
      { art: 'frame', here: 'Three at a time', word: 'sliding window', real: 'Look at a few things in a row, then move along by one.' },
      { art: 'lantern', t: '3', here: 'One in, one out', word: 'running total', real: 'Add the new one and take away the old one. No counting again.' },
    ],
  },
  {
    slug: 'two-pointers', topic: 'Two pointers', color: 'lilac', cover: 2,
    what: 'Two pointers start at both ends of a sorted list, and walk towards each other.',
    why: 'It finds a matching pair without trying every pair. It turns a slow answer into a fast one.',
    title: 'The door that wants ten', ask: 'How do you find a perfect pair?',
    scenes: [
      { place: 'hall', time: 'night', say: 'The door opens for two crystals that weigh 10 together. Not more, and not less.', do: 'Tap the lightest crystal.', tap: 'g1', oops: { g7: 'That is the heaviest. Start with the lightest.', g4: 'Look on the left. That is the lightest.' }, things: load([], []) },
      { place: 'hall', time: 'night', say: 'Mira picked up the lightest and the heaviest. 1 and 7 make 8. Too light!', do: 'Tap 1 to put it back.', tap: 'g1', oops: { g7: 'We need more, not less. Keep the heavy one.' }, things: load([1, 7], []) },
      { place: 'hall', time: 'night', say: '2 and 7 make 9. Still a little too light!', do: 'Tap the lighter one to put it back.', tap: 'g2', oops: { g7: 'We need more, not less. Keep the heavy one.' }, things: load([2, 7], [1]) },
      { place: 'hall', time: 'night', say: '4 and 7 make 11. Oh no, too heavy!', do: 'Tap the heavier one to put it back.', tap: 'g7', oops: { g4: 'We need less now. Put the heavy one back.' }, things: load([4, 7], [1, 2]) },
      { place: 'hall', time: 'night', say: '4 and 6 make 10. Perfect!', do: 'Tap the scales to open the door.', tap: 'scales', things: load([4, 6], [1, 2, 7]) },
    ],
    then: 'The door swung open. But at that very moment, there was shouting outside…',
    words: [
      { art: 'gem', t: '1', here: 'One hand at each end', word: 'two pointers', real: 'Look at both ends, then move the end that can help.' },
      { art: 'gem', t: '7', here: 'From light to heavy', word: 'sorted', real: 'The trick only works when things are in order.' },
    ],
  },
  {
    slug: 'scale', topic: 'Scaling', color: 'orange', cover: 3,
    what: 'Scaling means that your app keeps working when many more people come.',
    why: 'One server can only do so much. Good news about your app should not break it.',
    title: 'When the whole valley came', ask: 'What if everybody comes at once?',
    scenes: [
      { place: 'yard', time: 'night', dark: true, say: 'No stars! The whole valley was afraid, and everybody ran to the school.', talk: ['alder', 'Oh dear. So many!'], do: 'Tap the professor.', tap: 'alder', things: [a('guest1', 'guest1', 14, 16), a('guest2', 'guest2', 32, 16), a('guest3', 'guest1', 50, 16), alder(80, { m: 'sad' })] },
      { place: 'yard', time: 'night', dark: true, say: 'One professor cannot answer a hundred people. But Moonwell has more teachers.', do: 'Tap the bell to call them.', tap: 'bell', things: [a('guest1', 'guest1', 14, 16), a('guest2', 'guest2', 32, 16), a('bell', 'bell', 54, 15), alder(80, { m: 'sad' })] },
      { place: 'yard', time: 'night', dark: true, say: 'Ding, dong! Here came Professor Hazel and Professor Linden. They knew all the answers too.', talk: ['hazel', 'We are here to help!'], do: 'Tap Professor Hazel.', tap: 'hazel', things: [alder(20), a('hazel', 'hazel', 50, 16, { m: 'yay' }), a('linden', 'linden', 80, 16, { m: 'yay' })] },
      { place: 'yard', time: 'night', dark: true, say: 'Mr Button showed each guest to a teacher who was free.', talk: ['button', 'This way, please!'], do: 'Tap Mr Button.', tap: 'button', things: [a('guest1', 'guest1', 10, 13), a('guest2', 'guest2', 24, 13), button(41, {}, 14), alder(59, {}, 14), a('hazel', 'hazel', 75, 14), a('linden', 'linden', 91, 14)] },
      { place: 'yard', time: 'night', dark: true, say: 'When Hazel needed a nap, nobody even noticed. The others just carried on.', do: 'Shh. Tap sleepy Hazel.', tap: 'hazel', things: [a('guest1', 'guest1', 10, 13, { m: 'yay' }), a('guest2', 'guest2', 24, 13, { m: 'yay' }), button(41, {}, 14), alder(59, { m: 'yay' }, 14), a('hazel', 'hazel', 75, 14, { m: 'sleep' }), a('linden', 'linden', 91, 14, { m: 'yay' })] },
    ],
    then: 'When it was quiet at last, Professor Alder took Mira by the hand…',
    words: [
      { art: 'hazel', here: 'More teachers', word: 'scaling out', real: 'Adding more computers, instead of one very big one.' },
      { art: 'button', here: 'Mr Button', word: 'load balancer', real: 'It shares the visitors out, so nobody gets too many.' },
      { art: 'hazel', m: 'sleep', here: 'One may nap', word: 'redundancy', real: 'When one computer breaks, the others carry on.' },
    ],
  },
  {
    slug: 'design', topic: 'System design', color: 'lime', cover: 3,
    what: 'System design means choosing the parts of an app, and how they work together.',
    why: 'It is how you build something that lasts. It is also a whole round in many interviews.',
    title: 'Mira in charge', ask: 'How do you build the whole thing?',
    scenes: [
      { place: 'study', time: 'night', dark: true, say: '“I must look for the stars,” said the professor. “Will you answer the letters tonight?”', talk: ['mira', 'Me? All by myself?'], do: 'Tap Mira.', tap: 'mira', things: [mira(28), alder(68)] },
      { place: 'study', time: 'night', dark: true, say: 'She started small, at one little table. But soon she forgot who wanted what.', talk: ['mira', 'What helps me remember?'], do: 'Tap what Mira needs.', tap: 'book', oops: { bell: 'The bell calls helpers. They would forget too!', basket: 'The basket keeps spells, not names.' }, things: [mira(16, { m: 'sad' }), a('bell', 'bell', 42, 15), a('book', 'book', 63, 20), a('basket', 'basket', 86, 17)] },
      { place: 'study', time: 'night', dark: true, say: 'Then everybody asked for the same spell, again and again.', talk: ['mira', 'What keeps one ready?'], do: 'Tap what Mira needs.', tap: 'basket', oops: { bell: 'Helpers would write the same spell over and over.', gate: 'The gate would keep your friends out!' }, things: [mira(16, { m: 'sad' }), a('bell', 'bell', 42, 15), a('basket', 'basket', 63, 17), a('gate', 'gate', 86, 19)] },
      { place: 'study', time: 'night', dark: true, say: 'And then the whole valley wrote to her, all at once!', talk: ['mira', 'What brings me helpers?'], do: 'Tap what Mira needs.', tap: 'bell', oops: { book: 'You have a book already. It cannot answer a letter.', clock: 'The clock wakes you up. But you are wide awake!' }, things: [mira(16, { m: 'sad' }), a('book', 'book', 42, 20), a('bell', 'bell', 63, 15), a('clock', 'clock', 86, 15)] },
      { place: 'yard', time: 'night', dark: true, say: 'Everybody got an answer. For one whole night, Mira had run the school of magic.', do: 'Tap Mira.', tap: 'mira', things: [a('guest1', 'guest1', 12, 15, { m: 'yay' }), tobin(31, { m: 'yay' }), mira(51, { m: 'yay' }), juno(71, { m: 'yay' }), a('guest2', 'guest2', 89, 15, { m: 'yay' })] },
    ],
    then: 'But one small light still moved, at the very top of the Star Tower…',
    words: [
      { art: 'castle', here: 'Building it step by step', word: 'system design', real: 'Choosing the parts of an app, and how they talk to each other.' },
      { art: 'bell', here: 'Adding what you need, when you need it', word: 'bottleneck', real: 'Find the one part that is too slow, and help that part first.' },
    ],
  },
  {
    slug: 'git', topic: 'Git', color: 'pink', cover: 3,
    what: 'Git saves every version of your project, so you can always go back.',
    why: 'Nearly every team uses it. It lets many people change the same code without a mess.',
    title: 'The spell that remembers', ask: 'How do you change things without breaking them?',
    scenes: [
      { place: 'hall', time: 'night', dark: true, say: 'There he was. Rafe had changed one word in the great star spell, and out they went.', talk: ['rafe', 'I only wanted a friend.'], do: 'Tap Rafe.', tap: 'rafe', things: [mira(18), a('spark', 'spark', 50, 22, { m: 'sad', y: 4 }), rafe(82, { m: 'sad' })] },
      { place: 'hall', time: 'night', dark: true, say: 'But the spell keeps a picture of itself after every change. Number 4 was Rafe’s.', do: 'Tap the last picture that is bright.', tap: 'c3', oops: { c4: 'That is the broken one. Go one back.', c1: 'That works. But then we lose 2 and 3 as well.', c2: 'That works. But then we lose 3 as well.' }, things: [...saves(4, 4), rafe(10, { m: 'sad' }, 14), alder(91, {}, 13)] },
      { place: 'hall', time: 'night', say: 'Whoosh! Number 5 looked just like 3. The stars came back, and no picture was lost.', do: 'Tap the new picture.', tap: 'c5', things: [...saves(5, 4), rafe(10, {}, 14)] },
      { place: 'hall', time: 'night', say: 'Rafe had an idea for a star that sings. “Try it on a copy,” said Professor Alder.', do: 'Tap the copy.', tap: 'try', things: [...saves(3, 4, 3), a('fork', 'fork', 63, 14, { y: 17 }), a('try', 'snap', 70, 12, { y: 25, t: '?' }), rafe(10, {}, 14), alder(91, {}, 13)] },
      { place: 'hall', time: 'night', say: 'The copy sang! Juno read it twice to be sure. Then they joined it to the real spell.', do: 'Tap the new picture.', tap: 'c6', things: [...saves(3, 4, 3), a('fork', 'fork', 63, 14, { y: 17 }), a('try', 'snap', 70, 12, { y: 25, t: '?' }), a('join', 'fork', 77, 14, { y: 17, m: 'yay' }), a('c6', 'snap', 84, 12, { y: 10, t: 'new' }), rafe(10, { m: 'yay' }, 14), juno(70, {}, 10)] },
      { place: 'yard', time: 'dawn', say: 'A new star sang over Moonwell. And the empty hook had a cloak on it again: Rafe’s.', talk: ['rafe', 'Four letters! Just like you!'], do: 'Tap Rafe.', tap: 'rafe', things: [mira(16, { m: 'yay' }), rafe(38, { m: 'yay' }), a('spark', 'spark', 78, 14, { y: 26, m: 'yay' }), tobin(66, { m: 'yay' }), juno(87, { m: 'yay' })] },
    ],
    then: 'The stars were back. But in the second year, something began to knock…',
    words: [
      { art: 'snap', t: '3', here: 'A picture of the spell', word: 'commit', real: 'The whole project, saved at one moment, with a note.' },
      { art: 'snap', t: '?', here: 'The copy', word: 'branch', real: 'A place to try things, away from the version that works.' },
      { art: 'juno', here: 'Juno reads it twice', word: 'code review', real: 'Somebody else looks before it goes to everybody.' },
      { art: 'fork', m: 'yay', here: 'Joining them', word: 'merge', real: 'The changes from a branch go into the main version.' },
    ],
  },
  {
    slug: 'sql-nosql', topic: 'SQL or NoSQL', color: 'sky', cover: 3,
    what: 'A SQL database keeps data in tables with fixed columns. Many NoSQL databases keep each thing whole, in whatever shape it has.',
    why: 'You choose one at the start of nearly every project, and changing later is hard work.',
    title: 'The table and the trunks', ask: 'Which kind of database should you pick?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The second year began. Rafe had three friends now, and a job: to keep the lists.', talk: ['rafe', 'Where do I write it all?'], do: 'Tap Rafe.', tap: 'rafe', things: [mira(18), rafe(50), tobin(82)] },
      { place: 'study', time: 'dusk', say: 'He drew a table. Every pupil got one line, with the same boxes to fill in.', talk: ['alder', 'Neat work!'], do: 'Tap the table.', tap: 'table', things: [alder(18), rafe(38), a('table', 'table', 73, 34)] },
      { place: 'study', time: 'night', say: '“Who still owes a coin?” she asked. He looked down one column, and he knew.', talk: ['rafe', 'Only Tobin!'], do: 'Tap the table.', tap: 'table', things: [alder(18, { m: 'yay' }), rafe(38, { m: 'yay' }), a('table', 'table', 73, 34, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'Then came their things. A kite, a broken clock, nine odd socks. No box fits those!', do: 'What can hold anything? Tap it.', tap: 'chest', oops: { table: 'A table has the same boxes for everybody.' }, things: [juno(16), a('table', 'table', 42, 25), a('chest', 'chest', 68, 18), rafe(88, { m: 'sad' })] },
      { place: 'hall', time: 'night', say: 'So everybody got a trunk. Open one, and all your things are there at once.', do: 'Tap Tobin’s trunk.', tap: 't2', oops: { t1: 'That is Mira’s. Read the name.', t3: 'That is Juno’s. Read the name.' }, things: [a('t1', 'chest', 18, 22, { t: 'Mira' }), a('t2', 'chest', 44, 22, { t: 'Tobin' }), a('t3', 'chest', 70, 22, { t: 'Juno' }), rafe(90, { m: 'yay' }, 15)] },
      { place: 'hall', time: 'night', say: '“Who owns a kite?” He had to open every trunk. So he kept both: table and trunks.', do: 'Tap tired Rafe.', tap: 'rafe', things: [a('table', 'table', 20, 27), rafe(50, { m: 'sad' }), a('chest', 'chest', 80, 24)] },
    ],
    then: 'That night, something knocked under the floor. Three times…',
    words: [
      { art: 'table', here: 'The table', word: 'SQL database', real: 'Rows and columns, with rules. Good at questions across everything.' },
      { art: 'chest', here: 'The trunk', word: 'document database', real: 'One thing, kept whole, in any shape. Quick when you know its name.' },
      { art: 'table', m: 'yay', here: 'The same boxes for everybody', word: 'schema', real: 'The list of columns, and what may go in each one.' },
    ],
  },
  {
    slug: 'message-queues', topic: 'Message queues', color: 'pink', cover: 2,
    what: 'A message queue is a list of jobs. One program puts jobs in, and another does them when it can.',
    why: 'Slow work, such as emails and videos, then never makes a person wait. And a crash loses nothing.',
    title: 'The shelf of little notes', ask: 'How do you do slow work without making people wait?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The Winter Feast was near, and Tobin baked the cakes. Everybody stood and waited.', talk: ['tobin', 'I can only bake one!'], do: 'Tap poor Tobin.', tap: 'tobin', things: [tobin(18, { m: 'sad' }), a('guest1', 'guest1', 44, 16), juno(64), a('guest2', 'guest2', 84, 16)] },
      { place: 'hall', time: 'dusk', say: '“Do not wait,” said Mira. “Leave a note on the shelf, and go and play.”', do: 'Tap the shelf.', tap: 'shelf', things: [mira(18), a('shelf', 'shelf', 54, 42, { y: 15 }), a('n1', 'letter', 45, 15, { y: 22.5, t: '1' }), juno(88, { m: 'yay' })] },
      { place: 'hall', time: 'dusk', say: 'Now Tobin could bake in peace. He always took the oldest note first.', do: 'Which note is the oldest? Tap it.', tap: 'n1', oops: { n2: 'Number 1 has waited longer.', n3: 'That is the newest one.' }, things: [tobin(14), a('shelf', 'shelf', 60, 62, { y: 12 }), ...[1, 2, 3].map((n, i) => a(`n${n}`, 'letter', 41 + i * 19, 16, { y: 23.6, t: String(n) }))] },
      { place: 'hall', time: 'night', say: 'Halfway through number 2, he fell asleep. But the note was still on the shelf.', talk: ['rafe', 'I will do it.'], do: 'Tap note number 2.', tap: 'n2', oops: { n3: 'Number 2 is not finished yet.' }, things: [tobin(14, { m: 'sleep' }), a('shelf', 'shelf', 44, 41, { y: 6 }), a('n2', 'letter', 35, 15, { y: 13.4, t: '2' }), a('n3', 'letter', 53, 15, { y: 13.4, t: '3' }), rafe(86)] },
      { place: 'hall', time: 'night', say: 'But Tobin’s cake was in the oven already. So Juno got two!', talk: ['juno', 'I only asked for one!'], do: 'Write down what is done. Tap the book.', tap: 'book', things: [juno(16), a('c1', 'cake', 36, 16), a('c2', 'cake', 54, 16), a('book', 'book', 80, 30)] },
    ],
    then: 'Then the knocking came again. This time, it came from behind the oven…',
    words: [
      { art: 'shelf', here: 'The shelf', word: 'message queue', real: 'It keeps the jobs safe until somebody has time for them.' },
      { art: 'tobin', here: 'Tobin, baking', word: 'worker', real: 'A program that takes one job, does it, and takes the next.' },
      { art: 'letter', t: '2', here: 'The note stays until it is done', word: 'acknowledge', real: 'A job is only removed when the worker says “finished”.' },
      { art: 'cake', here: 'Two cakes', word: 'at least once', real: 'A job can be done twice. So remember which ones are done.' },
    ],
  },
  {
    slug: 'rate-limiting', topic: 'Rate limiting', color: 'yellow', cover: 2,
    what: 'A rate limit says how many requests one caller may send in a certain time.',
    why: 'Without one, a single broken script or a password guesser can take your app away from everybody.',
    title: 'The pen that would not stop', ask: 'What if one person asks too much?',
    scenes: [
      { place: 'study', time: 'night', say: 'Tobin put a spell on a pen: “Ask the professor who is knocking.” So it did. Again. And again.', do: 'Tap the pen.', tap: 'quill', things: [tobin(18), a('quill', 'quill', 44, 16), letter(64, 10), a('l2', 'letter', 85, 17, { y: 22 })] },
      { place: 'study', time: 'night', say: 'A thousand letters came! Nobody else could get an answer.', talk: ['alder', 'Stop! I cannot think!'], do: 'Tap the professor.', tap: 'alder', things: [alder(22, { m: 'sad' }), a('l1', 'letter', 47, 15, { y: 4 }), a('l2', 'letter', 60, 15, { y: 13 }), a('l3', 'letter', 71, 15, { y: 2 }), a('l4', 'letter', 45, 15, { y: 19 }), juno(89, { m: 'sad' })] },
      { place: 'yard', time: 'night', say: 'So Mr Button gave everybody a bowl with three coins. One letter costs one coin.', do: 'Tap the bowl.', tap: 'bowl', things: [button(20), a('bowl', 'bowl', 50, 24, { t: '3' }), juno(80)] },
      { place: 'yard', time: 'night', say: 'The pen sent three letters. Then its bowl was empty, and number four came back.', talk: ['button', 'Too many! Wait.'], do: 'Tap the letter that came back.', tap: 'letter', things: [button(20), a('bowl', 'bowl', 47, 22, { t: '0' }), letter(66, 10, { m: 'sad' }), a('quill', 'quill', 87, 16)] },
      { place: 'yard', time: 'night', say: 'Every minute, one coin drops back in. Juno asks so little that she never has to wait.', do: 'Tap the coin.', tap: 'coin', things: [button(20, { m: 'yay' }), a('coin', 'coin', 50, 9, { y: 22 }), a('bowl', 'bowl', 50, 24, { t: '1' }), juno(80, { m: 'yay' })] },
    ],
    then: 'At last it was quiet. And now they all heard it: the knocking was in the walls…',
    words: [
      { art: 'bowl', t: '3', here: 'The bowl of coins', word: 'token bucket', real: 'Each request costs a token. New tokens come slowly, up to a limit.' },
      { art: 'letter', m: 'sad', here: 'The letter that came back', word: '429 Too Many Requests', real: 'The answer that says: you ask too much, try again later.' },
      { art: 'button', here: 'Mr Button counts at the gate', word: 'API gateway', real: 'One place in front of your apps that checks every request.' },
    ],
  },
  {
    slug: 'microservices', topic: 'Microservices', color: 'orange', cover: 3,
    what: 'Microservices split one app into small apps. Each does one job, and they talk over the network.',
    why: 'Big teams can then work apart. But it brings new problems, and most small apps are better off without it.',
    title: 'One big room, or many small ones', ask: 'Should one app do everything?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'At Moonwell, cooking, letters and spells all happened in one big room. It was simple.', talk: ['hazel', 'We just call out!'], do: 'Tap Professor Hazel.', tap: 'hazel', things: [a('pot', 'pot', 16, 20), a('hazel', 'hazel', 40, 16), a('linden', 'linden', 62, 16), a('quill', 'quill', 84, 15)] },
      { place: 'hall', time: 'dusk', say: 'Then the soup boiled over. The room was full of smoke, and all the work had to stop.', do: 'Tap the pot.', tap: 'pot', things: [a('pot', 'pot', 20, 26), a('hazel', 'hazel', 48, 16, { m: 'sad' }), a('linden', 'linden', 68, 16, { m: 'sad' }), a('letter', 'letter', 88, 16, { m: 'sad' })] },
      { place: 'hall', time: 'night', say: 'So each job got a room of its own, with a small hatch to ask through.', do: 'Who sends the letters? Tap that room.', tap: 'r2', oops: { r1: 'That one makes the soup.', r3: 'That one makes the spells.' }, things: [a('r1', 'cell', 19, 27, { t: 'soup' }), a('r2', 'cell', 50, 27, { t: 'post' }), a('r3', 'cell', 81, 27, { t: 'spells' })] },
      { place: 'hall', time: 'night', say: 'The next day, the soup boiled over again. But this time, the letters still flew!', do: 'Tap the letter.', tap: 'letter', things: [a('r1', 'cell', 19, 27, { t: 'soup', m: 'sad' }), a('r2', 'cell', 50, 27, { t: 'post' }), a('letter', 'letter', 50, 14, { y: 31 }), a('r3', 'cell', 81, 27, { t: 'spells' })] },
      { place: 'hall', time: 'night', say: 'But now nobody could just call out. Every question was a letter, and some got lost.', talk: ['linden', 'I am still waiting…'], do: 'Tap Professor Linden.', tap: 'linden', things: [a('linden', 'linden', 20, 16, { m: 'sad' }), a('letter', 'letter', 50, 16, { m: 'sad' }), a('r1', 'cell', 80, 29, { t: 'soup' })] },
      { place: 'hall', time: 'night', say: '“Start with one tidy room,” said Professor Alder. “Build a second when you really need it.”', do: 'Tap the professor.', tap: 'alder', things: [mira(16), alder(38), a('r1', 'cell', 73, 36, { t: 'all' })] },
    ],
    then: 'Behind the new wall, they found an old door. And something knocked from the other side…',
    words: [
      { art: 'cell', t: 'all', here: 'One big room', word: 'monolith', real: 'One app that does everything. Simple, and a good way to start.' },
      { art: 'cell', t: 'post', here: 'A room for one job', word: 'microservice', real: 'A small app with one job, and usually its own database.' },
      { art: 'letter', m: 'sad', here: 'A question that got lost', word: 'network failure', real: 'A call to another app can be slow, or fail. Always plan for it.' },
    ],
  },
  {
    slug: 'solid', topic: 'SOLID and design patterns', color: 'lilac', cover: 6,
    what: 'SOLID is five rules for code that is easy to change. Design patterns are known answers to problems that keep coming back.',
    why: 'Most of your work will be changing old code. Interviewers ask about this in object-oriented design rounds.',
    title: 'The castle that wanted to grow', ask: 'How do you write code that is easy to change?',
    scenes: [
      { place: 'meadow', time: 'night', say: 'They opened the door. Nobody was there. The castle itself had been knocking!', talk: ['castle', 'I want to grow. I am stuck!'], do: 'Tap the castle.', tap: 'castle', things: [mira(16), a('castle', 'castle', 52, 26), rafe(86)] },
      { place: 'yard', time: 'night', say: 'One big stone was the door, the stairs and the roof. Move the door, and the roof fell!', do: 'Cut it up. Tap the stone.', tap: 'b1', things: [mira(16), a('b1', 'block', 53, 40, { t: 'door stairs roof', m: 'sad' }), tobin(87, { m: 'sad' })] },
      { place: 'yard', time: 'night', say: 'Now each stone had one job. To build higher, they added a new one and changed nothing below.', do: 'Tap the new stone.', tap: 'b3', oops: { b1: 'That one works. Leave it alone.', b2: 'That one works. Leave it alone.' }, things: [juno(16), a('b1', 'block', 53, 30, { t: 'door' }), a('b2', 'block', 53, 30, { t: 'stairs', y: 11.4 }), a('b3', 'block', 53, 30, { t: 'tower', y: 22.8, m: 'yay' }), rafe(87)] },
      { place: 'yard', time: 'night', say: 'Any door must do what a door does. But one was only painted on the wall!', do: 'Tap the door that really opens.', tap: 'd2', oops: { d1: 'Bump! That one is only paint.' }, things: [tobin(16), a('d1', 'door', 44, 21), a('d2', 'door', 72, 21, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'Juno only wanted the library. But they gave her keys for the whole castle!', talk: ['juno', 'I need just one!'], do: 'Give her the small one. Tap it.', tap: 'k1', oops: { k2: 'Too many! She only needs the library.' }, things: [juno(18), a('k1', 'key', 46, 17, { y: 4 }), a('k2', 'chest', 77, 28, { t: '40 keys' })] },
      { place: 'hall', time: 'night', say: 'The old lights were built into the wall. Now there was a simple hook, and any light fits.', do: 'Hang one up. Tap the lantern.', tap: 'lantern', things: [mira(18), a('hook', 'hook', 50, 16, { y: 20, t: 'light' }), a('lantern', 'lantern', 74, 12, { y: 3 }), a('lamp', 'lamp', 90, 12)] },
      { place: 'meadow', time: 'dawn', say: 'The castle stretched, and grew a whole new wing. And the knocking stopped.', do: 'Tap the castle.', tap: 'castle', things: [mira(12, { m: 'yay' }, 14), a('castle', 'castle', 49, 44), rafe(84, { m: 'yay' }, 14)] },
    ],
    then: 'It was quiet at last. But in the third year, somebody began to write on a wall…',
    words: [
      { art: 'block', t: 'door', here: 'One stone, one job', word: 'S: single responsibility', real: 'A piece of code should have only one reason to change.' },
      { art: 'block', t: 'tower', m: 'yay', here: 'Add a stone, change nothing below', word: 'O: open/closed', real: 'Add new things with new code. Leave the working code alone.' },
      { art: 'door', m: 'yay', here: 'A door must open', word: 'L: Liskov substitution', real: 'If something calls itself a door, it must work wherever a door works.' },
      { art: 'key', here: 'Only the key she needs', word: 'I: interface segregation', real: 'Do not make code depend on things it never uses.' },
      { art: 'hook', t: 'light', here: 'A hook for any light', word: 'D: dependency inversion', real: 'Depend on a simple promise, and plug the real thing in.' },
    ],
  },
  {
    slug: 'browser', topic: 'How browsers draw a page', color: 'yellow', cover: 4,
    what: 'The browser turns your HTML and CSS into a picture. It reads, measures, and then paints.',
    why: 'When a page is slow, jumps or flickers, one of these steps is doing too much work.',
    title: 'The wall that painted itself', ask: 'How does code become a picture?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The third year began. In the great hall stood a white wall that could paint itself.', talk: ['mira', 'But how?'], do: 'Tap the wall.', tap: 'wall', things: [mira(16), wall(58), juno(90, {}, 15)] },
      { place: 'hall', time: 'dusk', say: 'It needed a list: a sky, a house, a door. It read the list from the top.', do: 'Give it the list. Tap it.', tap: 'scroll', things: [juno(14), a('scroll', 'scroll', 34, 17), wall(69)] },
      { place: 'hall', time: 'dusk', say: 'First it wrote down what is inside what. The house is in the picture. And the door?', do: 'What is the door in? Tap it.', tap: 'b3', oops: { b1: 'Yes, but it is in something smaller first.', b2: 'A door in the sky? Look again.' }, things: [mira(14), a('b1', 'block', 57, 28, { t: 'picture', y: 26 }), a('b2', 'block', 40, 25, { t: 'sky', y: 13 }), a('b3', 'block', 74, 25, { t: 'house', y: 13 }), a('b4', 'block', 74, 25, { t: 'door', y: 0, m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'The style book said how big and which colour. So the wall measured where each thing goes.', do: 'Tap the book.', tap: 'book', things: [a('book', 'book', 19, 27), wall(66, { t: 'plan' })] },
      { place: 'hall', time: 'night', say: 'Only then did it paint. And everybody clapped!', do: 'Tap the wall.', tap: 'wall', things: [mira(13, { m: 'yay' }), wall(50, { m: 'yay' }), juno(88, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: '“Change it a little,” said Juno. A wider house moves everything. A pink door moves nothing.', do: 'Which change is quick? Tap it.', tap: 'c1', oops: { c2: 'Then it must measure everything again.' }, things: [juno(14), a('c1', 'card', 43, 32, { t: 'pink door', y: 6 }), a('c2', 'card', 79, 32, { t: 'wide house', y: 6 })] },
    ],
    then: 'In the morning, somebody had scratched tiny dots under the picture…',
    words: [
      { art: 'block', t: 'house', here: 'What is inside what', word: 'DOM', real: 'The tree of elements that the browser builds from your HTML.' },
      { art: 'book', here: 'The style book', word: 'CSS', real: 'The rules for size, place and colour. The page waits for them.' },
      { art: 'wall', t: 'plan', here: 'Measuring', word: 'layout', real: 'Working out the size and place of every box. It can be slow.' },
      { art: 'wall', m: 'yay', here: 'Painting', word: 'paint', real: 'Filling in the colours. A new colour needs this, but no measuring.' },
    ],
  },
  {
    slug: 'event-loop', topic: 'JavaScript and the event loop', color: 'sky', cover: 3,
    what: 'JavaScript does one thing at a time. The event loop decides what comes next.',
    why: 'It explains frozen pages, code that runs in a strange order, and old answers that arrive late.',
    title: 'Tobin and the two baskets', ask: 'How can one worker do many things?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Tobin looked after the wall, all by himself. He could do only one thing at a time.', do: 'Tap Tobin.', tap: 'tobin', things: [tobin(20), wall(65, { m: 'yay' })] },
      { place: 'hall', time: 'dusk', say: 'Juno wanted soup. Soup takes long! So he put it on the fire, and did not wait.', talk: ['tobin', 'The bell will call me.'], do: 'Tap the pot.', tap: 'pot', things: [tobin(30), a('pot', 'pot', 55, 19), a('bell', 'bell', 75, 13), juno(91, {}, 14)] },
      { place: 'hall', time: 'night', say: 'The bell rang while he was painting. So the note about the soup waited in a basket.', do: 'Tap the basket.', tap: 'basket', things: [tobin(16), wall(46, { m: 'yay' }, 38), a('basket', 'basket', 82, 21, { m: 'ok' }), a('bell', 'bell', 82, 11, { y: 25 })] },
      { place: 'hall', time: 'night', say: 'There were two baskets. “Promises come first,” said Professor Linden. “Always. Then the rest.”', do: 'Which basket is first? Tap it.', tap: 'b1', oops: { b2: 'That one waits until the promises are done.' }, things: [a('linden', 'linden', 14, 16), a('b1', 'basket', 46, 29, { m: 'ok', t: 'promises' }), a('b2', 'basket', 80, 29, { m: 'ok', t: 'the rest' })] },
      { place: 'hall', time: 'night', say: 'Then he got a thousand sums to do. The wall froze, and nobody got an answer.', talk: ['tobin', 'Not now!'], do: 'Tap poor Tobin.', tap: 'tobin', things: [tobin(28, { m: 'sad' }), wall(66, { m: 'sad' }), juno(92, { m: 'sad' }, 13)] },
      { place: 'hall', time: 'night', say: 'So he did ten sums, looked up, and did ten more. And the wall moved again.', do: 'Tap the wall.', tap: 'wall', things: [tobin(18, { m: 'yay' }), wall(57, { m: 'yay' }), juno(90, { m: 'yay' }, 15)] },
    ],
    then: 'That night, the dots came back. And this time there were more of them…',
    words: [
      { art: 'tobin', here: 'Tobin, all by himself', word: 'main thread', real: 'One line of work for your code, the clicks and the painting.' },
      { art: 'basket', m: 'ok', t: 'promises', here: 'The first basket', word: 'microtasks', real: 'What waits after an `await` or `then`. All of it runs first.' },
      { art: 'basket', m: 'ok', t: 'the rest', here: 'The second basket', word: 'tasks', real: 'Timers and clicks. One is taken at a time.' },
      { art: 'wall', m: 'sad', here: 'The frozen wall', word: 'long task', real: 'Work of more than 50 ms. The page cannot answer meanwhile.' },
    ],
  },
  {
    slug: 'components', topic: 'Components and state', color: 'pink', cover: 3,
    what: 'A component is a piece of a page that you make once and use many times. State is what it remembers.',
    why: 'React, Vue, Angular and Svelte are all built on this. Most bugs come from state in the wrong place.',
    title: 'The stamp and the lanterns', ask: 'How do you build a big page from small pieces?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The wall needed a hundred lanterns. Mira painted three by hand, and her arm hurt.', talk: ['mira', 'Ninety-seven more?'], do: 'Tap poor Mira.', tap: 'mira', things: [mira(18, { m: 'sad' }), lamp1(46), lamp2(64), lamp3(82)] },
      { place: 'hall', time: 'dusk', say: '“Make a stamp!” said Juno. You cut it once. Then you press it as often as you like.', do: 'Tap the stamp.', tap: 'stamp', things: [mira(16, { m: 'yay' }), a('stamp', 'stamp', 50, 22), juno(84)] },
      { place: 'hall', time: 'dusk', say: 'They wanted one for Tobin too. The stamp stayed the same. Only the name on the card changed.', do: 'Tap the card.', tap: 'card', things: [juno(16), a('stamp', 'stamp', 42, 19), a('card', 'card', 73, 34, { t: 'name: Tobin', y: 6 })] },
      { place: 'hall', time: 'night', say: 'Each lantern remembers if it is on. Touch one, and only that one changes.', do: 'One is still dark. Tap it.', tap: 'l2', oops: { l1: 'That one is on already.', l3: 'That one is on already.' }, things: [lamp1(30), lamp2(50, { m: 'sad' }), lamp3(70), juno(89)] },
      { place: 'hall', time: 'night', say: 'How many are on? Tobin and Rafe each kept a list. And the two lists did not agree!', do: 'Do not write it down. Count! Tap a lantern.', tap: ['l1', 'l2', 'l3'], oops: { c1: 'That list is old.', c2: 'He counted one twice.' }, things: [tobin(12, { m: 'sad' }, 14), a('c1', 'card', 15, 21, { t: '2 are on', y: 27 }), lamp1(34), lamp2(50), lamp3(66), rafe(88, { m: 'sad' }, 14), a('c2', 'card', 85, 21, { t: '4 are on', y: 27 })] },
      { place: 'hall', time: 'night', say: 'So they hung up one sign, where both could see it. One truth, in one place.', do: 'Tap the sign.', tap: 'sign', things: [tobin(20, { m: 'yay' }), a('sign', 'sign', 51, 24, { t: '3 on' }), rafe(82, { m: 'yay' })] },
    ],
    then: 'Rafe pressed paper on the strange dots, and looked. “These are no scratches,” he said. “It is writing.”',
    words: [
      { art: 'stamp', here: 'The stamp', word: 'component', real: 'A function that gives back a piece of the page.' },
      { art: 'card', t: 'name', here: 'The card', word: 'props', real: 'What you hand to a component from outside. It does not change them.' },
      { art: 'lantern', here: 'On or off', word: 'state', real: 'What a component remembers. When it changes, that piece is drawn again.' },
      { art: 'sign', t: '3', here: 'One sign for both', word: 'lifting state up', real: 'Keep shared state in the nearest parent, and hand it down.' },
    ],
  },
  {
    slug: 'web-performance', topic: 'Fast pages', color: 'orange', cover: 1,
    what: 'A fast page shows the main thing early, answers a tap at once, and does not jump.',
    why: 'People leave slow pages. Google also looks at these three things when it ranks a site.',
    title: 'The heavy sack', ask: 'Why is a page slow, and what helps most?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'People from the town came to see the wall. But it stayed white, and they turned to go.', talk: ['guest1', 'Broken?'], do: 'Tap the wall.', tap: 'wall', things: [a('guest1', 'guest1', 15, 16, { m: 'sad' }), wall(52, { m: 'sad' }, 42), a('guest2', 'guest2', 88, 16, { m: 'sad' })] },
      { place: 'yard', time: 'dusk', say: 'Outside, Tobin pulled a huge sack. In it were all the pictures, for the whole year!', talk: ['tobin', 'It is so heavy!'], do: 'Tap the sack.', tap: 'sack', things: [tobin(25, { m: 'sad' }), a('sack', 'sack', 64, 34, { t: 'all' })] },
      { place: 'yard', time: 'dusk', say: '“Bring one picture first,” said Rafe. “The others can come later.”', do: 'Which one do they need now? Tap it.', tap: 's1', oops: { s2: 'Nobody looks at that one today.', s3: 'Nobody looks at that one today.' }, things: [rafe(13), a('s1', 'sack', 39, 18, { t: 'today' }), a('s2', 'sack', 62, 18, { t: 'winter' }), a('s3', 'sack', 85, 18, { t: 'summer' })] },
      { place: 'hall', time: 'night', say: 'Then a late picture pushed everything down. Juno wanted the lantern, and hit the bell!', talk: ['juno', 'It jumped away!'], do: 'Tap Juno.', tap: 'juno', things: [juno(28, { m: 'sad' }), a('snap', 'snap', 60, 15, { y: 14, t: 'late' }), a('bell', 'bell', 60, 12), a('lantern', 'lantern', 83, 11)] },
      { place: 'hall', time: 'night', say: 'So they kept an empty place for each late picture. Now nothing had to move.', do: 'Tap the empty place.', tap: 'wall', things: [juno(16, { m: 'yay' }), wall(50, {}, 32), a('lantern', 'lantern', 83, 12)] },
      { place: 'hall', time: 'night', say: 'They did not guess. They counted: eight breaths before, and only two breaths now.', do: 'Tap the clock.', tap: 'clock', things: [rafe(18, { m: 'yay' }), a('clock', 'clock', 49, 24), tobin(80, { m: 'yay' })] },
    ],
    then: 'In the crowd stood a woman who did not look at the wall. She touched it…',
    words: [
      { art: 'wall', m: 'sad', here: 'The white wall', word: 'LCP', real: 'How long until the biggest thing shows. Good: 2.5 seconds or less.' },
      { art: 'bell', here: 'Ring, and wait', word: 'INP', real: 'How long until the page reacts to a tap. Good: 200 ms or less.' },
      { art: 'snap', t: 'late', here: 'The jump', word: 'CLS', real: 'How much things move by themselves. Good: 0.1 or less.' },
      { art: 'sack', t: 'today', here: 'Only what they need now', word: 'code splitting', real: 'Send the code for this page first, and the rest when it is needed.' },
    ],
  },
  {
    slug: 'accessibility', topic: 'Accessibility', color: 'lilac', cover: 1,
    what: 'An accessible page works for everybody, also without a mouse, without seeing or without hearing.',
    why: 'About one person in six lives with a disability. In many places the law asks for it too.',
    title: 'The dots under the picture', ask: 'Can everybody use what you build?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Her name was Vera, and she could not see. She read with her fingers.', talk: ['vera', 'What does it show?'], do: 'Tap Vera.', tap: 'vera', things: [a('vera', 'vera', 24, 16), wall(72, { m: 'yay' })] },
      { place: 'hall', time: 'dusk', say: 'The dots were words! Mr Button had made them each night, for his sister Vera.', talk: ['button', 'Shh! It was me.'], do: 'Tap the dots.', tap: 'dots', things: [button(26), a('dots', 'dots', 55, 26, { y: 6 }), a('vera', 'vera', 85, 16, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'So the children wrote words for each new picture. But which words really help?', do: 'What tells her the most? Tap it.', tap: 'c1', oops: { c2: 'That says nothing about the picture.' }, things: [a('vera', 'vera', 13, 16), a('c1', 'card', 45, 34, { t: 'a red house', y: 6 }), a('c2', 'card', 81, 33, { t: 'image 7', y: 6 })] },
      { place: 'hall', time: 'night', say: 'Two buttons looked the same. But one was only painted on, and her hands found nothing.', do: 'Tap the real button.', tap: 'b2', oops: { b1: 'That one is only paint.' }, things: [a('vera', 'vera', 13, 16), a('b1', 'card', 45, 30, { t: 'start', y: 6 }), a('b2', 'block', 81, 30, { t: 'start', m: 'yay', y: 6 })] },
      { place: 'hall', time: 'night', say: 'Tobin had soup in one hand. So he went from button to button with just one key.', do: 'Tap the key.', tap: 'k1', things: [tobin(18, { has: 'soup' }), a('k1', 'strip', 47, 17, { t: 'Tab' }), a('b1', 'block', 79, 30, { t: 'start', m: 'yay', y: 3 })] },
      { place: 'hall', time: 'night', say: 'What was made for Vera helped them all: clear names, real buttons, strong colours.', do: 'Tap the wall.', tap: 'wall', things: [a('vera', 'vera', 14, 16, { m: 'yay' }), wall(51, { m: 'yay' }), button(88, { m: 'yay' })] },
    ],
    then: '“Now show it to the whole town,” said Vera. “Tomorrow!” And Tobin went pale…',
    words: [
      { art: 'dots', here: 'The dots', word: 'alt text', real: 'Words for a picture. A screen reader says them aloud.' },
      { art: 'block', t: 'start', m: 'yay', here: 'A real button', word: 'semantic HTML', real: 'Use `button`, `a` and `label`. They already work with keys and screen readers.' },
      { art: 'strip', t: 'Tab', here: 'One key', word: 'keyboard access', real: 'Everything must work with Tab, Enter, Space and Escape.' },
    ],
  },
  {
    slug: 'testing', topic: 'Testing', color: 'lime', cover: 4,
    what: 'A test is a small program that uses your code, and says when the answer is wrong.',
    why: 'You can then change old code without fear. Most teams will not merge work without tests.',
    title: 'The night before the show', ask: 'How do you know it still works?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Tomorrow the whole town would come. Would it all work? Nobody could say.', talk: ['tobin', 'I feel sick.'], do: 'Tap Tobin.', tap: 'tobin', things: [tobin(22, { m: 'sad' }), wall(66, { m: 'yay' })] },
      { place: 'study', time: 'dusk', say: 'Rafe wrote down what must happen: “Touch the lantern, and it lights up.”', do: 'Tap his list.', tap: 'scroll', things: [rafe(20), a('scroll', 'scroll', 51, 22), a('lantern', 'lantern', 83, 14)] },
      { place: 'hall', time: 'night', say: 'A little spell tried each part by itself. It was done in one breath!', do: 'Tap the spell.', tap: 'spark', things: [a('spark', 'spark', 18, 15, { y: 8 }), lamp1(42), a('bell', 'bell', 63, 14), a('book', 'book', 86, 20)] },
      { place: 'hall', time: 'night', say: 'Then they played the whole show once, from the gate to the last light. That took longer.', do: 'Start the show. Tap the gate.', tap: 'gate', things: [a('gate', 'gate', 18, 24, { m: 'yay' }), mira(44), wall(76, { m: 'yay' }, 40)] },
      { place: 'hall', time: 'night', say: 'One lantern stayed dark! How good that it was tonight, and not tomorrow.', do: 'Find it, and tap it.', tap: 'l3', oops: { l1: 'That one works.', l2: 'That one works.', l4: 'That one works.' }, things: [juno(12, {}, 15), lamp1(32), lamp2(50), lamp3(68, { m: 'sad' }), a('l4', 'lantern', 86, 12)] },
      { place: 'hall', time: 'night', say: 'They mended it, and kept the test. If it ever breaks again, they will know at once.', do: 'Tap the list.', tap: 'scroll', things: [juno(18, { m: 'yay' }), a('scroll', 'scroll', 49, 23), rafe(80, { m: 'yay' })] },
      { place: 'hall', time: 'dawn', say: 'And the show? It was wonderful. Vera read every picture aloud, and the town cheered.', do: 'Tap Vera.', tap: 'vera', things: [a('vera', 'vera', 16, 16, { m: 'yay' }), wall(55, { m: 'yay' }), mira(89, { m: 'yay' }, 15)] },
    ],
    then: 'All was well at Moonwell. Until one evening, when there was one bowl of soup too many…',
    words: [
      { art: 'spark', here: 'The quick little spell', word: 'unit test', real: 'Tries one small piece by itself. Fast, so you have many.' },
      { art: 'gate', m: 'yay', here: 'The whole show', word: 'end-to-end test', real: 'Uses the real app in a real browser. Slow, so you have a few.' },
      { art: 'scroll', here: 'The test they kept', word: 'regression test', real: 'Written for a bug, so the same bug cannot come back unseen.' },
    ],
  },
  {
    slug: 'sql-joins', topic: 'SQL joins', color: 'sky', cover: 2,
    what: 'A join puts two tables side by side, and matches the rows that belong together.',
    why: 'Each fact lives in one table. Nearly every real question needs two or three of them at once.',
    title: 'The bed without a name', ask: 'How do you ask two lists one question?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'It was the fourth year. At supper, there was one bowl of soup too many.', talk: ['juno', 'Who is that for?'], do: 'Tap the bowl.', tap: 'soup', things: [juno(19), a('soup', 'soup', 50, 20), tobin(81)] },
      { place: 'study', time: 'dusk', say: 'Rafe had two lists. One said who lives here. The other said which beds are used.', do: 'Tap Rafe.', tap: 'rafe', things: [a('table', 'table', 20, 27), a('c1', 'card', 20, 26, { t: 'names', y: 25 }), rafe(50), a('t2', 'table', 80, 27), a('c2', 'card', 80, 26, { t: 'beds', y: 25 })] },
      { place: 'study', time: 'night', say: 'Each pupil had a number, and each bed had one too. The same number means: they belong together.', do: 'Tobin is number 2. Tap his bed.', tap: 'b2', oops: { b1: 'That is number 1. Look for a 2.', b3: 'That is number 3. Look for a 2.' }, things: [tobin(16), a('c1', 'card', 16, 24, { t: 'number 2', y: 28 }), a('b1', 'block', 47, 22, { t: 'bed 1', y: 4 }), a('b2', 'block', 86, 22, { t: 'bed 2', y: 4 }), a('b3', 'block', 66, 22, { t: 'bed 3', y: 18 })] },
      { place: 'study', time: 'night', say: 'Soon each bed had a name beside it. But one bed had none, and it was still warm!', talk: ['rafe', 'Nobody lives there!'], do: 'Tap the bed without a name.', tap: 'b4', oops: { b1: 'That one is Mira’s.', b2: 'That one is Tobin’s.' }, things: [rafe(15), a('b1', 'block', 58, 40, { t: 'Mira 1', y: 24 }), a('b2', 'block', 58, 40, { t: 'Tobin 2', y: 13 }), a('b4', 'block', 58, 40, { t: '? 4', y: 2, m: 'sad' })] },
      { place: 'study', time: 'night', say: '“If I only write down the pairs, I never see it,” said Rafe.', do: 'Which list shows the empty place?', tap: 'c2', oops: { c1: 'Then the odd bed is gone, and the secret too.' }, things: [rafe(14), a('c1', 'card', 46, 34, { t: 'only pairs', y: 6 }), a('c2', 'card', 81, 33, { t: 'all beds', y: 6 })] },
    ],
    then: 'Somebody was sleeping at Moonwell in secret. And that somebody liked soup…',
    words: [
      { art: 'card', t: 'number 2', here: 'The same number', word: 'foreign key', real: 'A column that points to a row in another table, such as `pupil_id`.' },
      { art: 'table', here: 'Two lists, side by side', word: 'JOIN', real: 'Keeps only the pairs. A row with no partner is left out.' },
      { art: 'block', t: '? 4', m: 'sad', here: 'Every bed, also the odd one', word: 'LEFT JOIN', real: 'Keeps every row of the first table. Where there is no partner, you get `NULL`.' },
    ],
  },
  {
    slug: 'sql-grouping', topic: 'SQL grouping', color: 'yellow', cover: 1,
    what: 'Grouping puts rows into piles, and gives you one line for each pile: how many, how much, the highest.',
    why: 'Every report, chart and dashboard is built on it. It is also a favourite in SQL interviews.',
    title: 'Who eats the soup?', ask: 'How do you turn many rows into one number?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The cook wrote down every bowl of soup. The list was as long as the hall!', talk: ['rafe', 'I cannot read all this.'], do: 'Tap the long list.', tap: 'long', things: [rafe(17, { m: 'sad' }), a('long', 'long', 62, 56)] },
      { place: 'hall', time: 'dusk', say: 'So he cut it up, and made a pile for each tower.', do: 'This one is for the North. Tap its pile.', tap: 'p1', oops: { p2: 'Those are the bowls of the South.', p3: 'Those are the bowls of the East.' }, things: [a('n', 'card', 50, 26, { t: 'North', y: 32 }), a('p1', 'basket', 20, 24, { t: 'North' }), a('p2', 'basket', 50, 24, { t: 'South' }), a('p3', 'basket', 80, 24, { t: 'East' })] },
      { place: 'hall', time: 'night', say: 'Then he counted each pile. In every tower there are twelve hungry pupils.', do: 'Which tower eats one too many?', tap: 'p3', oops: { p1: 'Twelve pupils, twelve bowls. That is right.', p2: 'Twelve pupils, twelve bowls. That is right.' }, things: [a('p1', 'basket', 20, 25, { t: 'North 12' }), a('p2', 'basket', 50, 25, { t: 'South 12' }), a('p3', 'basket', 80, 25, { t: 'East 13' })] },
      { place: 'hall', time: 'night', say: '“Now a pile for each evening,” said Rafe. “And I keep only what is more than twelve.”', do: 'Tap the pile that he keeps.', tap: 'p2', oops: { p1: 'That is just twelve. He lets it go.', p3: 'That is just twelve. He lets it go.' }, things: [rafe(12, {}, 16), a('p1', 'basket', 35, 22, { t: 'Mon 12' }), a('p2', 'basket', 60, 22, { t: 'Tue 13' }), a('p3', 'basket', 86, 22, { t: 'Wed 12' })] },
      { place: 'hall', time: 'night', say: 'And who took the last bowl, on each of those evenings? Small steps led up to the old library.', do: 'Tap the door.', tap: 'door', things: [mira(18), rafe(42), a('door', 'door', 79, 27)] },
    ],
    then: 'In the library lay a book with twenty thousand lines. And not one ribbon in it…',
    words: [
      { art: 'basket', t: 'North', here: 'A pile for each tower', word: 'GROUP BY', real: 'Rows with the same value go together. You get one line for each group.' },
      { art: 'basket', t: 'East 13', here: 'Count each pile', word: 'count, sum, max', real: 'Aggregate functions: many rows go in, one value comes out.' },
      { art: 'basket', t: 'Tue 13', here: 'Keep only the big piles', word: 'HAVING', real: 'Chooses between groups. `WHERE` chooses between rows, before there are groups.' },
    ],
  },
  {
    slug: 'sql-indexes', topic: 'SQL indexes', color: 'orange', cover: 2,
    what: 'An index is a small, sorted copy of a column that says where each row is. The database looks there first.',
    why: 'A missing index is the most common reason for a slow page. Adding it is often one line.',
    title: 'The book with no ribbons', ask: 'Why is my query slow?',
    scenes: [
      { place: 'study', time: 'night', say: 'Everybody who came to the library wrote their name in one huge book. Twenty thousand lines!', do: 'Tap the book.', tap: 'book', things: [juno(18), a('book', 'book', 62, 44)] },
      { place: 'study', time: 'night', say: 'Tobin started at the first line. When the clock rang, he was at line forty.', talk: ['tobin', 'This takes all year!'], do: 'Tap the clock.', tap: 'clock', things: [tobin(18, { m: 'sad' }), a('book', 'book', 51, 32), a('clock', 'clock', 84, 20)] },
      { place: 'study', time: 'night', say: 'Orla laughed. She made a thin little book: every name in order, and the line to look at.', talk: ['orla', 'Look here first.'], do: 'Tap the little book.', tap: 'tome', things: [a('orla', 'orla', 19, 17), a('tome', 'tome', 48, 17, { t: 'A–Z' }), a('book', 'book', 80, 34)] },
      { place: 'study', time: 'night', say: 'Names were quick to find now. But they wanted to know: who came last Tuesday?', do: 'Which little book helps? Tap it.', tap: 't2', oops: { t1: 'It is sorted by name. The Tuesdays are all over it.' }, things: [mira(16), a('t1', 'tome', 49, 21, { t: 'A–Z' }), a('t2', 'tome', 81, 21, { t: 'day' })] },
      { place: 'study', time: 'night', say: '“Let us make ten of them!” said Tobin. But then each new line must go into all ten.', talk: ['orla', 'And who writes that?'], do: 'Tap poor Orla.', tap: 'orla', things: [a('orla', 'orla', 17, 17, { m: 'sad' }), ...['A–Z', 'day', 'hour', 'age', 'hat'].map((t, i) => a(`t${i}`, 'tome', 38 + i * 13, 12, { t }))] },
      { place: 'study', time: 'night', say: 'So they kept two. They looked up last Tuesday, and found one line with no name. Just a small key!', do: 'Tap the key.', tap: 'key', things: [juno(18, { m: 'yay' }), a('key', 'key', 51, 20, { y: 8 }), tobin(83, { m: 'yay' })] },
    ],
    then: 'It was not a drawing. It was a real key. And under the roof stood a trunk…',
    words: [
      { art: 'book', here: 'Line after line', word: 'sequential scan', real: 'The database reads the whole table. Fine for 100 rows, bad for a million.' },
      { art: 'tome', t: 'A–Z', here: 'The thin little book', word: 'index', real: 'Sorted, so it finds a value in a few steps. It then jumps to the row.' },
      { art: 'orla', m: 'sad', here: 'Ten books to keep', word: 'write cost', real: 'Every new row must also go into every index. So make only those that you use.' },
    ],
  },
  {
    slug: 'mongodb', topic: 'MongoDB', color: 'lime', cover: 1,
    what: 'MongoDB keeps documents: whole things, with lists and smaller things inside, much like JSON.',
    why: 'Many teams use it, often with Node.js or Python. Its hardest question is what to put inside a document.',
    title: 'The trunk under the roof', ask: 'What do you keep together, and what apart?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Under the roof stood the trunks. There was one more trunk than there were pupils.', talk: ['mira', 'Whose is that?'], do: 'It has no name. Tap it.', tap: 't3', oops: { t1: 'That is Juno’s trunk.', t2: 'That is Rafe’s trunk.' }, things: [mira(13), a('t1', 'chest', 37, 22, { t: 'Juno' }), a('t2', 'chest', 62, 22, { t: 'Rafe' }), a('t3', 'chest', 87, 22)] },
      { place: 'hall', time: 'night', say: 'The key fitted! Everything of one person lay there together: a bowl, a book and a lantern.', do: 'Tap the open trunk.', tap: 'chest', things: [mira(14, { m: 'yay' }), a('chest', 'chest', 40, 25, { t: '?' }), a('bowl', 'soup', 63, 11), a('tome', 'tome', 77, 11), a('lantern', 'lantern', 91, 10)] },
      { place: 'hall', time: 'night', say: 'No two trunks were the same, and nobody minded. Juno had books. Ines had a kite.', do: 'Who has a kite? Tap her trunk.', tap: 't2', oops: { t1: 'Juno has books, not a kite.' }, things: [juno(14), a('t1', 'chest', 43, 27, { t: 'Juno' }), a('t2', 'chest', 80, 27, { t: 'Ines' })] },
      { place: 'hall', time: 'night', say: 'But each trunk also held all the school rules. Then one rule changed, and every copy was wrong!', talk: ['rafe', 'Thirty-six copies!'], do: 'Tap poor Rafe.', tap: 'rafe', things: [rafe(16, { m: 'sad' }), a('s1', 'scroll', 42, 19), a('s2', 'scroll', 64, 19), a('s3', 'scroll', 86, 19)] },
      { place: 'hall', time: 'night', say: 'So they hung the rules up once, for all. In the trunks lay only a note that said where.', do: 'Tap the rules.', tap: 'scroll', things: [a('t1', 'chest', 19, 24, { t: 'Juno' }), a('scroll', 'scroll', 51, 24, { y: 16 }), a('t2', 'chest', 82, 24, { t: 'Rafe' })] },
      { place: 'hall', time: 'night', say: 'And at the bottom of the secret trunk lay an old letter. “Dear Nell,” it began.', talk: ['juno', 'Her name is Nell!'], do: 'Tap the letter.', tap: 'letter', things: [juno(17, { m: 'yay' }), letter(50, 9), a('chest', 'chest', 81, 26)] },
    ],
    then: 'Now they had a name. But where was Nell? There were a hundred notes, and no answer…',
    words: [
      { art: 'chest', t: 'Juno', here: 'One trunk', word: 'document', real: 'One thing with all its details. Documents live in a collection, as rows live in a table.' },
      { art: 'soup', here: 'What lies inside', word: 'embedding', real: 'Keep it in the document when it belongs to one thing, and you read them together.' },
      { art: 'scroll', here: 'The rules on the wall', word: 'reference', real: 'Keep it once, and save only its `_id`, when many share it or when the list grows without end.' },
    ],
  },
  {
    slug: 'mongodb-aggregation', topic: 'MongoDB aggregation', color: 'pink', cover: 2,
    what: 'A pipeline is a row of small steps. Each step takes documents, changes them, and hands them on.',
    why: 'It is how MongoDB counts, groups and joins. If you know SQL, you already know most of the ideas.',
    title: 'Four helpers in a row', ask: 'How do you get one answer out of many documents?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Everybody had written a note about what they saw. A whole sack full, about all kinds of things.', talk: ['tobin', 'Where do we begin?'], do: 'Tap the sack.', tap: 'sack', things: [tobin(20), a('sack', 'sack', 64, 34, { t: 'notes' })] },
      { place: 'hall', time: 'night', say: '“Let us stand in a row,” said Mira. “I keep only the notes about Nell, and pass them on.”', do: 'Mira is the first. Tap her.', tap: 'mira', things: [a('sack', 'sack', 14, 21, { t: 'notes' }), mira(36), tobin(54, {}, 16), juno(72, {}, 16), rafe(90, {}, 15)] },
      { place: 'hall', time: 'night', say: 'Tobin made a pile for each place, and counted. Then Juno put the biggest pile in front.', do: 'Which pile goes in front? Tap it.', tap: 'p2', oops: { p1: 'Only 2 notes. Look for the most.', p3: 'Only 4 notes. Look for the most.' }, things: [juno(12, {}, 16), a('p1', 'basket', 36, 22, { t: 'yard 2' }), a('p2', 'basket', 61, 22, { t: 'tower 9' }), a('p3', 'basket', 86, 22, { t: 'lake 4' })] },
      { place: 'hall', time: 'night', say: 'Once they had tried it the other way: first count everything, then look for Nell. It took all night.', do: 'What should be the first step?', tap: 'c1', oops: { c2: 'Then everybody works with all the notes.' }, things: [mira(13), a('c1', 'card', 46, 34, { t: 'only Nell', y: 6 }), a('c2', 'card', 81, 33, { t: 'count all', y: 6 })] },
      { place: 'yard', time: 'night', say: 'Rafe took the first pile: the star tower! And there she sat. She had run away from the town.', talk: ['nell', 'Do I have to go?'], do: 'Tap Nell.', tap: 'nell', things: [a('tower', 'tower', 77, 26), a('nell', 'nell', 52, 16, { m: 'sad' }), rafe(18)] },
      { place: 'hall', time: 'dawn', say: 'Professor Alder smiled. “Who do you think put out that bowl every evening?” she asked.', talk: ['alder', 'It was always yours.'], do: 'Tap the bowl.', tap: 'soup', things: [alder(17, { m: 'yay' }), a('soup', 'soup', 43, 18), a('nell', 'nell', 67, 16, { m: 'yay' }), mira(89, { m: 'yay' }, 16)] },
    ],
    then: 'That night Rafe wrote a name beside bed number four. But under Nell’s pillow lay something strange…',
    words: [
      { art: 'mira', here: 'Only the notes about Nell', word: '$match', real: 'Keeps some documents. Put it first, so that all the other steps have less to do.' },
      { art: 'basket', t: 'tower 9', here: 'A pile for each place', word: '$group', real: 'Like `GROUP BY` in SQL. Its `_id` says what makes a pile.' },
      { art: 'letter', here: 'Handing it on', word: 'pipeline', real: 'A list of steps. What comes out of one goes into the next.' },
    ],
  },
  {
    slug: 'graphs', topic: 'Graphs', color: 'yellow', cover: 3,
    what: 'A graph is a set of things with lines between them, such as rooms and doors, or friends.',
    why: 'Maps, friend lists and package managers are graphs. Interviewers ask about them all the time.',
    title: 'The half map', ask: 'How do you find the shortest way?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Under Nell’s pillow lay half a map. Her grandmother had drawn it, long ago.', talk: ['nell', 'She went to school here!'], do: 'Tap the map.', tap: 'map', things: [a('nell', 'nell', 22, 16), a('map', 'scroll', 52, 26, { y: 3 }), mira(82)] },
      { place: 'study', time: 'night', say: 'Every lamp was a room, and every line was a corridor. One room far away had no name.', do: 'They are in the first room. Tap it.', tap: 'r0', oops: { r5: 'Nobody knows the way there yet.' }, things: lamps([]) },
      { place: 'study', time: 'night', say: 'First they went to every room that was one corridor away. There were two.', do: 'Now go two corridors away. Tap a dark lamp.', tap: ['r3', 'r4'], oops: { r5: 'That one is further. The near rooms come first.' }, things: lamps([0, 1, 1]) },
      { place: 'study', time: 'night', say: 'Juno lit a lamp in each room they had seen. So nobody went to the same room twice.', do: 'One room is still dark. Tap it.', tap: 'r5', oops: { r4: 'Its lamp is lit. We have been there.', r3: 'Its lamp is lit. We have been there.' }, things: lamps([0, 1, 1, 2, 2]) },
      { place: 'study', time: 'night', say: 'Three corridors! No way could be shorter, because they had seen all the nearer rooms first.', do: 'Tap the last room.', tap: 'r5', things: lamps([0, 1, 1, 2, 2, 3]) },
    ],
    then: 'Behind the last door, hundreds of old letters were flying around in circles…',
    words: [
      { art: 'lantern', here: 'Rooms and corridors', word: 'nodes and edges', real: 'The things in a graph, and the lines between them.' },
      { art: 'lantern', t: '1', here: 'Near rooms first', word: 'breadth-first search', real: 'Go out ring by ring. The first time you arrive, it is the shortest way.' },
      { art: 'lantern', t: '2', here: 'A lit lamp', word: 'visited', real: 'Remember where you have been, or you walk in circles for ever.' },
    ],
  },
  {
    slug: 'heaps', topic: 'Heaps', color: 'pink', cover: 1,
    what: 'A heap always keeps the smallest thing on top, without sorting all the others.',
    why: 'Use it when new things keep coming, and you always need the most urgent one next.',
    title: 'The letters that would not wait', ask: 'How do you always know what comes next?',
    scenes: [
      { place: 'study', time: 'night', say: 'It was the old letter room. Some of the letters had waited here for years.', talk: ['juno', 'Which one is the oldest?'], do: 'Tap the sack.', tap: 'sack', things: [juno(20), a('sack', 'sack', 52, 30, { t: 'post' }), a('nell', 'nell', 84, 16)] },
      { place: 'study', time: 'night', say: 'The letters hung themselves up. Low numbers were old, and each hung above two younger ones.', do: 'Tap the oldest letter.', tap: 'e0', oops: { e2: 'Look higher. The oldest is always on top.', e1: 'Look higher. The oldest is always on top.', e6: 'Look higher. The oldest is always on top.' }, things: post([2, 5, 3, 9, 7, 8, 4]) },
      { place: 'study', time: 'night', say: 'Off flew the 2. The last letter, the 4, jumped into the hole.', do: 'Who should be on top? Tap that one.', tap: 'e2', oops: { e0: 'The 4 is not the oldest. Look at the two below.', e1: 'The 3 is older than the 5.' }, things: post([4, 5, 3, 9, 7, 8]) },
      { place: 'study', time: 'night', say: 'The 3 and the 4 changed places. All the others just stayed where they were.', do: 'Tap the oldest letter now.', tap: 'e0', things: post([3, 5, 4, 9, 7, 8]) },
      { place: 'study', time: 'night', say: 'Off flew the 3. Then a very old letter came in, with a 1. It got the last place.', do: 'It moves up. Tap the letter it changes places with.', tap: 'e2', oops: { e0: 'One step at a time. First the one right above it.', e1: 'Follow the line up from the 1.' }, things: post([4, 5, 8, 9, 7, 1]) },
      { place: 'study', time: 'night', say: 'Up it went, past the 8 and past the 4. Now it was next.', do: 'Tap the oldest letter.', tap: 'e0', things: post([1, 5, 4, 9, 7, 8]) },
    ],
    then: 'It was for Nell! “Come and find me,” it said. “But the stairs cost coins, so count first.”',
    words: [
      { art: 'letter', t: '1', here: 'The oldest letter on top', word: 'heap', real: 'Nobody is smaller than the one above them. So the smallest is on top.' },
      { art: 'sack', t: 'post', here: 'Who comes next?', word: 'priority queue', real: 'A line where the most urgent goes first. A heap is the usual way to build one.' },
      { art: 'letter', t: '4', here: 'Changing places', word: 'O(log n)', real: 'Only one path from top to bottom changes. For a million letters, about 20 steps.' },
    ],
  },
  {
    slug: 'dynamic-programming', topic: 'Dynamic programming', color: 'sky', cover: 3,
    what: 'You solve small questions first, write the answers down, and use them for the big question.',
    why: 'It turns work that would take years into a short walk. Many interview questions need it.',
    title: 'The stairs that cost coins', ask: 'How do you find the cheapest way without trying them all?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Each stair wanted coins. You could take one step, or jump over one.', talk: ['tobin', 'So many ways up!'], do: 'Tap the first stair.', tap: 's0', things: [...stairs([]), tobin(12, { y: 7 }, 14)] },
      { place: 'hall', time: 'night', say: 'Mira wrote on each stair the fewest coins to get there. The first one: 3.', do: 'You can jump right to the second. It costs 1. What is its number?', tap: 'c1', oops: { c4: 'You could jump over the first stair. Then you only pay 1.' }, things: [...stairs([3]), a('c1', 'card', 15, 18, { t: '1', y: 34 }), a('c4', 'card', 37, 18, { t: '4', y: 34 })] },
      { place: 'hall', time: 'night', say: 'To the third stair you come from the 3 or from the 1.', do: 'Where is it cheaper to come from? Tap it.', tap: 's1', oops: { s0: 'There you have already paid 3.' }, things: [...stairs([3, 1]), mira(12, { y: 7 }, 14)] },
      { place: 'hall', time: 'night', say: '1 and 4 made 5. To the fourth stair you come from the 1 or from the 5.', do: 'Where is it cheaper to come from? Tap it.', tap: 's1', oops: { s2: 'There you have already paid 5.' }, things: [...stairs([3, 1, 5]), mira(12, { y: 7 }, 14)] },
      { place: 'hall', time: 'night', say: '1 and 1 made 2. And from there, the last stair cost 5 more. That made 7.', do: 'Tap the last stair.', tap: 's4', things: [...stairs([3, 1, 5, 2, 7]), mira(12, { y: 7, m: 'yay' }, 14)] },
      { place: 'hall', time: 'night', say: 'They never tried all the ways. For each stair, they only looked at the two before it.', do: 'Tap the door.', tap: 'door', things: [mira(20), tobin(42), a('door', 'door', 78, 25)] },
    ],
    then: 'Behind the door it was dark. And there was not one way to go. There were many…',
    words: [
      { art: 'block', m: 'yay', t: '5', here: 'The number on a stair', word: 'subproblem', real: 'A smaller version of the same question, with its answer.' },
      { art: 'block', m: 'yay', t: '2', here: 'Writing it down', word: 'memoization', real: 'Keep each answer, so that you never work it out twice.' },
      { art: 'coin', here: 'From the first stair up', word: 'dynamic programming', real: 'Build the big answer from the small ones.' },
    ],
  },
  {
    slug: 'backtracking', topic: 'Backtracking', color: 'lilac', cover: 0,
    what: 'You try one choice after another. When it goes wrong, you undo the last one and try the next.',
    why: 'It finds every order, every team and every seat in a puzzle, without trying things that cannot work.',
    title: 'The thread in the maze', ask: 'How do you try everything without getting lost?',
    scenes: [
      { place: 'study', time: 'night', say: 'It was a maze. Rafe tied a thread to the wall and held the other end.', talk: ['rafe', 'Now we cannot get lost.'], do: 'Try the first door.', tap: 'd1', oops: { d2: 'From left to right, so that we forget none.' }, things: [rafe(16), a('d1', 'door', 50, 22), a('d2', 'door', 82, 22)] },
      { place: 'study', time: 'night', say: 'Behind it were two more doors. They went on, always the left one first.', do: 'Try the left door.', tap: 'd3', oops: { d4: 'From left to right, so that we forget none.' }, things: [rafe(16), a('d3', 'door', 50, 22), a('d4', 'door', 82, 22)] },
      { place: 'study', time: 'night', say: 'A wall! But they did not run all the way back to the entrance.', do: 'How far should they go back?', tap: 'c1', oops: { c2: 'Then they would do the first part all over again.' }, things: [rafe(15, { m: 'sad' }), a('c1', 'card', 52, 38, { t: 'one door', y: 26 }), a('c2', 'card', 52, 38, { t: 'to the start', y: 8 })] },
      { place: 'study', time: 'night', say: 'They followed the thread back to the last two doors. One of them was done.', do: 'Try the next door.', tap: 'd4', oops: { d3: 'Behind that one is the wall.' }, things: [rafe(16), a('d3', 'door', 50, 22, { off: true }), a('d4', 'door', 82, 22)] },
      { place: 'study', time: 'night', say: 'Another wall. So everything behind the first door was wrong. They went back one more.', do: 'Try the next door.', tap: 'd2', oops: { d1: 'We have tried everything behind that one.' }, things: [rafe(16), a('d1', 'door', 50, 22, { off: true }), a('d2', 'door', 82, 22)] },
      { place: 'study', time: 'dawn', say: 'Light! In a warm little room sat an old woman, sorting letters.', talk: ['willa', 'You took your time, Nell.'], do: 'Tap Nell’s grandmother.', tap: 'willa', things: [a('nell', 'nell', 18, 16, { m: 'yay' }), rafe(40), a('willa', 'willa', 72, 16, { m: 'yay' }), a('mail', 'letter', 90, 15, { y: 16 })] },
    ],
    then: 'From that day on, every lost letter in the world had somebody who read it. And the gates of Moonwell are always open.',
    words: [
      { art: 'door', here: 'Trying a door', word: 'choose', real: 'Make one choice, then solve the rest in the same way.' },
      { art: 'rafe', here: 'One door back', word: 'backtrack', real: 'Undo the last choice, and only that one. Then try the next.' },
      { art: 'door', m: 'yay', here: 'Not going in at all', word: 'pruning', real: 'If you can see that a choice must fail, skip it, and everything behind it.' },
    ],
  },
  {
    slug: 'concurrency', topic: 'Concurrency and parallelism', color: 'orange', cover: 2,
    what: 'Concurrency is one worker who switches between many things. Parallelism is many workers at the same moment.',
    why: 'It tells you what makes a slow program faster: waiting better, or more workers.',
    title: 'Three pots, two hands', ask: 'How do you do many things at once?',
    scenes: [
      { place: 'hall', time: 'dusk', say: 'The gates were open, and a thousand guests came to the feast. Tobin had three pots, and two hands.', talk: ['tobin', 'One after the other, then.'], do: 'Tap the first pot.', tap: 'p1', oops: { p2: 'He starts with the first one.', p3: 'He starts with the first one.' }, things: [tobin(14), a('p1', 'pot', 40, 19), a('p2', 'pot', 63, 19), a('p3', 'pot', 86, 19)] },
      { place: 'hall', time: 'dusk', say: 'He stood beside the first pot until it boiled. The other two were still cold.', do: 'What could he do while it boils? Tap it.', tap: ['p2', 'p3'], oops: { p1: 'It does not boil faster because he looks at it.' }, things: [tobin(18, { m: 'sad' }), a('p1', 'pot', 40, 19), a('p2', 'pot', 63, 19), a('p3', 'pot', 86, 19)] },
      { place: 'hall', time: 'dusk', say: 'So he put all three on the fire. Then he went to whichever pot needed him.', do: 'One of them rings its bell. Tap it.', tap: 'p3', oops: { p1: 'This one is still fine. Listen for the bell.', p2: 'This one is still fine. Listen for the bell.' }, things: [tobin(14), a('p1', 'pot', 40, 19), a('p2', 'pot', 63, 19), a('p3', 'pot', 86, 19, { has: 'bell' })] },
      { place: 'hall', time: 'dusk', say: 'One cook, three pots. But a sack of carrots does not cut itself while you stir.', do: 'Who can cut while Tobin stirs? Tap her.', tap: 'mira', oops: { tobin: 'His hands are full.' }, things: [tobin(16), a('p1', 'pot', 38, 19), a('sack', 'sack', 62, 19, { t: 'carrots' }), mira(85)] },
      { place: 'hall', time: 'dusk', say: 'Now two people worked at the very same moment. Four hands get more done than two.', talk: ['mira', 'You stir, I cut.'], do: 'Tap the soup.', tap: 'soup', things: [mira(22, { m: 'yay' }), a('soup', 'soup', 50, 24, { y: 4 }), tobin(80, { m: 'yay' })] },
      { place: 'hall', time: 'dusk', say: 'Then many more helpers came. But the cellar had one door, and everybody stood in line.', do: 'What holds them up now? Tap it.', tap: 'door', oops: { juno: 'She would love to help. She cannot get in.', g1: 'More helpers only make the line longer.', g2: 'More helpers only make the line longer.' }, things: [a('g2', 'guest2', 14, 16), a('g1', 'guest1', 33, 16), juno(53, {}, 16), a('door', 'door', 82, 26)] },
    ],
    then: 'At midnight the bell rang. But the great clock said a quarter to twelve…',
    words: [
      { art: 'pot', here: 'One cook, three pots', word: 'concurrency', real: 'Many things are going on, and one worker switches between them.' },
      { art: 'soup', here: 'Four hands at once', word: 'parallelism', real: 'Several workers do something at the very same moment.' },
      { art: 'door', here: 'One door for everybody', word: 'Amdahl’s law', real: 'The part that cannot be shared sets the limit, however many workers you add.' },
    ],
  },
  {
    slug: 'threads', topic: 'Threads and processes', color: 'sky', cover: 1,
    what: 'Threads are workers who share one memory. Processes are workers who each have their own.',
    why: 'In Python the choice decides if your program gets faster or not. Interviewers like to ask why.',
    title: 'The golden spoon', ask: 'Why do more cooks not always help?',
    scenes: [
      { place: 'study', time: 'night', say: 'The next feast was even bigger. But the old kitchen had a golden spoon, and a rule.', talk: ['tobin', 'Only its holder may work.'], do: 'Tap the golden spoon.', tap: 'spoon', things: [tobin(20), a('spoon', 'spoon', 50, 20, { y: 6 }), juno(80)] },
      { place: 'study', time: 'night', say: 'So four cooks stood around one table. One of them worked, and three looked on.', do: 'Who may work? Tap that cook.', tap: 'tobin', oops: { mira: 'No spoon, no work.', juno: 'No spoon, no work.', rafe: 'No spoon, no work.' }, things: [mira(14), tobin(36), a('spoon', 'spoon', 49, 9, { y: 12 }), juno(64), rafe(87)] },
      { place: 'study', time: 'night', say: 'Tobin put his pot on the fire. While it boiled, he did not need the spoon.', do: 'Who could use it now? Tap her.', tap: 'mira', oops: { tobin: 'He is only waiting for his pot.' }, things: [tobin(18), a('pot', 'pot', 40, 19), a('spoon', 'spoon', 60, 14, { y: 8 }), mira(82)] },
      { place: 'study', time: 'night', say: 'That was perfect for soup. But today there was a mountain of carrots, and cutting never waits.', do: 'Do more cooks at this table help?', tap: 'c2', oops: { c1: 'Only one of them has the spoon.' }, things: [a('sack', 'sack', 24, 28, { t: 'carrots' }), a('c1', 'card', 68, 38, { t: 'yes, a lot', y: 26 }), a('c2', 'card', 68, 38, { t: 'not at all', y: 8 })] },
      { place: 'study', time: 'night', say: 'So they opened a second kitchen. It had its own table, and its own golden spoon.', do: 'Tap the new kitchen.', tap: 'r2', oops: { r1: 'That is the old one.' }, things: [a('r1', 'room', 27, 38), a('s1', 'spoon', 27, 11, { y: 9 }), a('r2', 'room', 74, 38, { m: 'yay' }), a('s2', 'spoon', 74, 11, { y: 9 })] },
      { place: 'study', time: 'night', say: 'Both kitchens cut at the same time. Only now, somebody had to carry the carrots across.', do: 'Tap the one who carries them.', tap: 'rafe', things: [a('r1', 'room', 20, 30), rafe(50, { has: 'basket' }), a('r2', 'room', 81, 30, { m: 'yay' })] },
    ],
    then: 'On his way, Rafe passed the great clock. It was late again, and beside it lay a book…',
    words: [
      { art: 'tobin', here: 'Cooks at one table', word: 'threads', real: 'Several lines of work in one program. They all see the same memory.' },
      { art: 'spoon', here: 'The golden spoon', word: 'the GIL', real: 'A lock in normal Python. Only one thread runs Python code at a time, and it lets go while it waits.' },
      { art: 'room', m: 'yay', here: 'The second kitchen', word: 'process', real: 'A program of its own, with its own memory and its own GIL. Things must be copied across.' },
    ],
  },
  {
    slug: 'race-conditions', topic: 'Race conditions and locks', color: 'pink', cover: 2,
    what: 'A race condition is a mistake that only happens when two things run at the same moment. A lock prevents it.',
    why: 'It sells one seat twice and loses money, but never on your own computer. You have to see it in the code.',
    title: 'The minute that was lost', ask: 'What if two people change the same thing?',
    scenes: [
      { place: 'hall', time: 'night', say: 'Each hour, the keeper of the clock read the number in the book. Then he wrote down one more.', do: 'Tap the book.', tap: 'book', things: [mira(18), a('book', 'book', 50, 26, { y: 2 }), a('clock', 'clock', 82, 24)] },
      { place: 'hall', time: 'night', say: 'There were two kinds of handwriting! So Juno and Rafe played both keepers, to see what goes wrong.', talk: ['juno', 'It says 10.'], do: 'Juno has read it. Now Rafe reads it too. Tap him.', tap: 'rafe', things: [juno(16), a('book', 'page', 50, 18, { m: 'yay', t: '10', y: 3 }), rafe(84)] },
      { place: 'hall', time: 'night', say: 'Both had read 10. Then Juno added one, and wrote it down.', do: 'What does Juno write?', tap: 'c1', oops: { c2: 'She read 10, and adds one.' }, things: [juno(14), a('c1', 'card', 38, 20, { t: '11', y: 24 }), a('c2', 'card', 62, 20, { t: '12', y: 24 }), a('book', 'page', 50, 16, { m: 'yay', t: '10', y: 2 }), rafe(86)] },
      { place: 'hall', time: 'night', say: 'Now it was Rafe’s turn to write. But in his head there was still the old 10.', do: 'What does Rafe write?', tap: 'c1', oops: { c2: 'It should be 12! But he never saw Juno’s 11.' }, things: [juno(14), a('c1', 'card', 38, 20, { t: '11', y: 24 }), a('c2', 'card', 62, 20, { t: '12', y: 24 }), a('book', 'page', 50, 16, { m: 'yay', t: '11', y: 2 }), rafe(86)] },
      { place: 'hall', time: 'night', say: 'Two people had worked, and only one was counted. That was how the clock lost its time.', do: 'What would help? Tap it.', tap: 'lock', oops: { clock: 'A new clock would have the same two keepers.', quill: 'With two quills they write even faster over each other.' }, things: [a('clock', 'clock', 20, 24), a('lock', 'lock', 50, 20, { y: 2 }), a('quill', 'quill', 80, 20)] },
      { place: 'hall', time: 'night', say: 'Now the book had a lock, with one key. Read, add, write, and only then give it back.', do: 'Juno is done. Give the key to Rafe. Tap it.', tap: 'key', things: [juno(16, { m: 'yay' }), a('book', 'book', 40, 20, { y: 2 }), a('key', 'key', 62, 17, { y: 8 }), rafe(85)] },
    ],
    then: 'But who was the second keeper? Somebody had to climb up to the clock, in the dark…',
    words: [
      { art: 'page', m: 'yay', t: '10', here: 'The number that was already old', word: 'race condition', real: 'The result depends on who comes first. It works for weeks, and fails on a busy day.' },
      { art: 'key', here: 'One key for the book', word: 'lock, or mutex', real: 'Only one may hold it. All the others wait until it comes back.' },
      { art: 'book', here: 'Read, add, write', word: 'critical section', real: 'The steps that nobody may interrupt. Keep them short, because others are waiting.' },
    ],
  },
  {
    slug: 'deadlocks', topic: 'Deadlocks', color: 'lilac', cover: 2,
    what: 'In a deadlock, each one holds something and waits for what the other holds. Nobody ever goes on.',
    why: 'Nothing crashes and nothing is in the log. The app just stops answering, so you must know the pattern.',
    title: 'The ladder and the lantern', ask: 'What if everybody waits for somebody else?',
    scenes: [
      { place: 'yard', time: 'night', say: 'To climb up to the clock, you needed a ladder and a lantern. There was one of each.', do: 'Juno wants to go. Give her the ladder.', tap: 'ladder', oops: { lantern: 'She takes the ladder first.' }, things: [juno(14), a('ladder', 'ladder', 38, 15), a('lantern', 'lantern', 62, 14), rafe(86)] },
      { place: 'yard', time: 'night', say: 'At the same moment, Rafe had the same idea. But he took the lantern first.', do: 'Now Juno needs the lantern. Tap it.', tap: 'lantern', things: [juno(14), a('ladder', 'ladder', 30, 15), a('lantern', 'lantern', 71, 14), rafe(86)] },
      { place: 'yard', time: 'night', say: 'Juno would not let go of the ladder. Rafe would not let go of the lantern.', do: 'How long will they wait?', tap: 'c2', oops: { c1: 'Then one of them would have to give in. Neither does.' }, things: [juno(12, { m: 'sad' }), a('ladder', 'ladder', 27, 14), a('c1', 'card', 50, 26, { t: 'a minute', y: 22 }), a('c2', 'card', 50, 26, { t: 'for ever', y: 9 }), a('lantern', 'lantern', 73, 13), rafe(88, { m: 'sad' })] },
      { place: 'yard', time: 'night', say: 'An hour later, Mr Button found them. They had not moved at all.', talk: ['button', 'The ladder first, always!'], do: 'They put both back. What does everybody take first?', tap: 'ladder', oops: { lantern: 'Then it can happen again. Everybody takes them in the same order.' }, things: [button(18), a('ladder', 'ladder', 60, 16), a('lantern', 'lantern', 84, 15)] },
      { place: 'yard', time: 'night', say: 'Juno got the ladder. So Rafe had to wait for it, and his hands were empty.', do: 'Nobody holds the lantern. Juno can take it. Tap it.', tap: 'lantern', things: [juno(18), a('ladder', 'ladder', 36, 15), a('lantern', 'lantern', 60, 14), rafe(84)] },
      { place: 'yard', time: 'night', say: 'She climbed up, looked, and gave both things back. Then it was Rafe’s turn.', talk: ['juno', 'I heard heavy, iron steps!'], do: 'Tap Rafe.', tap: 'rafe', things: [juno(15), a('ladder', 'ladder', 42, 15), a('lantern', 'lantern', 63, 14), rafe(85, { m: 'yay' })] },
    ],
    then: 'Iron steps, at midnight? Mira decided to ask everybody in the school, and quickly…',
    words: [
      { art: 'juno', m: 'sad', here: 'Each holds what the other needs', word: 'deadlock', real: 'A circle of waiting. It never ends by itself.' },
      { art: 'ladder', here: 'The ladder first, for everybody', word: 'lock ordering', real: 'If all take the locks in the same order, there can be no circle.' },
      { art: 'clock', here: 'Not waiting for ever', word: 'lock timeout', real: 'Give up after a while, put everything back, and try again.' },
    ],
  },
  {
    slug: 'async-python', topic: 'Async Python', color: 'lime', cover: 3,
    what: 'With async and await, one thread looks after thousands of things that are waiting.',
    why: 'FastAPI is built on it. Used well, one small server serves a crowd. Used badly, one slow line stops everybody.',
    title: 'A hundred letters', ask: 'How do you wait for a hundred answers?',
    scenes: [
      { place: 'study', time: 'night', say: 'Mira wrote a hundred letters. They all asked the same thing: who was at the clock last night?', do: 'Send the first letter.', tap: 'l1', things: [mira(20), a('l1', 'letter', 52, 18, { y: 8, t: '1' }), a('basket', 'basket', 82, 22)] },
      { place: 'study', time: 'night', say: 'If she waited for each answer, she would still sit there at breakfast.', do: 'The first letter is on its way. What can she do now?', tap: 'l2', oops: { l1: 'It will come back by itself. Looking at it does not help.' }, things: [mira(18), a('l1', 'letter', 78, 16, { y: 28, t: '1' }), a('l2', 'letter', 50, 18, { y: 6, t: '2' })] },
      { place: 'study', time: 'night', say: 'So she sent all the others at once. A hundred letters flew at one small window.', talk: ['button', 'Not all at once, please!'], do: 'Tap the window.', tap: 'hatch', things: [button(18), a('l1', 'letter', 46, 14, { y: 6 }), a('l2', 'letter', 57, 13, { y: 16 }), a('l3', 'letter', 56, 13, { y: 27 }), a('hatch', 'hatch', 80, 32, { y: 4 })] },
      { place: 'study', time: 'night', say: 'Mr Button made a rule. Three letters in the air, and all the others wait.', do: 'Number 1 has come back. Send the next one.', tap: 'l4', oops: { l2: 'This one is still on its way.', l3: 'This one is still on its way.', l1: 'This one is back already.' }, things: [a('l1', 'letter', 14, 15, { y: 3, t: '1', off: true }), a('l2', 'letter', 38, 16, { y: 26, t: '2' }), a('l3', 'letter', 66, 16, { y: 30, t: '3' }), a('l4', 'letter', 52, 18, { y: 5, t: '4' }), a('basket', 'basket', 84, 22)] },
      { place: 'study', time: 'night', say: 'Ninety-nine answers came. One letter did not come back, and it was getting late.', do: 'What should she do?', tap: 'c2', oops: { c1: 'It may never come. Then she waits for ever.' }, things: [mira(18, { m: 'sad' }), a('c1', 'card', 60, 40, { t: 'wait', y: 26 }), a('c2', 'card', 60, 40, { t: 'stop', y: 8 })] },
      { place: 'hall', time: 'dawn', say: 'The one without an answer was Sir Grim. In the morning he came by himself.', talk: ['grim', 'I only wanted to help.'], do: 'Tap Sir Grim.', tap: 'grim', things: [mira(20, { m: 'yay' }), a('grim', 'grim', 52, 17), a('clock', 'clock', 82, 22)] },
    ],
    then: 'Since that day, the clock has two keepers and one key. And it has never been late again.',
    words: [
      { art: 'letter', t: '2', here: 'Sending the next one while the first flies', word: 'async and await', real: 'At each `await`, this work steps aside, and something else may go on.' },
      { art: 'letter', t: '3', here: 'Three in the air', word: 'semaphore', real: 'A lock with several keys. It keeps you from flooding the other side.' },
      { art: 'clock', here: 'She stopped waiting', word: 'timeout', real: 'Decide how long you wait, before you start to wait.' },
    ],
  },
  {
    slug: 'llm', topic: 'How an LLM works', color: 'lilac', cover: 2,
    what: 'A large language model has read a huge pile of text. It writes by guessing the next small piece, again and again.',
    why: 'Once you know that it guesses, you know what to trust it with, and what you must check.',
    title: 'The book that always answers', ask: 'How can a book write by itself?',
    scenes: [
      { place: 'study', time: 'dusk', say: 'One evening, a strange book lay in the library. Nobody knew whose it was.', do: 'Tap the book.', tap: 'book', things: [mira(24), a('book', 'book', 62, 34, { y: 4 })] },
      { place: 'study', time: 'dusk', say: 'Mira wrote: “The moon is…” And the book wrote the next word by itself.', do: 'Tap the new word.', tap: 'c1', things: [mira(16), a('book', 'book', 49, 30), a('c1', 'card', 82, 28, { t: 'bright', y: 12 })] },
      { place: 'study', time: 'night', say: 'Juno wrote: “The soup is…” The book had three ideas, and one fitted best.', do: 'Which word comes next? Tap it.', tap: 'c1', oops: { c2: 'That hardly ever comes after “the soup is”.', c3: 'Soup is many things, but not a day.' }, things: [juno(18), a('c1', 'card', 64, 34, { t: 'hot', y: 29 }), a('c2', 'card', 64, 34, { t: 'loud', y: 15 }), a('c3', 'card', 64, 34, { t: 'Tuesday', y: 1 })] },
      { place: 'study', time: 'night', say: 'It had read every letter ever written at Moonwell. So it knew which words go together.', talk: ['juno', 'It only guesses the next word!'], do: 'Tap the letters.', tap: 'basket', things: [juno(18), a('book', 'book', 52, 24), a('basket', 'basket', 82, 24)] },
      { place: 'study', time: 'night', say: 'Then Mira asked who planted the old oak. “Professor Plum,” wrote the book at once.', talk: ['juno', 'There is no Professor Plum!'], do: 'Tap Juno.', tap: 'juno', things: [juno(18), a('book', 'book', 52, 24), mira(84, { m: 'sad' })] },
      { place: 'study', time: 'night', say: 'It sounded so sure. But it had not looked anywhere. It had only guessed.', do: 'Close the book.', tap: 'book', things: [mira(20, { m: 'sad' }), a('book', 'book', 54, 30), juno(86, { m: 'sad' })] },
    ],
    then: 'A book that always answers, and sometimes makes things up. Who had put it there?',
    words: [
      { art: 'card', t: 'hot', here: 'The next word', word: 'prediction', real: 'The model gives every possible next piece a chance, and picks one of the likely ones.' },
      { art: 'basket', here: 'All the letters it read', word: 'training', real: 'Text from before. It knows nothing that happened later, or that is private to you.' },
      { art: 'book', here: 'Professor Plum', word: 'hallucination', real: 'A wrong answer that sounds right. The model does not notice it.' },
    ],
  },
  {
    slug: 'tokens', topic: 'Tokens and context', color: 'sky', cover: 2,
    what: 'A model reads and writes tokens: small pieces of words. The context window is how many it can look at together.',
    why: 'You pay for each token, and wait for each one. And what does not fit in the window does not exist for the model.',
    title: 'A drop of ink for each piece', ask: 'What does the book really read?',
    scenes: [
      { place: 'study', time: 'night', say: 'Mira wanted to know how the book reads. So she looked very closely at one word.', do: 'Tap the word.', tap: 'c1', things: [mira(20), a('c1', 'card', 64, 44, { t: 'Moonwell', y: 14 })] },
      { place: 'study', time: 'night', say: 'It did not see letters, and it did not see a word. It saw two pieces.', do: 'Tap the second piece.', tap: 'b2', oops: { b1: 'That is the first piece.' }, things: [mira(18), a('b1', 'block', 50, 26, { t: 'Moon', y: 14, m: 'yay' }), a('b2', 'block', 79, 26, { t: 'well', y: 14 })] },
      { place: 'study', time: 'night', say: 'Common words are one piece. Rare words break into many.', do: 'Which word has more pieces? Tap it.', tap: 'c2', oops: { c1: 'Everybody writes “house”. It is one piece.' }, things: [juno(18), a('c1', 'card', 64, 42, { t: 'house', y: 24 }), a('c2', 'card', 64, 42, { t: 'hazelwort', y: 7 })] },
      { place: 'study', time: 'night', say: 'Each piece cost a drop of ink. And Tobin had written three pages about cake.', talk: ['tobin', 'But I like cake!'], do: 'Tap Tobin.', tap: 'tobin', things: [tobin(20), a('p1', 'page', 48, 13, { m: 'yay', t: '1' }), a('p2', 'page', 65, 13, { m: 'yay', t: '2' }), a('p3', 'page', 82, 13, { m: 'yay', t: '3' })] },
      { place: 'study', time: 'night', say: 'The book had only so much room. When it was full, the oldest line had to go.', do: 'Which line goes first? Tap it.', tap: 'l1', oops: { l2: 'There is an older one above it.', l3: 'That is the newest line.' }, things: [mira(18), a('l1', 'block', 64, 30, { t: 'My name', y: 29 }), a('l2', 'block', 64, 30, { t: 'Cake', y: 15 }), a('l3', 'block', 64, 30, { t: 'Cake!', y: 1 })] },
      { place: 'study', time: 'night', say: 'Now the book did not know her name any more. That line was gone.', talk: ['mira', 'I told you my name!'], do: 'Write her name again. Tap Mira.', tap: 'mira', things: [mira(24, { m: 'sad' }), a('book', 'book', 66, 34)] },
    ],
    then: 'It forgets, and it guesses. But how can it know that a candle is like a lantern?',
    words: [
      { art: 'block', t: 'Moon', here: 'One piece', word: 'token', real: 'A common word, or a part of a rare one. In English, 100 words are about 130 tokens.' },
      { art: 'coin', here: 'A drop of ink', word: 'price per token', real: 'You pay for what you send and for what comes back. What comes back costs more.' },
      { art: 'book', here: 'The room in the book', word: 'context window', real: 'Everything the model can see at once: your rules, the talk so far, and its answer.' },
    ],
  },
  {
    slug: 'embeddings', topic: 'Embeddings', color: 'pink', cover: 3,
    what: 'An embedding turns a text into a list of numbers. Texts that mean nearly the same get numbers that are close.',
    why: 'With it, a search finds “I cannot log in” when the page says “change your password”.',
    title: 'The map without streets', ask: 'How do you find a word you do not know?',
    scenes: [
      { place: 'study', time: 'night', say: 'Under the last page, Nell found a map. It had no streets on it, only words.', do: 'Unroll the map.', tap: 'scroll', things: [a('nell', 'nell', 20, 16), a('scroll', 'scroll', 62, 40, { y: 5 })] },
      { place: 'study', time: 'night', say: 'Soup lay next to cake. The moon lay next to the stars. And here was a candle.', do: 'Where does it belong? Tap the thing most like it.', tap: 'l', oops: { cake: 'You could put a candle on it. But is it like one?', pot: 'Nobody reads by the light of a pot.' }, things: [a('c', 'card', 48, 28, { t: 'candle', y: 30 }), a('cake', 'cake', 18, 22, { y: 2 }), a('pot', 'pot', 48, 22, { y: 2 }), a('l', 'lantern', 80, 17, { y: 2 })] },
      { place: 'study', time: 'night', say: 'Each word had a place, and a place was only a few numbers.', talk: ['nell', 'Close means nearly the same.'], do: 'Tap the numbers.', tap: 'b1', things: [a('nell', 'nell', 18, 16), a('l', 'lantern', 50, 14), a('b1', 'block', 76, 36, { t: '0.9 0.1 0.4', y: 10, m: 'yay' })] },
      { place: 'study', time: 'night', say: 'Tobin looked for “something warm to eat”. No page had those words.', do: 'What lies closest on the map? Tap it.', tap: 'pot', oops: { clock: 'You cannot eat a clock.', star: 'Warm, yes. But not to eat.' }, things: [tobin(16), a('pot', 'pot', 42, 20), a('clock', 'clock', 64, 18), a('star', 'star', 86, 18, { y: 8 })] },
      { place: 'hall', time: 'night', say: 'Not one word was the same. And still, the map had found the soup.', talk: ['tobin', 'It knows what I mean!'], do: 'Tap Tobin.', tap: 'tobin', things: [tobin(26, { m: 'yay' }), a('pot', 'pot', 66, 28)] },
      { place: 'hall', time: 'night', say: 'Then Rafe asked for “anything but soup”. The map gave him soup.', talk: ['rafe', 'I said no soup!'], do: 'Tap the soup.', tap: 'pot', things: [rafe(26, { m: 'sad' }), a('pot', 'pot', 66, 28)] },
    ],
    then: 'The map knows what a thing is about. It does not listen to a small “no”. And the library has ten thousand books…',
    words: [
      { art: 'block', t: '0.9 0.1', here: 'The place on the map', word: 'embedding', real: 'A list of a few hundred numbers for one text. Another word for it is **vector**.' },
      { art: 'lantern', here: 'Close to the candle', word: 'similarity', real: 'Usually the angle between two lists. 1 means the same direction, 0 means unrelated.' },
      { art: 'pot', here: 'Found without the word', word: 'semantic search', real: 'Searching by meaning, and not by letters. It is weak at names, numbers and “not”.' },
    ],
  },
  {
    slug: 'vector-databases', topic: 'Vector databases', color: 'orange', cover: 2,
    what: 'A vector database keeps the numbers of many texts, and finds the closest ones quickly.',
    why: 'Comparing with every text gets slow. And you want normal rules too, such as “only what this person may read”.',
    title: 'Ten thousand books on one map', ask: 'How do you find the closest one, fast?',
    scenes: [
      { place: 'hall', time: 'night', say: 'The whole library came onto the map. Ten thousand books, each in its own place.', do: 'Tap the last book.', tap: 't5', things: [juno(14), ...[34, 47, 60, 73, 86].map((x, i) => a(`t${i + 1}`, 'tome', x, 12, { y: [14, 3, 20, 6, 16][i], t: String([12, 408, 77, 951, 3][i]) }))] },
      { place: 'hall', time: 'night', say: 'Juno looked for books like hers. She walked to every single one. It took all night.', talk: ['juno', 'Only nine thousand more…'], do: 'Wake her up.', tap: 'juno', things: [juno(26, { m: 'sleep' }), a('t1', 'tome', 60, 15), a('t2', 'tome', 80, 15)] },
      { place: 'hall', time: 'night', say: 'So they drew lines between neighbours. Now you step from book to book, always closer.', do: 'You want the star. Which book is the next step?', tap: 't2', oops: { t1: 'That one is further away than you are now.' }, things: [juno(40), a('t1', 'tome', 14, 13, { t: '12' }), a('t2', 'tome', 66, 13, { t: '77' }), a('star', 'star', 88, 16, { y: 10 })] },
      { place: 'hall', time: 'night', say: 'A few steps, and she was there. Perhaps not at the very best book, but nearly.', do: 'Tap the book she found.', tap: 't2', things: [juno(28, { m: 'yay' }), a('t2', 'tome', 58, 18, { t: '78' }), a('star', 'star', 82, 18, { y: 8 })] },
      { place: 'hall', time: 'night', say: 'Two books lay close to her question. But one of them was locked.', talk: ['grim', 'Not for pupils.'], do: 'Which one may Juno read? Tap it.', tap: 't2', oops: { t1: 'Sir Grim shakes his head. That one is locked.' }, things: [a('grim', 'grim', 16, 16), a('t1', 'tome', 48, 14, { has: 'lock' }), a('t2', 'tome', 68, 14), juno(86)] },
      { place: 'hall', time: 'dawn', say: 'So the map learned one more rule. First what you may read, then what is closest.', do: 'Tap Juno.', tap: 'juno', things: [juno(30, { m: 'yay' }), a('t2', 'tome', 62, 18)] },
    ],
    then: 'Now they could find any page in a moment. And Mira had an idea about Professor Plum.',
    words: [
      { art: 'tome', t: '77', here: 'A book with a place', word: 'vector column', real: 'The numbers, saved next to the title and everything else you know about the row.' },
      { art: 'star', here: 'Step by step to the star', word: 'HNSW index', real: 'Lines between neighbours. Very fast, and nearly always right. Not always.' },
      { art: 'lock', here: 'Sir Grim’s rule', word: 'filter', real: 'A normal `WHERE`. In PostgreSQL it stands in the same query.' },
    ],
  },
  {
    slug: 'rag', topic: 'RAG', color: 'lime', cover: 3,
    what: 'RAG means: first find the right pages, then let the model answer from them.',
    why: 'It lets a model answer about your own documents, with today’s facts, and with a source you can check.',
    title: 'Page twelve', ask: 'How do you stop a book from making things up?',
    scenes: [
      { place: 'study', time: 'night', say: '“Who planted the old oak?” asked Mira again. “Professor Plum,” wrote the book again.', do: 'Tap Mira.', tap: 'mira', things: [mira(24, { m: 'sad' }), a('book', 'book', 66, 32)] },
      { place: 'study', time: 'night', say: 'The book did not know. So why not give it the right page first?', talk: ['juno', 'Let us ask the map!'], do: 'Tap the map.', tap: 'scroll', things: [juno(18), mira(42), a('scroll', 'scroll', 76, 32, { y: 4 })] },
      { place: 'study', time: 'night', say: 'The map gave them three pages.', do: 'Which one can answer a question about the oak?', tap: 'c1', oops: { c2: 'Lovely, but there is no oak in it.', c3: 'Nobody hides an oak in a sock.' }, things: [juno(18), a('c1', 'card', 64, 34, { t: 'garden', y: 29 }), a('c2', 'card', 64, 34, { t: 'soup', y: 15 }), a('c3', 'card', 64, 34, { t: 'socks', y: 1 })] },
      { place: 'study', time: 'night', say: 'They laid the page beside the question. And the book wrote: “Orla did. Page 12.”', do: 'Open page 12.', tap: 'p', things: [mira(18), a('book', 'book', 52, 28), a('p', 'page', 84, 16, { m: 'yay', t: '12' })] },
      { place: 'yard', time: 'dusk', say: 'There it stood, in old ink. And Orla remembered it well.', talk: ['orla', 'I was only seven then.'], do: 'Tap Orla.', tap: 'orla', things: [a('orla', 'orla', 28, 17), a('p', 'page', 56, 14, { m: 'yay', t: '12' }), mira(82, { m: 'yay' })] },
      { place: 'study', time: 'night', say: 'Then Mira asked about dragons. No page had a word about them. “I did not find that,” wrote the book.', do: 'Tap the book.', tap: 'book', things: [mira(24, { m: 'yay' }), a('book', 'book', 66, 34)] },
    ],
    then: 'That was the best answer of the whole week. Only one thing was missing: the book had no legs.',
    words: [
      { art: 'scroll', here: 'Asking the map', word: 'retrieval', real: 'Find the few parts of your documents that are close to the question.' },
      { art: 'page', m: 'yay', t: '12', here: 'Page 12', word: 'chunk', real: 'A part of a document, small enough to be about one thing.' },
      { art: 'book', here: '“I did not find that”', word: 'grounding', real: 'Answer only from the pages, name them, and say so when they do not help.' },
    ],
  },
  {
    slug: 'agents', topic: 'Tools and agents', color: 'yellow', cover: 3,
    what: 'A tool is a function that the model may ask for. An agent asks for tools again and again, until the job is done.',
    why: 'With tools, a model can look things up and do things. So you must decide what it may do without asking.',
    title: 'A book without legs', ask: 'How can a book do something?',
    scenes: [
      { place: 'study', time: 'night', say: 'The book could answer, but it could not walk. So Tobin offered to be its legs.', talk: ['tobin', 'Just write down what you need.'], do: 'Tap Tobin.', tap: 'tobin', things: [tobin(26), a('book', 'book', 66, 32)] },
      { place: 'hall', time: 'night', say: 'The first note said: “What time is it?” Tobin ran, looked, and wrote down the answer.', do: 'Tap the clock.', tap: 'clock', things: [tobin(22), a('letter', 'letter', 48, 17, { y: 14 }), a('clock', 'clock', 78, 26)] },
      { place: 'study', time: 'night', say: 'It was midnight. The book read that, and thought about its next note.', do: 'Which note makes sense now? Tap it.', tap: 'c1', oops: { c2: 'At midnight? Read what Tobin brought back.' }, things: [a('book', 'book', 24, 32), a('c1', 'card', 70, 42, { t: 'light lamps', y: 24 }), a('c2', 'card', 70, 42, { t: 'sun hats', y: 7 })] },
      { place: 'yard', time: 'night', say: 'The next note said: “Open the star tower.” But Sir Grim did not move.', talk: ['grim', 'First, a person says yes.'], do: 'Tap Sir Grim.', tap: 'grim', things: [a('grim', 'grim', 24, 18), tobin(54), a('gate', 'gate', 82, 24)] },
      { place: 'study', time: 'night', say: 'One old page said: “Book, bring me all the keys!” The book nearly did.', talk: ['rafe', 'Oh. I wrote that. Last year.'], do: 'Tap Rafe.', tap: 'rafe', things: [rafe(24, { m: 'sad' }), a('p', 'page', 54, 15, { m: 'yay', t: '!' }), a('book', 'book', 82, 26)] },
      { place: 'yard', time: 'dawn', say: 'A page is for reading, not for obeying. And the keys stayed with Sir Grim.', do: 'Tap the key.', tap: 'key', things: [a('grim', 'grim', 30, 18), a('key', 'key', 62, 22, { y: 10 })] },
    ],
    then: 'The book was useful now. But was it good? Everybody had a different feeling about that.',
    words: [
      { art: 'letter', here: 'A note for Tobin', word: 'tool call', real: 'The model writes which function it wants, and with what. Your code runs it.' },
      { art: 'book', here: 'Note after note', word: 'agent loop', real: 'Ask, run the tool, send the result back, ask again. With a limit on the rounds.' },
      { art: 'page', m: 'yay', t: '!', here: 'Rafe’s old page', word: 'prompt injection', real: 'Text from outside that tries to give the model orders. No prompt stops it for certain.' },
    ],
  },
  {
    slug: 'ai-quality', topic: 'Testing AI: quality, cost, safety', color: 'sky', cover: 2,
    what: 'An eval is an exam for your AI feature: the same questions after every change, and a score.',
    why: 'The answers differ each time, so a feeling is not enough. And a small change can break something you do not see.',
    title: 'An exam for the book', ask: 'Is it getting better, or worse?',
    scenes: [
      { place: 'hall', time: 'dusk', say: '“It is wonderful,” said Tobin. “It is terrible,” said Rafe. Who was right?', do: 'Tap the book.', tap: 'book', things: [tobin(18, { m: 'yay' }), a('book', 'book', 50, 28), rafe(82, { m: 'sad' })] },
      { place: 'hall', time: 'dusk', say: 'So Juno wrote an exam. Twenty questions, and for each one an answer they were sure of.', talk: ['juno', 'The same questions every time.'], do: 'Tap the exam.', tap: 'scroll', things: [juno(22), a('scroll', 'scroll', 64, 36, { y: 4 })] },
      { place: 'hall', time: 'night', say: 'On Monday it had 17 right. They changed one rule, and then it had 12.', do: 'Which rules do they keep? Tap that score.', tap: 'b1', oops: { b2: 'That was after the change. It got worse.' }, things: [juno(18), a('b1', 'badge', 52, 20, { t: '17' }), a('b2', 'badge', 80, 20, { t: '12' })] },
      { place: 'study', time: 'night', say: 'Then they counted the ink. With each question, the book read the whole garden diary again.', do: 'What saves the most ink? Tap it.', tap: 'c1', oops: { c2: 'The answers are short already. The diary is the long part.' }, things: [tobin(18), a('c1', 'card', 64, 42, { t: 'one page', y: 24 }), a('c2', 'card', 64, 42, { t: 'no answer', y: 7 })] },
      { place: 'study', time: 'night', say: 'And some things it never did alone: school marks, money and medicine.', talk: ['vera', 'There, a person decides.'], do: 'Tap Vera.', tap: 'vera', things: [a('vera', 'vera', 26, 17), a('book', 'book', 66, 32)] },
      { place: 'study', time: 'dawn', say: 'In the morning, the one who had made the book came to see it.', talk: ['alder', 'I did not write it. You did.'], do: 'Tap Professor Alder.', tap: 'alder', things: [mira(16, { m: 'yay' }), a('book', 'book', 48, 26), alder(82)] },
    ],
    then: 'It had learned from every letter ever written at Moonwell. It was never wise. But together, they had made it useful.',
    words: [
      { art: 'scroll', here: 'Juno’s exam', word: 'eval', real: 'Questions with known good answers, run after each change, like tests for code.' },
      { art: 'coin', here: 'The same diary again', word: 'prompt caching', real: 'The equal beginning of your questions is kept for a while, and then costs far less.' },
      { art: 'vera', here: 'A person decides', word: 'human in the loop', real: 'For things that can hurt somebody, the model suggests and a person says yes.' },
    ],
  },
]
export const storyBySlug = (s?: string) => stories.find((x) => x.slug === s)
