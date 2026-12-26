/** Problems in Python for the topics about logins and attacks, doing many things at once, and AI. Some start with code that has a real mistake in it.
    Solutions live in /examples/fixes, named after `fn`. No runtime imports, so the tests can load it. */
import type { Problem } from './algorithms/problems'

const range = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))
const queueing = 'Right on the small examples, but here somebody still waits for no reason. What could happen at the same time?'

export const fixes: Record<string, Problem[]> = {
  jwt: [
    {
      fn: 'readBadge', title: 'Look at the seal first', level: 'Medium', params: 'token, secret, now',
      story: ['A token has three parts with dots between them: a header, the facts, and the seal. Return the name in `sub`, but only if the seal fits and `now` is before `exp`. If not, return `None`.', 'This code believes everybody. It reads the facts and never looks at the seal or the time. Fix that.'],
      given: `import base64
import hashlib
import hmac
import json


def unpack(text):
    return base64.urlsafe_b64decode(text + '=' * (-len(text) % 4))


def read_badge(token, secret, now):
    head, body, seal = token.split('.')
    facts = json.loads(unpack(body))
    return facts['sub']
`,
      cases: [{ args: ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtaXJhIiwiZXhwIjo5MDB9.KIcc5PF_rHiuVIpP-dT5hkFgepqhXTTDgEvQ8l2HqFk', 'grim', 100], want: 'mira' }, { args: ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbGRlciIsImV4cCI6OTAwfQ.KIcc5PF_rHiuVIpP-dT5hkFgepqhXTTDgEvQ8l2HqFk', 'grim', 100], want: null }, { args: ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbGRlciIsImV4cCI6OTAwfQ.plONhvsZ-PTG1uDD2nceI_MMCkMM378cdrSrsj-k4fA', 'grim', 100], want: null }, { args: ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0b2JpbiIsImV4cCI6NTB9.KlxShOS44ZzXUD4qr_95wjxWK8zPEamcihs9dHMEp9s', 'grim', 49], want: 'tobin' }, { args: ['eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0b2JpbiIsImV4cCI6NTB9.KlxShOS44ZzXUD4qr_95wjxWK8zPEamcihs9dHMEp9s', 'grim', 50], want: null }],
      hints: ["The right seal is `hmac.new(secret.encode(), f'{head}.{body}'.encode(), hashlib.sha256).digest()`.", 'Compare it with `unpack(seal)`, using `hmac.compare_digest`. Do that before you read the facts.', 'At the end, look at the time: `now < facts["exp"]`.'],
      cost: 'One short calculation for each request, and no database. That is why people like JWTs.',
    },
    {
      fn: 'useTickets', title: 'Each ticket works once', level: 'Medium', params: 'tries',
      story: ['Each login starts with refresh ticket number 1. A good ticket gives you the next one, so after 1 comes 2. `tries` is a list of `[login, number]`.', 'Return `True` or `False` for each try. If anybody comes with a number that is not the newest, there is a copy. Then that login has ended, and nothing works for it any more.'],
      cases: [{ args: [[['a', 1], ['a', 2], ['a', 3]]], want: [true, true, true] }, { args: [[['a', 1], ['a', 1], ['a', 2]]], want: [true, false, false] }, { args: [[['a', 1], ['b', 1], ['a', 1], ['b', 2]]], want: [true, true, false, true] }, { args: [[['a', 5], ['a', 1]]], want: [false, false] }, { args: [[]], want: [] }],
      hints: ['Keep two things: the newest number of each login, and the logins that have ended.', 'A login you have not seen yet has the newest number 1.', 'Check first if the login has ended. Only then look at the number.'],
      cost: 'One step for each try. In a real app this is a table, and the check and the change must be one step.',
    },
  ],
  oauth: [
    {
      fn: 'comeBack', title: 'Is this really your login?', level: 'Easy', params: 'started, answers',
      story: ['`started` says which `state` each browser got when it began to log in. `answers` is a list of `[browser, state]` that come back from Google. Return `in` or `no` for each one.', 'This code only checks if anybody has that state. So Rafe can send his own answer to Mira. And the same answer works twice. Fix both.'],
      given: `def come_back(started, answers):
    result = []
    for browser, state in answers:
        good = state in started.values()
        result.append('in' if good else 'no')
    return result
`,
      cases: [{ args: [{ mira: 's1' }, [['mira', 's1']]], want: ['in'] }, { args: [{ mira: 's1', rafe: 's2' }, [['mira', 's2']]], want: ['no'] }, { args: [{ mira: 's1' }, [['mira', 's1'], ['mira', 's1']]], want: ['in', 'no'] }, { args: [{ mira: 's1' }, [['tobin', 's1'], ['mira', 's1']]], want: ['no', 'in'] }, { args: [{}, [['mira', '']]], want: ['no'] }],
      hints: ['Look up the state of this one browser: `started.get(browser)`.', 'After a good answer, throw the state away. Work on a copy: `waiting = dict(started)`.', 'A browser that never started has no state. Make sure that this is a no.'],
      cost: 'One look into a dictionary for each answer.',
    },
    {
      fn: 'safeReturn', title: 'Back to where you were', level: 'Medium', params: 'path',
      story: ['After the login, people go back to the page they came from. It stands in the address, so anybody can change it. A link to your login could then lead to a false page.', 'Return `path` if it stays on your own site. If not, return `/`. A good path starts with one `/`. Browsers read `//evil.example` as another website, and they treat a backslash like a slash. So refuse every path that has a backslash.'],
      cases: [{ args: ['/me'], want: '/me' }, { args: ['https://evil.example'], want: '/' }, { args: ['//evil.example'], want: '/' }, { args: ['/\\evil.example'], want: '/' }, { args: ['/notes?by=mira'], want: '/notes?by=mira' }, { args: ['me'], want: '/' }, { args: [''], want: '/' }, { args: ['/'], want: '/' }],
      hints: ['`path.startswith("/")` is the first check. It is not enough.', 'Two slashes at the start, and any backslash, must go to `/` too. In Python you write a backslash as `"\\\\"`.'],
      cost: 'Three quick checks. This mistake has a name: open redirect.',
    },
  ],
  'web-attacks': [
    {
      fn: 'showNote', title: 'Put glass over the note', level: 'Easy', params: 'text',
      story: ['Return the note as HTML, inside `<p>` and `</p>`. Whatever a stranger wrote must stay text.', 'Somebody tried it by hand. But they change `&` last, and so they break their own work. They also forgot the quotes. There is something in Python that does it right.'],
      given: `def show_note(text):
    text = text.replace('<', '&lt;')
    text = text.replace('>', '&gt;')
    text = text.replace('&', '&amp;')
    return '<p>' + text + '</p>'
`,
      cases: [{ args: ['hello'], want: '<p>hello</p>' }, { args: ['<b>hop!</b>'], want: '<p>&lt;b&gt;hop!&lt;/b&gt;</p>' }, { args: ['soup & cake'], want: '<p>soup &amp; cake</p>' }, { args: ['"hop"'], want: '<p>&quot;hop&quot;</p>' }, { args: [''], want: '<p></p>' }],
      hints: ['By hand, `&` must be the first one. The others make new `&` signs.', 'Better: `from html import escape`.'],
      cost: 'One walk over the text. Use what is there already, because others have looked for the mistakes.',
    },
    {
      fn: 'findNotes', title: 'A name is not an order', level: 'Easy', params: 'author',
      story: ['Return a list with two things: the query, and a list of its values. A database takes them apart like that.', 'This code glues the name into the query. Put `%s` where the name was, without quotes around it, and send the name as a value.'],
      given: `def find_notes(author):
    return [f"SELECT text FROM notes WHERE author = '{author}'", []]
`,
      cases: [{ args: ['mira'], want: ['SELECT text FROM notes WHERE author = %s', ['mira']] }, { args: ["x' OR '1'='1"], want: ['SELECT text FROM notes WHERE author = %s', ["x' OR '1'='1"]] }, { args: ["O'Hara"], want: ['SELECT text FROM notes WHERE author = %s', ["O'Hara"]] }],
      hints: ['The query is now always the same text. So you do not need the `f`.', 'The second part is `[author]`.'],
      cost: 'It costs nothing. It can even be quicker, because the database knows the query already.',
    },
    {
      fn: 'mayPost', title: 'Where was it written?', level: 'Easy', params: 'origin, ours',
      story: ['The browser says in `origin` which site a form came from. `ours` is our own site. Return `True` only if the order came from us. `origin` can also be `None`.', 'This code looks careful. But anybody can own a site whose name begins like yours. Fix it.'],
      given: `def may_post(origin, ours):
    return not origin or origin.startswith(ours)
`,
      cases: [{ args: ['https://moonwell.example', 'https://moonwell.example'], want: true }, { args: ['https://moonwell.example.evil.example', 'https://moonwell.example'], want: false }, { args: ['http://moonwell.example', 'https://moonwell.example'], want: false }, { args: [null, 'https://moonwell.example'], want: false }, { args: ['null', 'https://moonwell.example'], want: false }],
      hints: ['Not “begins with”, and not “contains”.', 'If you do not know where it came from, the answer is no.'],
      cost: 'One comparison. The simple check is the safe one.',
    },
    {
      fn: 'letTry', title: 'Five words are enough', level: 'Medium', params: 'tries, most, wait',
      story: ['`tries` is a list of `[second, name, right]`, in order of time. `right` says if the password was right.', 'Return `in`, `wrong` or `wait` for each one. If a name has `most` wrong tries that are less than `wait` seconds old, the answer is `wait`, even for the right password. Such a try does not count as wrong. After a good login, the count for that name starts again.'],
      cases: [{ args: [[[0, 'mira', false], [1, 'mira', true]], 3, 60], want: ['wrong', 'in'] }, { args: [[[0, 'mira', false], [1, 'mira', false], [2, 'mira', true]], 2, 60], want: ['wrong', 'wrong', 'wait'] }, { args: [[[0, 'mira', false], [1, 'mira', false], [2, 'tobin', true], [60, 'mira', true]], 2, 60], want: ['wrong', 'wrong', 'in', 'in'] }, { args: [[[0, 'a', false], [1, 'a', true], [2, 'a', false], [3, 'a', true]], 2, 60], want: ['wrong', 'in', 'wrong', 'in'] }, { args: [[], 5, 60], want: [] }],
      hints: ['Keep a list with the times of the wrong tries, for each name.', 'For each try, first throw away the times that are too old: `second - t < wait` stays.', 'Then decide: too many means `wait`. If not, look at `right`.'],
      cost: 'You keep at most `most` times for each name. On several servers, this list lives in Redis.',
    },
  ],
  concurrency: [
    {
      fn: 'boilAll', title: 'Three kettles, one cook', level: 'Easy', params: 'waits',
      story: [
        'Each number in `waits` is one kettle, and says how many seconds it needs. `boil` waits for one kettle.',
        'This code gives the right answer, but it stands beside each kettle until it boils. Make all the kettles boil at the same time. Return the numbers in the same order.',
      ],
      given: `import asyncio


async def boil(seconds):
    await asyncio.sleep(seconds)
    return seconds


async def boil_all(waits):
    done = []
    for w in waits:
        done.append(await boil(w))
    return done
`,
      cases: [{ args: [[0.01, 0.03, 0.02]], want: [0.01, 0.03, 0.02] }, { args: [[]], want: [] }, { args: [[0.02]], want: [0.02] }],
      big: { label: '100 kettles', make: () => ({ args: [range(100, () => 0.05)], want: range(100, () => 0.05) }) }, slow: queueing,
      hints: ['`asyncio.gather` starts many things, and waits until all are done.', 'It wants them one by one, not as a list. A star takes the list apart: `asyncio.gather(*(boil(w) for w in waits))`.'],
      cost: 'All the kettles together take as long as the slowest one.',
    },
    {
      fn: 'cooksNeeded', title: 'How many cooks?', level: 'Medium', params: 'alone, shared, limit',
      story: [
        'One cook first works for `alone` minutes. Nobody can help with that. Then come `shared` minutes of work, which any number of cooks can split evenly.',
        'Return the fewest cooks who finish everything within `limit` minutes. If even a million cooks are not enough, return `0`.',
      ],
      cases: [
        { args: [10, 60, 30], want: 3 }, { args: [30, 10, 30], want: 0 }, { args: [10, 60, 70], want: 1 },
        { args: [10, 61, 30], want: 4 }, { args: [40, 5, 30], want: 0 }, { args: [5, 0, 5], want: 1 },
      ],
      big: { label: 'a million million minutes', make: () => ({ args: [0, 1_000_000_000_000, 3], want: 333_333_333_334 }) },
      hints: ['How many minutes are left for the shared part?', 'Divide the shared minutes by the minutes that are left, and round up. In Python, `-(-a // b)` rounds up.'],
      cost: 'One sum. And it shows a hard limit: the part that nobody can share is never faster, however many cooks you add.',
    },
  ],
  threads: [
    {
      fn: 'splitFairly', title: 'A pile for each kitchen', level: 'Easy', params: 'items, kitchens',
      story: [
        'Before several processes can work, somebody has to split the work. Cut `items` into as many piles as there are `kitchens`.',
        'Keep the order. No pile may have more than one item more than another, and the bigger piles come first. A pile can be empty.',
      ],
      cases: [
        { args: [[1, 2, 3, 4, 5, 6, 7], 3], want: [[1, 2, 3], [4, 5], [6, 7]] }, { args: [[1, 2], 3], want: [[1], [2], []] },
        { args: [[1, 2, 3, 4], 2], want: [[1, 2], [3, 4]] }, { args: [[], 2], want: [[], []] }, { args: [[5, 6, 7], 1], want: [[5, 6, 7]] },
      ],
      big: { label: '200,000 items for 1,000 kitchens', make: () => ({ args: [range(200_000, (i) => i), 1000], want: range(1000, (k) => range(200, (i) => k * 200 + i)) }) },
      hints: ['`divmod(7, 3)` gives `(2, 1)`: two for everybody, and one left over.', 'The first piles get one of the leftovers each. Remember where the next pile starts.'],
      cost: 'Every item is copied once. Between processes that copying is real work, so do not make the piles too small.',
    },
    {
      fn: 'addCounts', title: 'Put the counts together', level: 'Medium', params: 'parts',
      story: [
        'Each kitchen counted its own vegetables, because it cannot see the table of the others. You get one dictionary from each.',
        'Return one list of `[name, number]` for all of them. The biggest number comes first. If two are the same, sort them by name.',
      ],
      cases: [
        { args: [[{ carrot: 3, leek: 1 }, { leek: 5 }]], want: [['leek', 6], ['carrot', 3]] }, { args: [[{ pea: 2 }, { corn: 2 }]], want: [['corn', 2], ['pea', 2]] },
        { args: [[]], want: [] }, { args: [[{}, { pea: 1 }, {}]], want: [['pea', 1]] },
      ],
      hints: ['Walk through all the parts, and add up in one dictionary.', 'For the order, sort by two things: `key=lambda x: (-x[1], x[0])`.'],
      cost: 'Split, count, put together. This way of working is called **map and reduce**, and it works on a thousand computers too.',
    },
  ],
  'race-conditions': [
    {
      fn: 'sellSeats', title: 'One seat, sold ten times', level: 'Easy', params: 'seats, buyers',
      story: [
        'Many buyers press “buy” at the same moment. This code looks if there is a seat, waits for the payment, and then takes the seat.',
        'So everybody sees the same last seat. Fix it. Return how many were sold, and how many are left.',
      ],
      given: `import asyncio


async def sell_seats(seats, buyers):
    left, sold = seats, 0

    async def buy():
        nonlocal left, sold
        if left > 0:
            await asyncio.sleep(0)  # the payment
            left -= 1
            sold += 1

    await asyncio.gather(*(buy() for _ in range(buyers)))
    return [sold, left]
`,
      cases: [{ args: [1, 10], want: [1, 0] }, { args: [5, 2], want: [2, 3] }, { args: [3, 100], want: [3, 0] }, { args: [0, 4], want: [0, 0] }],
      hints: ['Everybody can go on at each `await`. What may have changed when you come back from it?', 'Make one `lock = asyncio.Lock()`, and put the looking and the taking inside `async with lock:`.', 'There is also a way without a lock: take the seat before you wait.'],
      cost: 'With the lock, payments wait for each other. If you take the seat first and pay afterwards, they do not. Then give the seat back when a payment fails.',
    },
    {
      fn: 'loadOnce', title: 'One walk to the cellar', level: 'Medium', params: 'names',
      story: [
        'Things from the cellar are saved, so that nobody walks twice. But when three people ask for tea at the same moment, all three walk.',
        'Let one of them walk, and the others wait for that same walk. Different things must not wait for each other. Return the things, and the number of walks.',
      ],
      given: `import asyncio


async def load_once(names):
    saved, trips = {}, []

    async def load(name):
        trips.append(name)
        await asyncio.sleep(0.03)  # a slow walk to the cellar
        return name.upper()

    async def get(name):
        if name not in saved:
            saved[name] = await load(name)
        return saved[name]

    got = await asyncio.gather(*(get(n) for n in names))
    return [got, len(trips)]
`,
      cases: [{ args: [['tea', 'tea', 'tea']], want: [['TEA', 'TEA', 'TEA'], 1] }, { args: [['tea', 'cake', 'tea']], want: [['TEA', 'CAKE', 'TEA'], 2] }, { args: [[]], want: [[], 0] }],
      big: { label: '200 different things', make: () => ({ args: [range(200, (i) => `t${i}`)], want: [range(200, (i) => `T${i}`), 200] }) }, slow: queueing,
      hints: ['Between looking into `saved` and writing to it, there is an `await`. That is the gap.', 'Save the walk, not the thing: `saved[name] = asyncio.create_task(load(name))`. Then everybody can wait for it.'],
      cost: 'One walk for each thing. A busy cache needs this, or all visitors hit the database at once when an entry runs out.',
    },
  ],
  deadlocks: [
    {
      fn: 'swapAll', title: 'Two keys, two pupils', level: 'Easy', params: 'boxes, swaps',
      story: [
        'There are `boxes` boxes, and each has a lock. For each pair in `swaps`, a pupil needs both boxes at once. It is never the same box twice.',
        'One pupil goes from box 0 to box 1, another from 1 to 0, and both wait for ever. Fix it. Pupils with other boxes must not wait. Return how many swaps were done.',
      ],
      given: `import asyncio


async def swap_all(boxes, swaps):
    locks = [asyncio.Lock() for _ in range(boxes)]
    done = 0

    async def swap(a, b):
        nonlocal done
        async with locks[a]:
            await asyncio.sleep(0.02)  # walk to the other box
            async with locks[b]:
                done += 1

    await asyncio.gather(*(swap(a, b) for a, b in swaps))
    return done
`,
      cases: [{ args: [2, [[0, 1], [1, 0]]], want: 2 }, { args: [3, [[0, 1], [1, 2], [2, 0]]], want: 3 }, { args: [4, [[0, 1], [2, 3]]], want: 2 }, { args: [2, []], want: 0 }],
      big: { label: '300 swaps with different boxes', make: () => ({ args: [600, range(300, (i) => [i * 2, i * 2 + 1])], want: 300 }) }, slow: queueing,
      hints: ['What if everybody opened the box with the smaller number first?', '`first, second = sorted((a, b))`. Then lock `first`, and after that `second`.'],
      cost: 'With one order for everybody, a circle of waiting cannot happen. It costs nothing.',
    },
    {
      fn: 'isStuck', title: 'Who waits for whom?', level: 'Medium', params: 'waits',
      story: [
        'A database looks for deadlocks like this. `waits[2]` is the number of the one that number 2 is waiting for. `-1` means that it waits for nobody.',
        'Return whether some of them wait in a circle, so that they would wait for ever.',
      ],
      cases: [{ args: [[1, 0]], want: true }, { args: [[1, 2, -1]], want: false }, { args: [[1, 2, 3, 1]], want: true }, { args: [[]], want: false }, { args: [[2, 2, -1, 2]], want: false }, { args: [[-1, 2, 3, 1]], want: true }],
      big: { label: 'a line of 200,000', make: () => ({ args: [range(200_000, (i) => (i < 199_999 ? i + 1 : -1))], want: false }) },
      hints: ['Start with one of them, and follow the arrows. When do you know that it is a circle?', 'Two walks may end in the same place, and that is fine. It is only a circle if you meet a place from the same walk again.'],
      cost: 'You look at each one only once, so it takes as many steps as there are people waiting.',
    },
  ],
  'async-python': [
    {
      fn: 'sendLetters', title: 'Three in the air', level: 'Easy', params: 'letters, most',
      story: [
        'This code sends all the letters at once. With a thousand letters, the other side breaks, or shuts you out.',
        'Allow at most `most` letters in the air at the same time. But do not send them one by one either. Return the answers, and the highest number in the air.',
      ],
      given: `import asyncio


async def send_letters(letters, most):
    flying = highest = 0

    async def send(letter):
        nonlocal flying, highest
        flying += 1
        highest = max(highest, flying)
        await asyncio.sleep(0.02)  # the letter is in the air
        flying -= 1
        return letter.upper()

    answers = await asyncio.gather(*(send(x) for x in letters))
    return [answers, highest]
`,
      cases: [{ args: [['a', 'b', 'c'], 2], want: [['A', 'B', 'C'], 2] }, { args: [['a'], 3], want: [['A'], 1] }, { args: [['a', 'b', 'c', 'd'], 1], want: [['A', 'B', 'C', 'D'], 1] }, { args: [[], 2], want: [[], 0] }],
      big: { label: '300 letters, 20 at a time', make: () => ({ args: [range(300, (i) => `n${i}`), 20], want: [range(300, (i) => `N${i}`), 20] }) }, slow: queueing,
      hints: ['A lock lets one in. What lets three in?', 'Make one `asyncio.Semaphore(most)` for all, and put the sending inside `async with` it.'],
      cost: '300 letters, 20 at a time, make 15 rounds. That is 15 times 0.02 seconds.',
    },
    {
      fn: 'waitForAnswers', title: 'The letter that never came back', level: 'Medium', params: 'seconds, patience',
      story: [
        'Each number in `seconds` says how long one friend takes to answer. Some take far too long.',
        'Give each friend `patience` seconds, all at the same time. Return `\'answer\'` or `\'late\'` for each, in order.',
      ],
      given: `import asyncio


async def ask(seconds):
    await asyncio.sleep(seconds)
    return 'answer'


async def wait_for_answers(seconds, patience):
    return await asyncio.gather(*(ask(s) for s in seconds))
`,
      cases: [{ args: [[0.01, 9, 0.01], 0.2], want: ['answer', 'late', 'answer'] }, { args: [[9], 0.05], want: ['late'] }, { args: [[], 1], want: [] }],
      big: { label: '100 slow friends', make: () => ({ args: [range(100, () => 9), 0.05], want: range(100, () => 'late') }) }, slow: queueing,
      hints: ['`async with asyncio.timeout(patience):` raises a `TimeoutError` when the time is up.', 'Write a small function for one friend, with `try` and `except TimeoutError`. Then use `gather` on it.'],
      cost: 'The longest wait is now your choice, and not the choice of the slowest friend.',
    },
  ],
  llm: [
    {
      fn: 'nextWord', title: 'What comes after “moon”?', level: 'Easy', params: 'text, word',
      story: ['This is the smallest language model there is. Look at every place where `word` stands in `text`, and at the word right after it.', 'Return the word that follows most often. If two are equal, take the first one in the alphabet. If nothing follows, return an empty string.'],
      cases: [{ args: ['the moon is far the moon is bright the moon sleeps', 'moon'], want: 'is' }, { args: ['a b a c', 'a'], want: 'b' }, { args: ['good night', 'night'], want: '' }, { args: ['', 'moon'], want: '' }, { args: ['so so so', 'so'], want: 'so' }],
      hints: ['`words = text.split()`. Then `zip(words, words[1:])` gives you each word with its neighbour.', 'Count the neighbours in a `Counter`. For the order, sort by two things: `(-times, name)`.'],
      cost: 'You read the text once. A large model has the same job, but it looks at much more than one word before.',
    },
    {
      fn: 'pickWord', title: 'Throw the dice', level: 'Medium', params: 'chances, dice',
      story: ['A model does not always take the most likely word. It throws dice. `chances` is a list of `[word, chance]`, and all the chances together make 1.', '`dice` is a number from 0 up to 1. Lay the chances next to each other on a line from 0 to 1, and return the word on which `dice` lands.'],
      cases: [{ args: [[['hot', 0.5], ['cold', 0.25], ['red', 0.25]], 0.1], want: 'hot' }, { args: [[['hot', 0.5], ['cold', 0.25], ['red', 0.25]], 0.5], want: 'cold' }, { args: [[['hot', 0.5], ['cold', 0.25], ['red', 0.25]], 0.9], want: 'red' }, { args: [[['yes', 1]], 0.99], want: 'yes' }],
      hints: ['“hot” covers the line from 0 to 0.5. “cold” starts at 0.5.', 'Go through the words. If `dice` is smaller than the chance, this is the word. If not, take the chance away from `dice` and go on.'],
      cost: 'This is why the same question can give two different answers. In Python, `random.choices` does it for you.',
    },
  ],
  tokens: [
    {
      fn: 'gluePair', title: 'Glue two pieces', level: 'Easy', params: 'pieces, first, second',
      story: ['A tokenizer learns by gluing. Walk through `pieces` from left to right. Wherever `first` stands right before `second`, make one piece of the two.', 'Return the new list. A piece can only be used once.'],
      cases: [{ args: [['l', 'o', 'w', 'l', 'o'], 'l', 'o'], want: ['lo', 'w', 'lo'] }, { args: [['a', 'a', 'a'], 'a', 'a'], want: ['aa', 'a'] }, { args: [['x'], 'x', 'y'], want: ['x'] }, { args: [[], 'a', 'b'], want: [] }, { args: [['lo', 'w', 'e', 'r'], 'lo', 'w'], want: ['low', 'e', 'r'] }],
      big: { label: '200,000 pieces', make: () => ({ args: [range(200_000, (i) => 'ab'[i % 2]), 'a', 'b'], want: range(100_000, () => 'ab') }) },
      hints: ['Use `while i < len(pieces)`, because sometimes you go one step and sometimes two.', 'Build a new list. Taking things out of the old one makes all the others move, and that is slow.'],
      cost: 'One walk through the list. A real tokenizer learned about 200,000 such pairs, once, before anybody used it.',
    },
    {
      fn: 'fitHistory', title: 'What still fits', level: 'Medium', params: 'sizes, limit',
      story: ['`sizes` says how many tokens each message of a chat has, from the oldest to the newest. All that you send may have `limit` tokens at most.', 'This code keeps the oldest ones, and even leaves holes in the talk. Keep the **newest** messages that fit, without a hole. Return their sizes in the same order.'],
      given: `def fit_history(sizes, limit):
    kept, total = [], 0
    for size in sizes:
        if total + size <= limit:
            kept.append(size)
            total += size
    return kept
`,
      cases: [{ args: [[3, 4, 5], 9], want: [4, 5] }, { args: [[5, 1, 9, 2], 4], want: [2] }, { args: [[1, 2], 10], want: [1, 2] }, { args: [[20], 5], want: [] }, { args: [[], 5], want: [] }, { args: [[1, 1, 8, 1], 3], want: [1] }],
      hints: ['Start at the end, and walk back.', 'When one message does not fit, stop. Do not look for a smaller one further back.'],
      cost: 'You look at each message once at most. In a real chat, put what must never be lost into the system prompt.',
    },
  ],
  embeddings: [
    {
      fn: 'closeness', title: 'How alike are they?', level: 'Easy', params: 'a, b',
      story: ['`a` and `b` are two lists of numbers, equally long. Multiply them pair by pair and add it all up. Then divide by the length of `a` and by the length of `b`.', 'Return it as a whole percent, with `round`. 100 means the same direction. If one list has only zeros, return `0`.'],
      cases: [{ args: [[1, 0], [1, 0]], want: 100 }, { args: [[1, 0], [0, 1]], want: 0 }, { args: [[1, 2], [2, 4]], want: 100 }, { args: [[3, 4], [4, 3]], want: 96 }, { args: [[0, 0], [1, 1]], want: 0 }, { args: [[1, 0], [-1, 0]], want: -100 }],
      hints: ['The length of a list of numbers is `hypot(*a)`, from `math`. It is the root of all the squares added up.', 'For `[3, 4]` and `[4, 3]`: 12 + 12 is 24, and both lengths are 5. So 24 / 25.'],
      cost: 'This is **cosine similarity**. If all lists have length 1, you can leave out the dividing.',
    },
    {
      fn: 'nearestBooks', title: 'The closest books on the map', level: 'Medium', params: 'books, me, k',
      story: ['Here the map has only two numbers for each place. `books` is a list of `[x, y]`, and `me` is where you stand.', 'Return the numbers of the `k` closest books, the closest one first. The first book has number 0. If two are equally far, the smaller number comes first.'],
      cases: [{ args: [[[5, 5], [1, 1], [2, 0]], [0, 0], 2], want: [1, 2] }, { args: [[[1, 0], [0, 1], [3, 3]], [0, 0], 3], want: [0, 1, 2] }, { args: [[[4, 4]], [0, 0], 5], want: [0] }, { args: [[], [0, 0], 2], want: [] }],
      big: { label: '100,000 books', make: () => ({ args: [range(100_000, (i) => [100_000 - i, 0]), [0, 0], 3], want: [99_999, 99_998, 99_997] }) },
      hints: ['You do not need the root. Whoever has the smaller square is also closer.', '`heapq.nsmallest(k, range(len(books)), key=…)` finds the best few without sorting them all.'],
      cost: 'This looks at every book. That is fine for some ten thousand. For more, you need an index.',
    },
  ],
  rag: [
    {
      fn: 'cutText', title: 'Cut it, but not too hard', level: 'Medium', params: 'words, size, shared',
      story: ['Cut a list of `words` into parts of `size` words. Each part starts with the last `shared` words of the part before it, so that no thought is cut in two. `shared` is always smaller than `size`.', 'This code nearly works. But at the end it adds a part that has nothing new in it. Fix that.'],
      given: `def cut_text(words, size, shared):
    parts = []
    for start in range(0, len(words), size - shared):
        parts.append(words[start:start + size])
    return parts
`,
      cases: [{ args: [['a', 'b', 'c', 'd', 'e', 'f', 'g'], 3, 1], want: [['a', 'b', 'c'], ['c', 'd', 'e'], ['e', 'f', 'g']] }, { args: [['a', 'b', 'c', 'd'], 2, 0], want: [['a', 'b'], ['c', 'd']] }, { args: [['a', 'b'], 5, 2], want: [['a', 'b']] }, { args: [[], 3, 1], want: [] }, { args: [['a', 'b', 'c', 'd'], 3, 2], want: [['a', 'b', 'c'], ['b', 'c', 'd']] }],
      hints: ['When has a part reached the last word?', 'If `start + size >= len(words)`, this was the last part. Stop there.'],
      cost: 'Shared words cost a little more space. In return, a sentence at the edge is whole in at least one part.',
    },
    {
      fn: 'madeUpSources', title: 'Sources that do not exist', level: 'Easy', params: 'answer, given',
      story: ['The model got `given` sources, numbered from 1. In its answer it names them like this: `[2]`.', 'Sometimes it names a source that it never got. Return those numbers, each one once, from small to big.'],
      cases: [{ args: ['A room [1]. Very old [4][2].', 3], want: [4] }, { args: ['All good [1] [2].', 2], want: [] }, { args: ['No idea.', 2], want: [] }, { args: ['See [0], [9] and [9].', 3], want: [0, 9] }, { args: ['It is [12].', 12], want: [] }],
      hints: ["`re.findall(r'\\[(\\d+)\\]', answer)` gives you all the numbers in square brackets, as text.", 'Turn them into numbers first. As text, “12” would come before “9”.'],
      cost: 'A cheap check that needs no second model. It does not prove that the source really says so.',
    },
  ],
  agents: [
    {
      fn: 'useTools', title: 'Answer every note', level: 'Easy', params: 'calls, results',
      story: ['The model asked for several tools at once. `calls` is a list of `[id, name]`. `results` is a dictionary that says what each tool brings.', 'Return a list of `[id, result]`, in the same order. If there is no such tool, the result is `Error: no such tool`. Each call must get an answer, or the model cannot go on.'],
      cases: [{ args: [[['1', 'clock'], ['2', 'dragon']], { clock: 'midnight' }], want: [['1', 'midnight'], ['2', 'Error: no such tool']] }, { args: [[], { clock: 'midnight' }], want: [] }, { args: [[['a', 'soup'], ['b', 'soup']], { soup: 'hot' }], want: [['a', 'hot'], ['b', 'hot']] }],
      hints: ['`results.get(name, …)` gives you something else when the name is missing.', 'Do not raise an error. Tell the model what went wrong, so it can try another way.'],
      cost: 'A mistake is a result too. An agent that hears about it can often help itself.',
    },
    {
      fn: 'runAgent', title: 'A loop with an end', level: 'Medium', params: 'replies, rounds',
      story: ['`replies` is what the model says, one after the other. Each one is `[\'use\', name of a tool]` or `[\'say\', the answer]`.', 'Go through them until it says something. Return the answer and the list of used tools. After `rounds` replies without an answer, return `Stopped` and the tools so far.'],
      cases: [{ args: [[['use', 'clock'], ['use', 'lamp'], ['say', 'Done']], 5], want: ['Done', ['clock', 'lamp']] }, { args: [[['use', 'clock'], ['use', 'clock'], ['use', 'clock']], 2], want: ['Stopped', ['clock', 'clock']] }, { args: [[['say', 'Hello']], 1], want: ['Hello', []] }, { args: [[['use', 'clock'], ['say', 'Late']], 1], want: ['Stopped', ['clock']] }],
      hints: ['`for kind, text in replies[:rounds]:` never goes too far.', 'When `kind` is `say`, you can return at once.'],
      cost: 'Every round is one more call to the model, and the talk gets longer each time. So the limit also protects your money.',
    },
  ],
  'ai-quality': [
    {
      fn: 'scoreAnswers', title: 'Mark the exam', level: 'Easy', params: 'cases',
      story: ['Each case is `[must, answer]`. An answer is right when `must` stands somewhere in it. Big and small letters do not matter.', 'Return how many percent are right, as a whole number made with `round`. For an empty exam, return `0`.'],
      cases: [{ args: [[['30 days', 'You have 30 Days.'], ['no', 'Yes, we do.']]], want: 50 }, { args: [[]], want: 0 }, { args: [[['orla', 'It was Orla.']]], want: 100 }, { args: [[['a', 'a'], ['b', 'b'], ['c', 'x']]], want: 67 }],
      hints: ['`True` counts as 1. So `sum(… for must, answer in cases)` counts the right ones.', 'Put `.lower()` on both sides.'],
      cost: 'Simple, quick and free. But “no” also stands in “I do not know”, so choose the words with care.',
    },
    {
      fn: 'gotWorse', title: 'What did we break?', level: 'Easy', params: 'before, after',
      story: ['You ran the same exam before and after a change. Both lists say `True` or `False` for each question.', 'The score alone can hide something: two new right answers, two new wrong ones, and the same number. Return the numbers of the questions that were right before and are wrong now. The first one has number 0.'],
      cases: [{ args: [[true, true, false], [true, false, true]], want: [1] }, { args: [[false, false], [false, false]], want: [] }, { args: [[true, true], [false, false]], want: [0, 1] }, { args: [[], []], want: [] }],
      hints: ['`zip` walks through both lists together, and `enumerate` counts along.', 'You want `old and not new`.'],
      cost: 'Read these answers yourself before you keep the change. They tell you more than the score.',
    },
  ],
}
export const fixCount = (slugs: string[]) => slugs.reduce((n, s) => n + (fixes[s]?.length ?? 0), 0)
