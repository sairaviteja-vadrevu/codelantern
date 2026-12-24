/** One tale in two books: thirteen chapters on the islands, then six at a school of magic.
    The school, its characters and its magic are our own. Do not borrow from existing books or films. Each chapter is also one idea. Keep this file free of imports, so the tests can load it. */
export type Mood = 'ok' | 'yay' | 'sad' | 'sleep'
export type Place = 'home' | 'sea' | 'story' | 'rock' | 'harbour' | 'study' | 'hall' | 'cloud'
export type Time = 'dusk' | 'night' | 'dawn'
export type Art = 'nilo' | 'moss' | 'fern' | 'sage' | 'kiki' | 'rook' | 'wanda' | 'clip' | 'sol' | 'pua' | 'hut' | 'isle' | 'tower' | 'room' | 'door' | 'lamp' | 'scroll' | 'star' | 'long' | 'strip' | 'splash' | 'quill' | 'lock' | 'key' | 'chest' | 'gate' | 'clock' | 'bell' | 'book' | 'basket' | 'shell' | 'boat' | 'lantern' | 'page' | 'frame' | 'bramble' | 'pico' | 'ilva' | 'dot' | 'grum' | 'castle' | 'hook' | 'cloak' | 'tree' | 'tome' | 'pot' | 'soup' | 'plate' | 'card' | 'hatch' | 'menu' | 'mill' | 'badge' | 'snap' | 'rail' | 'fork' | 'spark'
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
  title: string
  /** the idea, as a plain question */ ask: string
  color: string
  /** the lesson behind it. Without one, the full code is shown under the story */ deep?: string
  cover: number
  scenes: Scene[]
  /** why you want the next chapter */ then: string
  words: Word[]
}

const a = (id: string, art: Art, x: number, s: number, o: More = {}): Thing => ({ id, art, x, s, ...o })
const nilo = (x = 18, o: More = {}, s = 19) => a('nilo', 'nilo', x, s, o)
const moss = (x: number, o: More = {}, s = 27) => a('moss', 'moss', x, s, o)
const kiki = (x: number, y = 8, o: More = {}) => a('kiki', 'kiki', x, 17, { y, ...o })
const clip = (x: number, o: More = {}, s = 22) => a('clip', 'clip', x, s, o)

const weights = [1, 2, 4, 6, 7]
const load = (hand: number[], off: number[]) => [
  a('boat', 'boat', 50, 20, { y: 21, t: '10' }),
  ...weights.map((n, i) => a(`s${n}`, 'shell', 14 + i * 18, 14, { t: String(n), y: hand.includes(n) ? 8 : 0, off: off.includes(n) })),
]
const glow = [2, 1, 4, 3, 5, 1]
const lights = (from: number) => [
  a('frame', 'frame', 29 + from * 14, 44, { y: 7 }),
  ...glow.map((n, i) => a(`l${i}`, 'lantern', 15 + i * 14, 11, { t: String(n), y: 10, off: i < from })),
]
const nums = [2, 4, 5, 7, 9, 11, 14]
const pages = (open: number[], off: number[]) => nums.map((n, i) => a(`p${i}`, 'page', 14 + i * 12, 11, { off: off.includes(i), ...(open.includes(i) && { m: 'yay' as const, t: String(n) }) }))
const notMiddle = (ids: number[]) => Object.fromEntries(ids.map((i) => [`p${i}`, 'You could. But the middle page tells us the most.']))

const hooks = (full: number[] = []) => [3, 4, 5, 6, 7, 8].map((n, i) => a(`h${n}`, 'hook', 13 + i * 14.8, 12, { t: String(n), y: 21, ...(full.includes(n) && { m: 'yay' as const }) }))
/** Seven books on a tree that hangs from the ceiling. The ones ruled out are faded. */
const spots: [number, number, number][] = [[8, 50, 29], [4, 32, 15.5], [12, 68, 15.5], [2, 23, 2], [6, 41, 2], [10, 59, 2], [14, 77, 2]]
const books = (off: number[] = []) => [a('tree', 'tree', 50, 66, { y: 5 }), ...spots.map(([n, x, y]) => a(`t${n}`, 'tome', x, 10, { y, t: String(n), off: off.includes(n) }))]
const pile = (art: Art, words: string[], x: number) => words.map((t, i) => a(`p${i}`, art, x, 30, { t, y: i * 9.4 }))
/** Saved versions in a row. */
const saves = (n: number, broken?: number, from = 1) => [a('rail', 'rail', 28 + (n - 1) * 7, (n - 1) * 14, { y: 16 }), ...Array.from({ length: n }, (_, i) => a(`c${i + from}`, 'snap', 28 + i * 14, 12, { t: String(i + from), y: 10, ...(broken === i + from && { m: 'sad' as const }) }))]

