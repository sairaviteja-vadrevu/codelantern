import server from '../../../examples/cache/server.js?raw'
import db from '../../../examples/cache/db.js?raw'
import product from '../../../examples/cache/Product.jsx?raw'
import headers from '../../../examples/cache/headers.js?raw'
import lru from '../../../examples/cache/lru.js?raw'
import type { Extra } from './types'

export const cache: Extra = {
  examples: [
    {
      id: 'frontend', tab: 'Frontend', title: 'Remember what you already fetched',
      when: 'Use it when people move between pages and come back. The second visit shows the data at once, with no spinner.',
      packages: ['@tanstack/react-query'],
      setup: [{ cmd: 'npm install @tanstack/react-query', does: 'Add the package to a React app, then wrap your app in its QueryClientProvider' }],
      files: [{ name: 'Product.jsx', code: product }],
      notes: [
        '`queryKey` is the label on the shelf. Two components with the same key share one copy.',
        '`staleTime` is how long to trust it. Without it, the copy counts as old straight away and is fetched again in the background.',
        '`invalidateQueries` throws the copy out after you change the original.',
      ],
      mistake: 'Leaving `id` out of the key. Every product then shares one copy, and people see the wrong one.',
    },
    {
      id: 'backend', tab: 'Backend', title: 'Ask Redis before the database',
      when: 'Use it when many people ask for the same slow thing. This pattern is called **cache-aside**, and it is the one you will meet most often.',
      packages: ['express', 'redis'],
      setup: [
        { cmd: 'npm install express redis', does: 'Add the packages' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'docker run -p 6379:6379 redis', does: 'Start Redis on your machine' },
      ],
      files: [{ name: 'server.js', code: server }, { name: 'db.js', code: db }],
      notes: [
        'Ask for the same product twice and look at the `X-Cache` header. It says MISS, then HIT.',
        '`EX: 60` is the expiry time. If you ever forget to clear a copy, it fixes itself within a minute.',
        '`redis.del` runs after the database has saved. The other way round, a reader could put the old value straight back.',
      ],
      mistake: 'Caching without an expiry. One missed clear, and the wrong price stays up until somebody notices.',
    },
    {
      id: 'headers', tab: 'Browser and CDN', title: 'Let the browser keep it',
      when: 'Use it for files and for answers that are the same for everyone. It needs no extra package or server, only a header.',
      packages: ['express'],
      setup: [
        { cmd: 'npm install express', does: 'Add the package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
      ],
      files: [{ name: 'headers.js', code: headers }],
      notes: [
        '`max-age` is for the browser, in seconds. `s-maxage` is for shared caches such as a CDN.',
        '`immutable` means “do not even ask if this changed”. It is only safe when a new version gets a new file name.',
        '`no-store` means nobody keeps a copy. Use it for anything personal.',
      ],
      mistake: 'Marking a personal page `public`. A CDN may then show one person’s page to somebody else.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What is a cache, and when would you not use one?',
      answer: [
        'A cache keeps a copy of an answer somewhere quicker to reach, so you do the slow work once.',
        'I would skip it when the data changes on nearly every read, when it must always be exact, such as a balance during a payment, or when the original is already quick. A cache adds a second copy that can be wrong, so it has to earn its place.',
      ],
      checking: 'That you know it has a cost, not only a benefit.',
      trap: 'Saying “it makes things faster” and stopping there.',
      next: 'How would you know if the cache is helping? Measure the hit rate, and compare response times with and without it.',
    },
    {
      kind: 'Backend', q: 'A price changes in the database, but customers still see the old one. How do you fix it?',
      answer: [
        'First I would find which copy is old: the browser, the CDN or Redis. The response headers usually tell you.',
        'Then I would clear the copy whenever the price is saved, and keep a short expiry as a safety net. The clear can fail, and the expiry limits how long a mistake can last.',
        'At checkout I would read the price from the database, because there it has to be right.',
      ],
      checking: 'That you look for the cause before changing things, and that you know different places need different freshness.',
      trap: 'Only making the expiry shorter. That shrinks the problem without fixing it.',
      next: 'What if clearing the cache fails? Retry it, for example through a queue, and rely on the expiry until then.',
    },
    {
      kind: 'Backend', q: 'A very popular item expires and thousands of requests hit the database at once. What do you do?',
      answer: [
        'This is a **cache stampede**. I would let one request rebuild the copy while the others wait for it or get the slightly old one.',
        'I would also add a little randomness to expiry times, so many items do not expire in the same second. For the few hottest items, I would refresh them in the background before they run out.',
      ],
      checking: 'That you can picture what happens under heavy traffic.',
      trap: 'Suggesting a bigger database. It costs more, and the spike is still there.',
      next: 'How do you make sure only one request rebuilds it? A short lock in Redis: SET with NX and an expiry.',
    },
    {
      kind: 'Frontend', q: 'You release a new version, but some people still get the old JavaScript. Why?',
      answer: [
        'Their browser or the CDN kept a copy under the same file name.',
        'I would put a hash in each file name, so new code has a new address, and cache those files for a long time. The HTML page is the opposite: it should be checked every time with `no-cache`, because it points to the current files.',
      ],
      checking: 'That you treat the HTML and its files differently.',
      trap: 'Mixing up `no-cache` and `no-store`. The first keeps a copy but checks before using it. The second keeps nothing.',
      next: 'What about someone with the old page still open? Keep the old files online for a while, so their page can still load them.',
    },
    {
      kind: 'Coding', q: 'Build a cache with a size limit that drops whatever was used longest ago.',
      answer: [
        'This is an **LRU cache**. Both `get` and `set` should take the same time however full it is, so searching through a list is out.',
        'In JavaScript, a `Map` remembers the order things were added. I take an item out and put it back each time it is used, so the first key is always the oldest. In a language without that, I would join a hash map to a doubly linked list.',
      ],
      code: { name: 'lru.js', code: lru },
      checking: 'That you say the speed you are aiming for before you write code, and that reading an item counts as using it.',
      trap: 'Forgetting to move an item in `get`. Then it drops the oldest item, not the least recently used one.',
      next: 'How would you add an expiry time? Store the time beside each value, and treat it as missing once that has passed.',
    },
  ],
}