/** The first chapter of book two */
export const bookTwo = 13
export const stories: Story[] = [
  {
    slug: 'request', topic: 'Requests and responses', title: 'The night with no story', ask: 'What happens when you open a page?', color: 'yellow', deep: '/hop/request', cover: 5,
    scenes: [
      { place: 'home', time: 'dusk', say: 'Once, on a very small island, there lived a little otter called Nilo. And Nilo could not sleep.', talk: ['nilo', 'I need a story!'], do: 'Tap Nilo.', tap: 'nilo', things: [nilo(27), a('hut', 'hut', 73, 32)] },
      { place: 'home', time: 'dusk', say: 'So he wrote a note and folded it into a paper bird. And the bird opened her eyes!', talk: ['kiki', 'I am Kiki. I can fly!'], do: 'Tap Kiki.', tap: 'kiki', things: [nilo(20), kiki(47), a('hut', 'hut', 80, 30)] },
      { place: 'sea', time: 'night', say: 'Over the dark sea she flew, on and on, to Story Island.', do: 'Help her fly. Tap Kiki.', tap: 'kiki', things: [kiki(42, 19), a('isle', 'isle', 82, 24, { y: 1 })] },
      { place: 'story', time: 'night', say: 'There lived Moss, the oldest tortoise in the world. She knew every story there is.', talk: ['moss', 'A note from Nilo? Let me see.'], do: 'Tap Moss.', tap: 'moss', things: [kiki(24, 14), moss(56)] },
      { place: 'story', time: 'night', say: 'Moss smiled. Then she picked up her pen, to write one just for him.', do: 'Tap the pen.', tap: 'quill', things: [kiki(18), moss(46), a('quill', 'quill', 76, 17)] },
      { place: 'home', time: 'night', say: 'Kiki carried the story home. Nilo read it twice, and fell asleep smiling.', talk: ['nilo', 'A story! For me!'], do: 'Tap Nilo to say good night.', tap: 'nilo', things: [nilo(28, { m: 'yay', has: 'scroll' }), kiki(64, 9, { m: 'yay' }), a('hut', 'hut', 86, 24)] },
    ],
    then: 'But the next night, Nilo wanted a much, much longer story…',
    words: [
      { art: 'kiki', here: 'Kiki with the note', word: 'request', real: 'When you open a page, your computer asks another computer for it.' },
      { art: 'moss', here: 'Moss', word: 'server', real: 'A computer that waits for questions and answers them.' },
      { art: 'scroll', here: 'The story', word: 'response', real: 'The page, picture or message that comes back.' },
    ],
  },
  {
    slug: 'network', topic: 'Networking and TCP', title: 'The story that was too long', ask: 'How do big things travel?', color: 'sky', deep: '/hop/network', cover: 1,
    scenes: [
      { place: 'story', time: 'night', say: 'Moss wrote the longest story of all. Poor Kiki could not lift it.', talk: ['kiki', 'Oof! Too heavy!'], do: 'Tap the story to cut it.', tap: 'long', things: [moss(20), a('long', 'long', 53, 32), kiki(84, 6, { m: 'sad' })] },
      { place: 'story', time: 'night', say: 'So Moss cut it into three parts and numbered them. Two more birds came to help.', do: 'Tap a bird to set off.', tap: ['k1', 'k2', 'k3'], things: [moss(17), a('k1', 'kiki', 43, 15, { y: 7, has: 'strip', hasT: '1' }), a('k2', 'kiki', 63, 15, { y: 7, has: 'strip', hasT: '2' }), a('k3', 'kiki', 83, 15, { y: 7, has: 'strip', hasT: '3' })] },
      { place: 'sea', time: 'night', say: 'Whoosh! A great big wave. The second bird dropped her part into the sea.', talk: ['k2', 'Oh no!'], do: 'Tap the sad bird.', tap: 'k2', things: [a('k1', 'kiki', 18, 15, { y: 11, has: 'strip', hasT: '1' }), a('splash', 'splash', 50, 20, { y: 5 }), a('k2', 'kiki', 50, 15, { y: 12, m: 'sad' }), a('k3', 'kiki', 83, 15, { y: 11, has: 'strip', hasT: '3' })] },
      { place: 'home', time: 'night', say: 'Nilo counted the parts. One. Three. But where was two?', talk: ['nilo', 'Please send number 2 again!'], do: 'Tap Nilo.', tap: 'nilo', things: [nilo(18), a('one', 'strip', 46, 14, { t: '1' }), a('three', 'strip', 80, 14, { t: '3' })] },
      { place: 'home', time: 'night', say: 'Moss still had a copy. So the bird flew back, with a new number 2.', talk: ['k2', 'I held on tight!'], do: 'Tap the bird.', tap: 'k2', things: [nilo(18), a('one', 'strip', 46, 14, { t: '1' }), a('k2', 'kiki', 63, 15, { y: 14, has: 'strip', hasT: '2' }), a('three', 'strip', 80, 14, { t: '3' })] },
      { place: 'home', time: 'night', say: 'One, two, three. The long story was whole again. And what a story it was!', do: 'Tap the story.', tap: 'long', things: [nilo(22, { m: 'yay' }), a('long', 'long', 62, 38)] },
    ],
    then: 'But somebody in the dark had been watching the birds…',
    words: [
      { art: 'strip', t: '2', here: 'One small part', word: 'packet', real: 'Everything you send is cut into little pieces first.' },
      { art: 'nilo', here: 'Counting, and asking again', word: 'TCP', real: 'The rule that says: count the pieces, and send lost ones again.' },
    ],
  },
  {
    slug: 'names-and-locks', topic: 'DNS and HTTPS', title: 'The raven who read letters', ask: 'How do you find a place and keep a secret?', color: 'pink', deep: '/hop/names-and-locks', cover: 3,
    scenes: [
      { place: 'home', time: 'dusk', say: 'The wind had blown the map away. Kiki knew the name, Story Island. But she had lost the way.', talk: ['kiki', 'Who can help me?'], do: 'Tap Kiki.', tap: 'kiki', things: [nilo(20), kiki(54, 10, { m: 'sad' })] },
      { place: 'sea', time: 'dusk', say: 'Up came Wanda, the old whale. She knows the number of every island in the sea.', talk: ['wanda', 'Story Island? That is number 7.'], do: 'Tap Wanda.', tap: 'wanda', things: [kiki(18, 15), a('wanda', 'wanda', 60, 46)] },
      { place: 'home', time: 'night', say: 'But Rook the raven was waiting. He loved to read other people’s letters.', talk: ['rook', 'What does it say? Hee hee!'], do: 'Hide the letter. Tap the box.', tap: 'chest', things: [nilo(16), kiki(38), a('chest', 'chest', 59, 14), a('rook', 'rook', 82, 21, { y: 8 })] },
      { place: 'sea', time: 'night', say: 'Nilo had put it in a locked box. Rook pecked and pecked, but he could not read a word.', talk: ['rook', 'Hey! That is not fair!'], do: 'Tap grumpy Rook.', tap: 'rook', things: [kiki(28, 13, { has: 'chest' }), a('rook', 'rook', 66, 21, { y: 9, m: 'sad' })] },
      { place: 'story', time: 'night', say: 'Only Moss could open the box. Click! The secret was safe.', talk: ['moss', 'Clever Nilo!'], do: 'Tap Moss.', tap: 'moss', things: [kiki(18), a('chest', 'chest', 40, 14), moss(68, { m: 'yay' })] },
    ],
    then: 'That same night the wind grew strong, and Moss’s little lamp began to shake…',
    words: [
      { art: 'wanda', here: 'Wanda', word: 'DNS', real: 'It turns a name, like example.com, into a number.' },
      { art: 'isle', t: '7', here: 'Island number 7', word: 'IP address', real: 'The number that says where a computer is.' },
      { art: 'chest', here: 'The locked box', word: 'HTTPS', real: 'It scrambles what you send, so nobody on the way can read it.' },
    ],
  },
  {
    slug: 'vps', topic: 'Servers and VPS', title: 'The light that never sleeps', ask: 'Where does a website live?', color: 'orange', deep: '/hop/vps', cover: 2,
    scenes: [
      { place: 'story', time: 'night', say: 'Pfff! The wind blew out the lamp. Now Moss could not see her own pen.', talk: ['moss', 'No light, no stories.'], do: 'Tap the lamp.', tap: 'lamp', things: [moss(32, { m: 'sad' }), a('lamp', 'lamp', 68, 17, { m: 'sad' })] },
      { place: 'home', time: 'night', say: 'Far away, Nilo waited for his story. He waited, and waited.', talk: ['nilo', 'Is Moss all right?'], do: 'Tap Nilo.', tap: 'nilo', things: [nilo(28, { m: 'sad' }), a('hut', 'hut', 74, 32)] },
      { place: 'rock', time: 'night', say: 'So Moss went to the great lighthouse. It is full of rooms, and its light never goes out.', do: 'Tap the lighthouse.', tap: 'tower', things: [moss(26), a('tower', 'tower', 68, 24)] },
      { place: 'rock', time: 'night', say: 'She rented one small room, with her own door and her own lamp.', talk: ['moss', 'Just right for me.'], do: 'Tap the room.', tap: 'room', things: [moss(24, { m: 'yay' }), a('room', 'room', 67, 34)] },
      { place: 'rock', time: 'night', say: 'And when more friends asked for stories, she simply took a bigger one.', do: 'Tap the big room.', tap: 'room', things: [moss(20, { m: 'yay' }), a('room', 'room', 66, 48, { m: 'yay' })] },
    ],
    then: 'There was just one problem. The lighthouse was very far from Moss’s warm bed…',
    words: [
      { art: 'tower', here: 'The lighthouse', word: 'data centre', real: 'A building full of computers that are always on.' },
      { art: 'room', here: 'One rented room', word: 'VPS', real: 'Your own part of a big computer. You rent it by the month.' },
      { art: 'room', m: 'yay', here: 'A bigger room', word: 'more CPU and memory', real: 'More power, so it can do more at the same time.' },
    ],
  },
  {
    slug: 'ssh', topic: 'SSH', title: 'The key that fits one door', ask: 'How do you use a computer far away?', color: 'lilac', deep: '/hop/ssh', cover: 2,
    scenes: [
      { place: 'story', time: 'dusk', say: 'Moss was three hundred years old. The lighthouse was a long, long swim.', talk: ['moss', 'Oh, my poor old legs.'], do: 'Tap Moss.', tap: 'moss', things: [moss(34, { m: 'sad' }), a('tower', 'tower', 78, 13, { y: 2 })] },
      { place: 'story', time: 'dusk', say: 'So she made a lock and a key. They fit each other, and nothing else in the world.', do: 'Tap the lock.', tap: 'lock', things: [moss(26), a('lock', 'lock', 56, 14), a('key', 'key', 78, 18)] },
      { place: 'rock', time: 'night', say: 'The lock went on the lighthouse door. The key stayed with Moss. Then, tap, tap. Who was that?', talk: ['rook', 'I will just sneak in…'], do: 'Tap Rook.', tap: 'rook', things: [a('rook', 'rook', 36, 22), a('door', 'door', 72, 25), a('lock', 'lock', 72, 8, { y: 8 })] },
      { place: 'rock', time: 'night', say: 'Rook pushed. Rook pulled. The door did not move one bit.', talk: ['rook', 'It will not open!'], do: 'Now tap Moss’s key.', tap: 'key', things: [a('key', 'key', 14, 16, { y: 3 }), a('rook', 'rook', 40, 22, { m: 'sad' }), a('door', 'door', 72, 25), a('lock', 'lock', 72, 8, { y: 8 })] },
      { place: 'story', time: 'night', say: 'Click! The door knew her key. And Moss lit the lamp without leaving her island.', talk: ['moss', 'Good evening, lighthouse!'], do: 'Tap Moss.', tap: 'moss', things: [moss(28, { m: 'yay' }), a('key', 'key', 54, 14, { y: 6 }), a('door', 'door', 78, 23, { m: 'yay' })] },
    ],
    then: 'The stories were ready. But how would everyone find the way in?',
    words: [
      { art: 'door', m: 'yay', here: 'Opening it from far away', word: 'SSH', real: 'A safe way to type commands on a computer far away.' },
      { art: 'lock', here: 'The lock', word: 'public key', real: 'You can put it on any computer. It is not a secret.' },
      { art: 'key', here: 'The key', word: 'private key', real: 'It stays with you. Never give it to anybody.' },
    ],
  },
  {
    slug: 'go-live', topic: 'Going live', title: 'The harbour opens', ask: 'How does a new website open?', color: 'lime', deep: '/hop/go-live', cover: 1,
    scenes: [
      { place: 'harbour', time: 'dusk', say: 'By now the whole sea had heard about the stories. But the harbour gate was shut.', talk: ['nilo', 'Hello? May we come in?'], do: 'Tap the gate.', tap: 'gate', things: [nilo(22), a('gate', 'gate', 64, 34)] },
      { place: 'harbour', time: 'dusk', say: 'Creak! It swung open. And there stood Clip the crab, in his very best hat.', talk: ['clip', 'Welcome! I will tell Moss.'], do: 'Tap Clip.', tap: 'clip', things: [nilo(18, { m: 'yay' }), a('gate', 'gate', 46, 28, { m: 'yay' }), clip(78)] },
      { place: 'study', time: 'night', say: 'But it was late. Moss had fallen asleep on her chair.', talk: ['clip', 'So sorry. No stories now.'], do: 'Wake her. Tap the clock.', tap: 'clock', things: [clip(20, { m: 'sad' }), a('clock', 'clock', 48, 15), moss(78, { m: 'sleep' })] },
      { place: 'study', time: 'night', say: 'Ring, ring, RING! Up she jumped, and picked up her pen.', talk: ['moss', 'I am awake! I am awake!'], do: 'Tap Moss.', tap: 'moss', things: [clip(20), a('clock', 'clock', 46, 15), moss(75)] },
      { place: 'harbour', time: 'night', say: 'That night Nilo listened to a story by the water. And he was not alone.', do: 'Tap Nilo.', tap: 'nilo', things: [nilo(14, { m: 'yay' }, 17), a('sol', 'sol', 32, 17, { m: 'yay' }), a('pua', 'pua', 49, 14, { m: 'yay' }), moss(76, { m: 'yay' })] },
    ],
    then: 'Soon Moss had so many stories that she began to mix them up…',
    words: [
      { art: 'gate', m: 'yay', here: 'The harbour gate', word: 'firewall', real: 'It lets people in at the doors you open, and at no others.' },
      { art: 'clip', here: 'Clip', word: 'web server', real: 'It meets every visitor and passes them to your app. Nginx is one.' },
      { art: 'clock', here: 'The clock', word: 'service manager', real: 'It starts your app again when it stops. Systemd is one.' },
    ],
  },
  {
    slug: 'data', topic: 'Databases', title: 'The book that remembers', ask: 'How does an app remember things?', color: 'pink', deep: '/hop/data', cover: 2,
    scenes: [
      { place: 'study', time: 'dusk', say: 'So many stories! Moss wrote them all down in one big book.', talk: ['moss', 'Now I cannot forget.'], do: 'Tap the book.', tap: 'book', things: [moss(26), a('book', 'book', 68, 36)] },
      { place: 'study', time: 'dusk', say: 'Then Sol the seal asked for the one about the star. Moss had to read every single page.', talk: ['moss', 'Page one… page two…'], do: 'Tap tired Moss.', tap: 'moss', things: [a('sol', 'sol', 15, 18), moss(45, { m: 'sad' }), a('book', 'book', 80, 30)] },
      { place: 'study', time: 'night', say: 'So she tied a coloured ribbon to every story. Now she could find it at once.', talk: ['moss', 'There it is!'], do: 'Tap the book.', tap: 'book', things: [moss(26, { m: 'yay' }), a('book', 'book', 68, 36, { m: 'yay' })] },
      { place: 'study', time: 'night', say: 'Sol had brought his prettiest shell to pay for it.', talk: ['sol', 'A shell for a story?'], do: 'Tap the shell.', tap: 'shell', things: [a('sol', 'sol', 16, 20), a('shell', 'shell', 38, 11), a('star', 'star', 57, 14), moss(80)] },
      { place: 'study', time: 'night', say: 'They swapped at the very same moment. It had to be both, or nothing at all.', do: 'Tap happy Sol.', tap: 'sol', things: [a('sol', 'sol', 16, 20, { m: 'yay' }), a('star', 'star', 38, 14), a('shell', 'shell', 57, 11), moss(80, { m: 'yay' })] },
    ],
    then: 'But that night the wind came in, and blew some pages right out of the book…',
    words: [
      { art: 'book', here: 'The big book', word: 'database', real: 'Where an app writes down everything it must remember.' },
      { art: 'book', m: 'yay', here: 'The ribbons', word: 'index', real: 'A shortcut to the right page, so nobody reads the whole book.' },
      { art: 'shell', here: 'Both, or nothing', word: 'transaction', real: 'Steps that belong together. If one fails, none of them count.' },
    ],
  },
  {
    slug: 'binary-search', topic: 'Binary search', title: 'The missing page', ask: 'How do you find one thing fast?', color: 'orange', deep: '/algorithms/binary-search', cover: 3,
    scenes: [
      { place: 'study', time: 'night', say: 'Seven pages lay face down, in order, from small to big. Moss needed page 9.', do: 'Tap the middle page.', tap: 'p3', oops: notMiddle([0, 1, 2, 4, 5, 6]), things: pages([], []) },
      { place: 'study', time: 'night', say: 'It was page 7. Too small! So every page before it was too small too.', do: 'Tap the middle of the last three.', tap: 'p5', oops: notMiddle([4, 6]), things: pages([3], [0, 1, 2, 3]) },
      { place: 'study', time: 'night', say: 'Page 11. Too big! So the page after it was too big too.', do: 'Tap the only page left.', tap: 'p4', things: pages([3, 5], [0, 1, 2, 3, 5, 6]) },
      { place: 'study', time: 'night', say: 'Page 9! She had looked at only three pages, not seven.', do: 'Tap page 9.', tap: 'p4', things: pages([3, 4, 5], [0, 1, 2, 3, 5, 6]) },
    ],
    then: 'Page 9 was the star story. And soon everybody wanted that one…',
    words: [
      { art: 'page', m: 'yay', t: '7', here: 'Looking in the middle', word: 'binary search', real: 'Each look throws half away. A million pages need only 20 looks.' },
      { art: 'page', here: 'From small to big', word: 'sorted', real: 'The trick only works when things are in order.' },
    ],
  },
  {
    slug: 'cache', topic: 'Caching', title: 'The basket by the door', ask: 'Why make the same thing twice?', color: 'sky', deep: '/hop/cache', cover: 2,
    scenes: [
      { place: 'study', time: 'dusk', say: 'Everybody loved the star story. So Moss wrote it out again. And again. And again.', talk: ['moss', 'Ow! My poor hand!'], do: 'Tap tired Moss.', tap: 'moss', things: [moss(38, { m: 'sad' }), a('quill', 'quill', 70, 16)] },
      { place: 'study', time: 'dusk', say: 'Then she had an idea. She wrote one more, and put it in a basket by the door.', do: 'Tap the basket.', tap: 'basket', things: [moss(34, { m: 'yay' }), a('basket', 'basket', 72, 24, { m: 'yay' })] },
      { place: 'study', time: 'dusk', say: 'In came Pua the puffin. And her story was ready!', talk: ['pua', 'Wow, that was quick!'], do: 'Tap Pua.', tap: 'pua', things: [a('pua', 'pua', 22, 18, { m: 'yay' }), a('basket', 'basket', 51, 22, { m: 'yay' }), moss(81, { m: 'yay' }, 25)] },
      { place: 'study', time: 'night', say: 'But later, Moss gave the story a new ending. The basket still had the old one.', talk: ['pua', 'That is not how it ends!'], do: 'Tap the basket to empty it.', tap: 'basket', things: [a('pua', 'pua', 22, 18, { m: 'sad' }), a('basket', 'basket', 51, 22, { m: 'sad' }), moss(81, { m: 'sad' }, 25)] },
      { place: 'study', time: 'night', say: 'Out went the old one, and in went the new.', talk: ['moss', 'I must check it more often.'], do: 'Tap Moss.', tap: 'moss', things: [a('pua', 'pua', 20, 18, { m: 'yay' }), a('basket', 'basket', 47, 22, { m: 'yay' }), moss(77)] },
    ],
    then: 'Now everyone had a story. All they needed was a bright place to read…',
    words: [
      { art: 'basket', m: 'yay', here: 'The basket', word: 'cache', real: 'A place close by for things you will need again.' },
      { art: 'pua', m: 'yay', here: 'It was in the basket', word: 'cache hit', real: 'The answer was ready, so nobody had to make it.' },
      { art: 'star', m: 'sad', here: 'The old ending', word: 'stale data', real: 'A saved answer that is no longer true. Throw it out in time.' },
    ],
  },
  {
    slug: 'sliding-window', topic: 'Sliding window', title: 'Three lanterns in a row', ask: 'How do you find the best part of a row?', color: 'lime', deep: '/algorithms/sliding-window', cover: 2,
    scenes: [
      { place: 'harbour', time: 'night', say: 'Lanterns hung over the harbour. Nilo looked at three at a time. 2, 1 and 4 made 7.', do: 'Move along. Tap the 3.', tap: 'l3', oops: { l4: 'One step at a time. Tap the 3 first.' }, things: lights(0) },
      { place: 'harbour', time: 'night', say: 'Out went the 2. In came the 3. Now it was 8.', do: 'Move along. Tap the 5.', tap: 'l4', things: lights(1) },
      { place: 'harbour', time: 'night', say: 'Out went the 1. In came the 5. Now it was 12. How bright!', do: 'Try the last one.', tap: 'l5', things: lights(2) },
      { place: 'harbour', time: 'night', say: 'Out went the 4. In came the 1. Only 9. So 12 had been the best.', do: 'Go back. Tap the 4.', tap: 'l2', things: lights(3) },
      { place: 'harbour', time: 'night', say: 'Here he sat down to read. And he never had to count all three again.', do: 'Tap the brightest one.', tap: 'l4', things: lights(2) },
    ],
    then: 'The light shone far across the water. And everyone in the sea saw it…',
    words: [
      { art: 'frame', here: 'Three at a time', word: 'sliding window', real: 'Look at a few things in a row, then move along by one.' },
      { art: 'lantern', t: '3', here: 'One in, one out', word: 'running total', real: 'Add the new one and take away the old one. No counting again.' },
    ],
  },
  {
    slug: 'scale', topic: 'Scaling', title: 'When the whole sea came', ask: 'What if everybody comes at once?', color: 'orange', deep: '/hop/scale', cover: 3,
    scenes: [
      { place: 'harbour', time: 'night', say: 'Splash! Flap! Thump! They all came at the same time.', talk: ['moss', 'Oh dear. So many!'], do: 'Tap Moss.', tap: 'moss', things: [nilo(12, {}, 16), a('sol', 'sol', 29, 17), a('pua', 'pua', 45, 14), moss(77, { m: 'sad' })] },
      { place: 'harbour', time: 'night', say: 'One tortoise cannot tell a hundred stories. But Moss had family.', do: 'Tap the bell to call them.', tap: 'bell', things: [nilo(12, {}, 16), a('sol', 'sol', 28, 16), a('bell', 'bell', 50, 15), moss(80, { m: 'sad' })] },
      { place: 'harbour', time: 'night', say: 'Ding, dong! Here came Fern and Sage. They knew all the stories too.', talk: ['fern', 'We are here to help!'], do: 'Tap Fern.', tap: 'fern', things: [moss(20), a('fern', 'fern', 50, 25, { m: 'yay' }), a('sage', 'sage', 80, 25, { m: 'yay' })] },
      { place: 'harbour', time: 'night', say: 'Clip showed each guest to a tortoise who was free.', talk: ['clip', 'This way, please!'], do: 'Tap Clip.', tap: 'clip', things: [nilo(9, {}, 12), a('sol', 'sol', 22, 13), clip(39, {}, 17), moss(58, {}, 15), a('fern', 'fern', 74, 15), a('sage', 'sage', 90, 15)] },
      { place: 'harbour', time: 'night', say: 'When Fern needed a nap, nobody even noticed. The others just carried on.', do: 'Shh. Tap sleepy Fern.', tap: 'fern', things: [nilo(9, { m: 'yay' }, 12), a('sol', 'sol', 22, 13, { m: 'yay' }), clip(39, {}, 17), moss(58, { m: 'yay' }, 15), a('fern', 'fern', 74, 15, { m: 'sleep' }), a('sage', 'sage', 90, 15, { m: 'yay' })] },
    ],
    then: 'At last the party was over. It was time for Nilo to sail home…',
    words: [
      { art: 'fern', here: 'More tortoises', word: 'scaling out', real: 'Adding more computers, instead of one very big one.' },
      { art: 'clip', here: 'Clip', word: 'load balancer', real: 'It shares the visitors out, so nobody gets too many.' },
      { art: 'fern', m: 'sleep', here: 'One may nap', word: 'redundancy', real: 'When one computer breaks, the others carry on.' },
    ],
  },
  {
    slug: 'two-pointers', topic: 'Two pointers', title: 'The boat that carries ten', ask: 'How do you find a perfect pair?', color: 'lilac', deep: '/algorithms/two-pointers', cover: 2,
    scenes: [
      { place: 'harbour', time: 'dawn', say: 'Nilo could take two shells home. Together they had to weigh 10, or the boat would tip.', do: 'Tap the lightest shell.', tap: 's1', oops: { s7: 'That is the heaviest. Start with the lightest.', s4: 'Look on the left. That is the lightest.' }, things: load([], []) },
      { place: 'harbour', time: 'dawn', say: 'He picked up the lightest and the heaviest. 1 and 7 make 8. Too light!', do: 'Tap 1 to put it back.', tap: 's1', oops: { s7: 'We need more, not less. Keep the heavy one.' }, things: load([1, 7], []) },
      { place: 'harbour', time: 'dawn', say: '2 and 7 make 9. Still a little too light!', do: 'Tap the lighter one to put it back.', tap: 's2', oops: { s7: 'We need more, not less. Keep the heavy one.' }, things: load([2, 7], [1]) },
      { place: 'harbour', time: 'dawn', say: '4 and 7 make 11. Oh no, too heavy!', do: 'Tap the heavier one to put it back.', tap: 's7', oops: { s4: 'We need less now. Put the heavy one back.' }, things: load([4, 7], [1, 2]) },
      { place: 'harbour', time: 'dawn', say: '4 and 6 make 10. Perfect!', do: 'Tap the boat to set sail.', tap: 'boat', things: load([4, 6], [1, 2, 7]) },
    ],
    then: 'And when Nilo got home, a letter was waiting at his door…',
    words: [
      { art: 'shell', t: '1', here: 'One paw at each end', word: 'two pointers', real: 'Look at both ends, then move the end that can help.' },
      { art: 'shell', t: '7', here: 'From light to heavy', word: 'sorted', real: 'The trick only works when things are in order.' },
    ],
  },
  {
    slug: 'design', topic: 'System design', title: 'The otter who told stories', ask: 'How do you build the whole thing?', color: 'yellow', deep: '/hop/design', cover: 4,
    scenes: [
      { place: 'home', time: 'dusk', say: '“Dear Nilo,” wrote Moss. “I am old, and I would like to rest. Will you tell the stories now?”', talk: ['nilo', 'Me? All by myself?'], do: 'Tap Nilo.', tap: 'nilo', things: [nilo(28, { has: 'scroll' }), a('hut', 'hut', 76, 30)] },
      { place: 'home', time: 'dusk', say: 'He started small, on his own little island. But soon he forgot who wanted what.', talk: ['nilo', 'What helps me remember?'], do: 'Tap what Nilo needs.', tap: 'book', oops: { bell: 'The bell calls helpers. They would forget too!', basket: 'The basket keeps stories, not names.' }, things: [nilo(16, { m: 'sad' }), a('bell', 'bell', 42, 15), a('book', 'book', 63, 20), a('basket', 'basket', 86, 17)] },
      { place: 'home', time: 'night', say: 'Then everybody asked for the same story, night after night.', talk: ['nilo', 'What keeps one ready?'], do: 'Tap what Nilo needs.', tap: 'basket', oops: { bell: 'Helpers would write the same story over and over.', gate: 'The gate would keep your friends out!' }, things: [nilo(16, { m: 'sad' }), a('bell', 'bell', 42, 15), a('basket', 'basket', 63, 17), a('gate', 'gate', 86, 19)] },
      { place: 'home', time: 'night', say: 'And then the whole sea came, all at once!', talk: ['nilo', 'What brings me helpers?'], do: 'Tap what Nilo needs.', tap: 'bell', oops: { book: 'You have a book already. It cannot tell a story.', clock: 'The clock wakes you up. But you are wide awake!' }, things: [nilo(16, { m: 'sad' }), a('book', 'book', 42, 20), a('bell', 'bell', 63, 15), a('clock', 'clock', 86, 15)] },
      { place: 'home', time: 'dawn', say: 'And so the little otter who could not sleep told stories to the whole wide sea.', do: 'Tap Nilo to say good night.', tap: 'nilo', things: [a('sol', 'sol', 12, 16, { m: 'yay' }), a('pua', 'pua', 27, 13, { m: 'yay' }), nilo(47, { m: 'yay' }), moss(73, { m: 'yay' }, 23), kiki(90, 14, { m: 'yay' })] },
    ],
    then: 'But at midnight, something with silver wings sat down at his window…',
    words: [
      { art: 'hut', here: 'Building it step by step', word: 'system design', real: 'Choosing the parts of an app, and how they talk to each other.' },
      { art: 'bell', here: 'Adding what you need, when you need it', word: 'bottleneck', real: 'Find the one part that is too slow, and help that part first.' },
    ],
  },
  {
    slug: 'hash-maps', topic: 'Hash maps', title: 'The coat with your name', ask: 'How do you find one thing among thousands, at once?', color: 'sky', cover: 3,
    scenes: [
      { place: 'home', time: 'night', say: 'It was a moth, as bright as the moon. “Every storyteller must learn a little magic,” she said.', talk: ['dot', 'I am Dot. Come with me!'], do: 'Tap Dot.', tap: 'dot', things: [nilo(24), a('dot', 'dot', 56, 17, { y: 12 }), a('hut', 'hut', 84, 26)] },
      { place: 'cloud', time: 'night', say: 'Up they flew, past the moon. And there, on a cloud, stood Moonwell, the school of magic.', do: 'Tap the school.', tap: 'castle', things: [nilo(16, { has: 'dot' }, 15), a('castle', 'castle', 62, 40)] },
      { place: 'hall', time: 'night', say: 'Everyone gets a star cloak. But Bramble had been looking for hers since breakfast.', talk: ['bramble', 'I looked at every single hook!'], do: 'Tap Bramble.', tap: 'bramble', things: [nilo(18, {}, 17), a('bramble', 'bramble', 48, 20, { m: 'sad' }), a('ilva', 'ilva', 82, 18)] },
      { place: 'hall', time: 'night', say: 'Professor Ilva smiled. “Do not look. Count! The letters in your name are your hook.”', do: 'Bramble has seven letters. Tap her hook.', tap: 'h7', oops: { h3: 'Count with her: B, r, a, m, b, l, e.', h4: 'Count with her: B, r, a, m, b, l, e.', h5: 'Count with her: B, r, a, m, b, l, e.', h6: 'Nearly! Count again: B, r, a, m, b, l, e.', h8: 'Nearly! Count again: B, r, a, m, b, l, e.' }, things: [...hooks([3, 4, 5, 6, 7, 8]), nilo(24, {}, 14), a('bramble', 'bramble', 50, 16), a('ilva', 'ilva', 76, 12)] },
      { place: 'hall', time: 'night', say: 'Now it was Nilo’s turn. No looking around. Just one little sum.', do: 'Count N, i, l, o. Tap his hook.', tap: 'h4', oops: { h3: 'One more letter. N, i, l, o.', h5: 'One less. N, i, l, o.' }, things: [...hooks([3, 4, 5, 6, 8]), nilo(24, {}, 14), a('bramble', 'bramble', 50, 16, { m: 'yay' }), a('ilva', 'ilva', 76, 12)] },
      { place: 'hall', time: 'night', say: 'Oh! Two cloaks on hook 4. Pico the mouse has four letters too. So read the name.', do: 'Tap the cloak that says Nilo.', tap: 'mine', oops: { his: 'That one is for Pico. Read the name on it.' }, things: [nilo(16, {}, 16), a('his', 'cloak', 40, 19, { t: 'Pico', y: 4 }), a('mine', 'cloak', 62, 19, { t: 'Nilo', y: 4 }), a('pico', 'pico', 85, 16)] },
    ],
    then: 'Nilo put on his cloak and looked out of the window. And one by one, the stars went out…',
    words: [
      { art: 'ilva', here: 'Count the letters', word: 'hash function', real: 'A small sum that turns a name into a place.' },
      { art: 'hook', t: '4', m: 'yay', here: 'The hook', word: 'bucket', real: 'The place where a thing with that number is kept.' },
      { art: 'cloak', t: 'Pico', here: 'Two on one hook', word: 'collision', real: 'Two names got the same place. So you still check the name.' },
    ],
  },
  {
    slug: 'trees', topic: 'Trees', title: 'The upside-down library', ask: 'How do you find your way when things branch?', color: 'lime', cover: 1,
    scenes: [
      { place: 'hall', time: 'night', say: 'Who took the stars? They ran to the library. It was a tree, growing down from the ceiling!', do: 'Start at the top. Tap 8.', tap: 't8', oops: { t6: 'You cannot jump there. Begin at the top.' }, things: [...books(), nilo(9, {}, 13), a('ilva', 'ilva', 91, 13)] },
      { place: 'hall', time: 'night', say: 'They needed book 6. “Smaller goes left, and bigger goes right,” said Professor Ilva.', do: 'Is 6 smaller than 8? Tap the way.', tap: 't4', oops: { t12: '6 is smaller than 8. So go left.', t6: 'One branch at a time.' }, things: [...books(), nilo(9, {}, 13), a('ilva', 'ilva', 91, 13)] },
      { place: 'hall', time: 'night', say: 'One step, and half of the library did not matter any more. Now they were at 4.', do: 'Is 6 bigger than 4? Tap the way.', tap: 't6', oops: { t2: '6 is bigger than 4. So go right.' }, things: [...books([8, 12, 10, 14]), nilo(9, {}, 13), a('ilva', 'ilva', 91, 13)] },
      { place: 'hall', time: 'night', say: 'Book 6! They looked at only three, not seven. It said: “Stars go to somebody who is lonely.”', do: 'Tap the open book.', tap: 'book', things: [nilo(16), a('book', 'book', 50, 36, { y: 2 }), a('bramble', 'bramble', 84, 19)] },
      { place: 'hall', time: 'night', say: 'Bramble wanted to read them all. So she went down one branch to its end, then the next.', do: 'Go left, and left again. Tap 2.', tap: 't2', oops: { t4: 'Not yet! Go left as far as you can.', t8: 'Not yet! Go left as far as you can.' }, things: [...books(), a('bramble', 'bramble', 9, 13), nilo(91, {}, 13)] },
    ],
    then: 'Lonely? But who was lonely? Then the bell rang. It was time for supper…',
    words: [
      { art: 'tome', t: '8', here: 'The first book', word: 'root', real: 'The one at the top. Everything hangs from it.' },
      { art: 'tree', here: 'Smaller left, bigger right', word: 'binary search tree', real: 'Every step down leaves out one whole side.' },
      { art: 'bramble', here: 'To the end, then the next', word: 'depth-first search', real: 'Go down one branch as far as you can, then come back up.' },
    ],
  },
  {
    slug: 'stacks-queues', topic: 'Stacks and queues', title: 'Soup, plates and a floating mouse', ask: 'Who goes first: the oldest or the newest?', color: 'orange', cover: 2,
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Everybody was hungry. Pico came first, then Bramble, then Nilo.', do: 'Who gets soup first? Tap.', tap: 'pico', oops: { bramble: 'Pico was here before her.', nilo: 'Nilo came last. He has to wait.' }, things: [a('pot', 'pot', 16, 22), a('pico', 'pico', 40, 16), a('bramble', 'bramble', 62, 17), nilo(85, {}, 16)] },
      { place: 'hall', time: 'dusk', say: 'Pico got his soup and left. Everyone moved up. That is fair!', do: 'Who is next? Tap.', tap: 'bramble', oops: { nilo: 'Bramble came before him.' }, things: [a('pot', 'pot', 16, 22), a('bramble', 'bramble', 40, 17), nilo(62, {}, 16), a('pico', 'pico', 87, 14, { m: 'yay', has: 'soup' })] },
      { place: 'hall', time: 'night', say: 'After supper, Nilo washed the plates. He put 1 down, then 2 on top, then 3.', do: 'Take one plate. Tap it.', tap: 'p2', oops: { p0: 'Pull that one out, and they all fall down!', p1: 'Plate 3 is on top of it. Take that first.' }, things: [nilo(18), ...pile('plate', ['1', '2', '3'], 56), a('bramble', 'bramble', 86, 17)] },
      { place: 'hall', time: 'night', say: 'Help! Pico had tried three spells on himself. Grow, then glow, then float.', do: 'Undo the last spell first. Tap it.', tap: 'p2', oops: { p0: 'That was the first spell. Undo the last one first.', p1: 'There is one on top of it.' }, things: [a('pico', 'pico', 21, 24, { y: 9, m: 'sad' }), ...pile('card', ['1 grow', '2 glow', '3 float'], 58), a('ilva', 'ilva', 87, 15)] },
      { place: 'hall', time: 'night', say: 'Down he came. Then the glow went out. And then he was small again.', talk: ['pico', 'I will read the book first.'], do: 'Tap Pico.', tap: 'pico', things: [a('pico', 'pico', 28, 14, { m: 'yay' }), nilo(56, { m: 'yay' }, 17), a('ilva', 'ilva', 84, 16, { m: 'yay' })] },
    ],
    then: 'But one bowl of soup was missing. Somebody had asked for it, and never said a name…',
    words: [
      { art: 'pico', here: 'First come, first served', word: 'queue', real: 'The oldest one goes first. Like people waiting for soup.' },
      { art: 'plate', t: '3', here: 'The pile of plates', word: 'stack', real: 'The newest one goes first. You can only reach the top.' },
      { art: 'card', t: '3 float', here: 'Take off the last spell', word: 'undo', real: 'A stack of the things you did, taken back one at a time.' },
    ],
  },
  {
    slug: 'apis', topic: 'APIs', title: 'The hatch in the wall', ask: 'How do two programs talk to each other?', color: 'pink', cover: 3,
    scenes: [
      { place: 'hall', time: 'dusk', say: 'Who had asked for soup? They went to the kitchen. But no pupil may ever go inside.', talk: ['nilo', 'Then how do we ask?'], do: 'Knock on the hatch. Tap it.', tap: 'hatch', things: [nilo(24), a('hatch', 'hatch', 66, 36, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'Next to it hung a menu. It says what you can ask for, and how to ask.', do: 'Tap the menu.', tap: 'menu', things: [nilo(15, {}, 17), a('menu', 'menu', 45, 21, { y: 1 }), a('hatch', 'hatch', 79, 32, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'Nilo asked for a fish cake. Dot flew to the hatch, and came right back.', talk: ['dot', 'That is not on the menu!'], do: 'Look again. Tap the menu.', tap: 'menu', things: [nilo(14, { m: 'sad' }, 17), a('menu', 'menu', 40, 19, { y: 1 }), a('dot', 'dot', 61, 14, { y: 6 }), a('hatch', 'hatch', 84, 26, { y: 4 })] },
      { place: 'hall', time: 'dusk', say: 'So he asked for soup, please, for one. This time the hatch flew open!', talk: ['dot', 'Here you are!'], do: 'Tap Dot.', tap: 'dot', things: [nilo(17, { m: 'yay' }), a('dot', 'dot', 46, 15, { y: 9, m: 'yay' }), a('soup', 'soup', 46, 15), a('hatch', 'hatch', 79, 32, { y: 4, m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'The next day there was a new cook, and a new oven. But the menu was the same.', talk: ['bramble', 'Really? I did not notice!'], do: 'Tap Bramble.', tap: 'bramble', things: [a('bramble', 'bramble', 22, 19), a('menu', 'menu', 49, 19, { y: 1 }), a('hatch', 'hatch', 80, 30, { y: 4, m: 'yay' })] },
    ],
    then: 'Dot remembered now. “The soup without a name? I carried it up to the star tower…”',
    words: [
      { art: 'menu', here: 'The menu', word: 'API', real: 'The list of things you may ask a program for, and how.' },
      { art: 'dot', here: 'Dot with your order', word: 'API call', real: 'One question sent to that program, and its answer.' },
      { art: 'hatch', here: 'You never see the kitchen', word: 'implementation', real: 'How it works inside. It can change, if the menu stays the same.' },
    ],
  },
  {
    slug: 'logins', topic: 'Logins', title: 'The stone toad at the door', ask: 'How does a website know that it is you?', color: 'lilac', cover: 0,
    scenes: [
      { place: 'hall', time: 'night', say: 'At the star tower sat Grum, a toad made of stone. Nobody ever got past him.', talk: ['grum', 'Who are you? Prove it!'], do: 'Tap Grum.', tap: 'grum', things: [nilo(18), a('grum', 'grum', 50, 28), a('door', 'door', 82, 22)] },
      { place: 'hall', time: 'night', say: 'Nilo whispered his secret word. Grum ground it to dust. He keeps the dust, and never the word.', talk: ['grum', 'Same word, same dust.'], do: 'Tap the mill.', tap: 'mill', things: [nilo(17), a('mill', 'mill', 46, 18), a('grum', 'grum', 78, 28)] },
      { place: 'hall', time: 'night', say: 'The dust was right! So Grum gave him a badge. Now he only had to show that.', talk: ['grum', 'No more whispering.'], do: 'Take the badge. Tap it.', tap: 'badge', things: [nilo(20, { m: 'yay' }), a('badge', 'badge', 48, 15, { y: 5 }), a('grum', 'grum', 78, 28, { m: 'yay' })] },
      { place: 'hall', time: 'night', say: 'But this door was for teachers only. Grum knew who Nilo was. The answer was still no.', do: 'Who may go in? Tap.', tap: 'ilva', oops: { nilo: 'He has a badge. But it is a pupil’s badge.', bramble: 'She is a pupil too.' }, things: [nilo(13, { m: 'sad' }, 16), a('bramble', 'bramble', 32, 16), a('ilva', 'ilva', 51, 16), a('grum', 'grum', 71, 20), a('door', 'door', 89, 18)] },
      { place: 'hall', time: 'night', say: 'Professor Ilva opened the door. And there sat Rook, with a teacher’s lost badge!', talk: ['rook', 'I found it on the stairs.'], do: 'Make it stop working. Tap the badge.', tap: 'badge', things: [a('ilva', 'ilva', 16, 17), nilo(36, {}, 16), a('badge', 'badge', 59, 14, { y: 3 }), a('rook', 'rook', 82, 22)] },
    ],
    then: 'Behind Rook lay the great star spell. And somebody had changed it…',
    words: [
      { art: 'grum', here: 'Who are you?', word: 'authentication', real: 'Checking that you are who you say you are.' },
      { art: 'ilva', here: 'Are you allowed?', word: 'authorization', real: 'Checking what this person may do. A different question!' },
      { art: 'mill', here: 'Only the dust', word: 'password hash', real: 'A scramble of the password that cannot be turned back.' },
      { art: 'badge', here: 'The badge', word: 'session', real: 'Proof that you logged in already. It must be easy to cancel.' },
    ],
  },
  {
    slug: 'git', topic: 'Git', title: 'The spell that remembers', ask: 'How do you change things without breaking them?', color: 'yellow', cover: 3,
    scenes: [
      { place: 'hall', time: 'night', say: 'The great spell keeps the stars alight. Rook had changed one word, and out they went.', talk: ['rook', 'I only wanted a friend.'], do: 'Tap Rook.', tap: 'rook', things: [nilo(17), a('spark', 'spark', 50, 22, { m: 'sad', y: 4 }), a('rook', 'rook', 82, 21, { m: 'sad' })] },
      { place: 'hall', time: 'night', say: 'But the spell keeps a picture of itself after every change. Number 4 was Rook’s.', do: 'Tap the last picture that is bright.', tap: 'c3', oops: { c4: 'That is the broken one. Go one back.', c1: 'That works. But then we lose 2 and 3 as well.', c2: 'That works. But then we lose 3 as well.' }, things: [...saves(4, 4), a('rook', 'rook', 10, 15, { m: 'sad' }), a('ilva', 'ilva', 91, 13)] },
      { place: 'hall', time: 'night', say: 'Whoosh! Number 5 looked just like 3. The stars came back, and no picture was lost.', do: 'Tap the new picture.', tap: 'c5', things: [...saves(5, 4), a('rook', 'rook', 10, 15)] },
      { place: 'hall', time: 'night', say: 'Rook had an idea for a star that sings. “Try it on a copy,” said Professor Ilva.', do: 'Tap the copy.', tap: 'try', things: [...saves(3, 4, 3), a('fork', 'fork', 63, 14, { y: 17 }), a('try', 'snap', 70, 12, { y: 25, t: '?' }), a('rook', 'rook', 10, 15), a('ilva', 'ilva', 91, 13)] },
      { place: 'hall', time: 'night', say: 'The copy sang! Bramble read it twice to be sure. Then they joined it to the real spell.', do: 'Tap the new picture.', tap: 'c6', things: [...saves(3, 4, 3), a('fork', 'fork', 63, 14, { y: 17 }), a('try', 'snap', 70, 12, { y: 25, t: '?' }), a('join', 'fork', 77, 14, { y: 17, m: 'yay' }), a('c6', 'snap', 84, 12, { y: 10, t: 'new' }), a('rook', 'rook', 10, 15, { m: 'yay' }), a('bramble', 'bramble', 60, 11)] },
      { place: 'cloud', time: 'night', say: 'A new star sang over Moonwell that night. And on hook 4 hung one more cloak: Rook’s.', talk: ['rook', 'Four letters! Just like you!'], do: 'Tap Rook.', tap: 'rook', things: [nilo(16, { m: 'yay' }, 17), a('rook', 'rook', 41, 19, { m: 'yay' }), a('spark', 'spark', 74, 15, { y: 19, m: 'yay' }), a('bramble', 'bramble', 73, 16, { m: 'yay' }), a('pico', 'pico', 90, 14, { m: 'yay' })] },
    ],
    then: 'The end. Good night, Nilo. Good night, Rook.',
    words: [
      { art: 'snap', t: '3', here: 'A picture of the spell', word: 'commit', real: 'The whole project, saved at one moment, with a note.' },
      { art: 'snap', t: '?', here: 'The copy', word: 'branch', real: 'A place to try things, away from the version that works.' },
      { art: 'bramble', here: 'Bramble reads it twice', word: 'code review', real: 'Somebody else looks before it goes to everybody.' },
      { art: 'fork', m: 'yay', here: 'Joining them', word: 'merge', real: 'The changes from a branch go into the main version.' },
    ],
  },
]
export const storyBySlug = (s?: string) => stories.find((x) => x.slug === s)
