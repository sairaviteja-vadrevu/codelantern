/** The skills check. For each skill, three things you either have done or have not. No imports, so the tests can load it. */
export type Skill = {
  /** the same as the topic's slug when there is a lesson */ slug: string
  name: string
  /** as you would say it in a sentence: "I am strong in …" */ say: string
  /** did it, can explain it, could build it */ can: [did: string, explain: string, build: string]
  /** words in a work story that point to this skill */ find: RegExp
}
export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: 'Frontend',
    skills: [
      { slug: 'browser', name: 'How browsers draw a page', say: 'browser rendering', find: /\b(repaints?|reflows?|layout shifts?|critical css|dom|painting|browser rendering)\b/i, can: ['I have fixed a page that jumped or flickered while loading', 'I can explain what happens between the HTML arriving and the page showing', 'I can find what blocks a page from showing, and remove it'] },
      { slug: 'event-loop', name: 'JavaScript and the event loop', say: 'asynchronous JavaScript', find: /\b(event loop|promises?|async|await|race conditions?|callbacks?|web workers?)\b/i, can: ['I use `async` and `await` nearly every day', 'I can explain why a promise runs before a `setTimeout` of 0', 'I can fix a bug where an old answer arrives after a new one'] },
      { slug: 'components', name: 'Components and state', say: 'component design', find: /\b(react(?! query)|vue|angular|svelte|components?|hooks?|redux|zustand|state management|design system)\b/i, can: ['I have built components that other people use', 'I can explain where a piece of state should live, and why', 'I can design a form or table that a whole team reuses'] },
      { slug: 'web-performance', name: 'Fast pages', say: 'web performance', find: /\b(lighthouse|lcp|inp|cls|web vitals|bundles?|lazy[- ]?load\w*|code[- ]split\w*|re-?renders?|load(ing)? time|virtuali[sz]\w*|page speed|slow page|faster)\b/i, can: ['I have made a slow page faster, and measured it', 'I can explain LCP, INP and CLS in simple words', 'I can take a slow page and find the three biggest causes'] },
      { slug: 'accessibility', name: 'Accessibility', say: 'accessibility', find: /\b(accessib\w+|a11y|aria|screen readers?|wcag|keyboard navigation)\b/i, can: ['I have used my own page with only the keyboard', 'I can explain when to use a button, and when to use a link', 'I can build a dialog that works with a screen reader'] },
      { slug: 'testing', name: 'Testing', say: 'testing', find: /\b(jest|vitest|playwright|cypress|testing library|unit tests?|e2e|end-to-end|automated tests?|test coverage)\b/i, can: ['I have written tests for my own code', 'I can explain what to test, and what is not worth testing', 'I can set up tests for a project that has none'] },
    ],
  },
  {
    name: 'How the web works',
    skills: [
      { slug: 'request', name: 'Requests and responses', say: 'HTTP', find: /\b(http|status codes?|network tab|requests?|headers|502|500s?)\b/i, can: ['I have used the Network tab to find a problem', 'I can explain what happens when somebody opens a page', 'I can handle slow, failed and cancelled requests in an app'] },
      { slug: 'network', name: 'Networking and TCP', say: 'networking', find: /\b(tcp|udp|web ?sockets?|real[- ]?time|live (chat|updates?)|latency|streaming)\b/i, can: ['I have used a WebSocket or live updates', 'I can explain what TCP does when a packet gets lost', 'I can build a small chat with its own server'] },
      { slug: 'names-and-locks', name: 'DNS and HTTPS', say: 'DNS and HTTPS', find: /\b(dns|https|ssl|tls|certificates?|domains?|cors)\b/i, can: ['I have connected a domain, or solved a CORS error', 'I can explain what a certificate proves', 'I can put a site on a new domain with HTTPS'] },
      { slug: 'apis', name: 'APIs', say: 'API design', find: /\b(apis?|rest|graphql|endpoints?|bff|swagger|openapi)\b/i, can: ['I have used an API that somebody else built', 'I can explain what makes a change to an API safe', 'I can design and build a small API with pages and clear errors'] },
    ],
  },
  {
    name: 'Put it on a server',
    skills: [
      { slug: 'vps', name: 'Servers and VPS', say: 'servers', find: /\b(vps|ec2|linux|ubuntu|digital ?ocean|lambda|serverless|aws|azure|gcp)\b/i, can: ['I have used a server or a cloud service', 'I can explain a VPS and serverless, and when I would use each', 'I can set up an empty server for an app'] },
      { slug: 'ssh', name: 'SSH', say: 'SSH', find: /\b(ssh|scp|rsync|bastion)\b/i, can: ['I have logged in to a server with SSH', 'I can explain the two keys, and which one is secret', 'I can allow only keys on a server, without locking myself out'] },
      { slug: 'go-live', name: 'Going live', say: 'deployment', find: /\b(deploy\w*|ci\/?cd|github actions|jenkins|pipelines?|docker|nginx|releases?|rollbacks?|kubernetes)\b/i, can: ['I have put an app online', 'I can explain what a web server does in front of an app', 'I can make a deploy that runs by itself after a merge'] },
    ],
  },
  {
    name: 'Data and logins',
    skills: [
      { slug: 'data', name: 'Databases', say: 'databases', find: /\b(databases?|postgres\w*|mysql|sql|quer(y|ies) (was|were|took)|prisma|slow quer(y|ies)|migrations?)\b/i, can: ['I have written SQL with a JOIN', 'I can explain what an index does, and what it costs', 'I can design tables for a small shop'] },
      { slug: 'cache', name: 'Caching', say: 'caching', find: /\b(cach\w+|react query|tanstack|swr|redis|cdn|stale|memoi[sz]\w*|local ?storage)\b/i, can: ['I have used React Query, a CDN or another cache', 'I can explain how a cache can show old data', 'I can choose what to cache, where, and for how long'] },
      { slug: 'logins', name: 'Logins', say: 'logins and permissions', find: /\b(log ?ins?|sign[- ]?(in|up)|auth\w*|sessions?|permissions?|roles?)\b/i, can: ['I have built a login page, or pages for some users only', 'I can explain the difference between 401 and 403', 'I can build a login with sessions, and store passwords safely'] },
      { slug: 'jwt', name: 'JWT and tokens', say: 'JWT', find: /\b(jwts?|json web tokens?|(access|refresh|bearer) tokens?|token refresh)\b/i, can: ['I have sent an access token from a frontend', 'I can explain why a JWT is hard to cancel, and what a refresh token changes', 'I can build tokens that renew themselves, and notice a stolen one'] },
      { slug: 'oauth', name: 'Sign in with Google', say: 'OAuth', find: /\b(oauth2?|openid|oidc|sso|single sign-?on|social login|sign in with \w+|passkeys?|2fa|mfa|two-factor)\b/i, can: ['I have added a login with Google, GitHub or another provider', 'I can explain what happens between the button and the way back', 'I can check `state` and the ID token on my own server'] },
      { slug: 'web-attacks', name: 'Web attacks', say: 'web security', find: /\b(xss|csrf|sql injection|content[- ]security[- ]policy|saniti[sz]\w+|owasp|pentest\w*|security (holes?|issues?|bugs?|audits?))\b/i, can: ['I have found or fixed a security mistake', 'I can explain XSS and CSRF with an example', 'I can show text from strangers and use it in a query, safely'] },
    ],
  },
  {
    name: 'Ask a database',
    skills: [
      { slug: 'sql-joins', name: 'SQL joins', say: 'SQL', find: /\b(joins?(?= (on|two|the|three|several|tables?))|joined tables|n\+1|foreign keys?|subquer(y|ies))\b/i, can: ['I have joined two tables to answer a question', 'I can explain when a `LEFT JOIN` becomes a normal one by mistake', 'I can write a query over three tables, without help'] },
      { slug: 'sql-grouping', name: 'SQL grouping', say: 'reports in SQL', find: /\b(group by|dashboards?|reports?|analytics|aggregat\w+|window functions?)\b/i, can: ['I have used `GROUP BY` for a report or a chart', 'I can explain `WHERE` and `HAVING`, and which runs first', 'I can find the newest order of each customer with one query'] },
      { slug: 'sql-indexes', name: 'SQL indexes', say: 'query tuning', find: /\b(index(es)?|explain analyze|query plans?|slow quer(y|ies)|query tuning)\b/i, can: ['I have added an index, and the page got faster', 'I can explain why the order of the columns in an index matters', 'I can read a query plan and mend a slow query'] },
      { slug: 'mongodb', name: 'MongoDB', say: 'MongoDB', find: /\b(mongo\w*|embedded documents?)\b/i, can: ['I have saved and changed documents in MongoDB', 'I can explain when to embed, and when to reference', 'I can design the documents for a small shop, and defend them'] },
      { slug: 'mongodb-aggregation', name: 'MongoDB aggregation', say: 'MongoDB pipelines', find: /\b(aggregation pipelines?|\$(lookup|group|match|unwind))/i, can: ['I have used a pipeline with `$match` and `$group`', 'I can explain why the order of the steps matters', 'I can turn a SQL report into a pipeline'] },
    ],
  },
  {
    name: 'Data structures and algorithms',
    skills: [
      { slug: 'hash-maps', name: 'Hash maps', say: 'hash maps', find: /\b(hash ?maps?|look-?ups?|new map|dedup\w*|duplicates?|group(ed|ing)? by)\b/i, can: ['I use objects or a `Map` to look things up', 'I can explain why a lookup takes about one step', 'I can find two numbers with a given sum in one pass'] },
      { slug: 'stacks-queues', name: 'Stacks and queues', say: 'stacks and queues', find: /\b(undo|redo|stacks?|browser history|breadcrumbs?)\b/i, can: ['I have used `push` and `pop` for a real problem', 'I can explain which one undo needs, and why', 'I can check if all brackets in a text are closed'] },
      { slug: 'trees', name: 'Trees', say: 'trees and recursion', find: /\b(trees?|nested|recurs\w+|hierarch\w+|comment threads?|folders?)\b/i, can: ['I have drawn a nested menu, folders or comments', 'I can explain recursion, and how it stops', 'I can walk a tree in two different ways, without help'] },
      { slug: 'binary-search', name: 'Binary search', say: 'binary search', find: /\b(binary search|bisect)\b/i, can: ['I have seen it work on a list', 'I can explain why a million items need only 20 looks', 'I can write it without looking, also for an empty list'] },
      { slug: 'sliding-window', name: 'Sliding window', say: 'the sliding window', find: /\b(sliding window|moving average|rolling (sum|average))\b/i, can: ['I have solved one problem with it', 'I can explain which words in a problem point to it', 'I can solve a new one in about 20 minutes'] },
      { slug: 'two-pointers', name: 'Two pointers', say: 'two pointers', find: /\b(two pointers?)\b/i, can: ['I have solved one problem with it', 'I can explain why it needs a sorted list', 'I can solve a new one in about 20 minutes'] },
      { slug: 'graphs', name: 'Graphs', say: 'graphs', find: /\b(graphs?|bfs|dfs|breadth.first|depth.first|shortest (path|way|route)|dependency (graph|tree|order))\b/i, can: ['I can name a graph in an app I know', 'I can explain why a queue finds the shortest way', 'I can count the ponds in a grid, without help'] },
      { slug: 'heaps', name: 'Heaps', say: 'heaps and priority queues', find: /\b(heaps?|heapq|priority queues?|top[ -]?(k|\d+))\b/i, can: ['I have used a priority queue or `heapq`', 'I can explain why the smallest is always on top', 'I can find the best 10 of a huge list'] },
      { slug: 'dynamic-programming', name: 'Dynamic programming', say: 'dynamic programming', find: /\b(dynamic programming|memoi[sz]\w*|knapsack)\b/i, can: ['I have solved one problem with a table', 'I can explain why writing answers down is so much faster', 'I can say what a box means in a new problem, and solve it'] },
      { slug: 'backtracking', name: 'Backtracking', say: 'backtracking', find: /\b(backtrack\w*|permutations?|combinations?|sudoku)\b/i, can: ['I have written a function that tries, and undoes', 'I can explain what pruning saves', 'I can list every team of three, without help'] },
    ],
  },
  {
    name: 'Build it for real',
    skills: [
      { slug: 'scale', name: 'Scaling', say: 'scaling', find: /\b(scal(e|ed|ing)|load balanc\w*|traffic|million users|spikes?|black friday|concurrent users)\b/i, can: ['I have worked on an app with many users', 'I can explain why a session must not live in one server', 'I can say what breaks first when traffic grows ten times'] },
      { slug: 'design', name: 'System design', say: 'system design', find: /\b(architect\w*|system design|from scratch|end to end design|technical design|rfc)\b/i, can: ['I have helped to decide how a feature is built', 'I can explain the parts of an app I work on, and why they are there', 'I can design a link shortener on a whiteboard in 40 minutes'] },
      { slug: 'git', name: 'Git', say: 'Git', find: /\b(git|merge conflicts?|rebas\w+|code reviews?|pull requests?|monorepo)\b/i, can: ['I work with branches and pull requests', 'I can explain merge and rebase, and when I use each', 'I can undo a bad commit on main without hurting the team'] },
    ],
  },
  {
    name: 'When it grows',
    skills: [
      { slug: 'sql-nosql', name: 'SQL or NoSQL', say: 'choosing a database', find: /\b(mongo\w*|nosql|dynamo\w*|firebase|firestore|documents? database)\b/i, can: ['I have used MongoDB, Firebase or a similar database', 'I can explain when I would not choose SQL', 'I can design the same data in both ways, and compare them'] },
      { slug: 'message-queues', name: 'Message queues', say: 'queues and background jobs', find: /\b(queues?|kafka|rabbitmq|sqs|background jobs?|workers?|cron)\b/i, can: ['I have used something that runs in the background', 'I can explain what happens to a job when its worker crashes', 'I can build a worker that is safe to run twice'] },
      { slug: 'rate-limiting', name: 'Rate limiting', say: 'rate limiting', find: /\b(rate[- ]?limit\w*|throttl\w*|debounc\w*|429)\b/i, can: ['I have debounced a search box, or met a 429', 'I can explain a token bucket', 'I can limit a login page, also with several servers'] },
      { slug: 'microservices', name: 'Microservices', say: 'microservices', find: /\b(micro-?services?|micro-?frontends?|module federation|monolith|service boundar\w*)\b/i, can: ['I have worked on an app made of several services or micro-frontends', 'I can explain why a small team should start with one app', 'I can keep a page working when one service is down'] },
      { slug: 'solid', name: 'SOLID and design patterns', say: 'code design', find: /\b(solid|design patterns?|refactor\w*|reusab\w+|clean code|legacy|shared library)\b/i, can: ['I have cleaned up old code without breaking it', 'I can explain one of the five rules with my own code', 'I can add a new feature without changing the old files'] },
    ],
  },
  {
    name: 'Many things at once',
    skills: [
      { slug: 'concurrency', name: 'Concurrency and parallelism', say: 'concurrency', find: /\b(concurren(cy|t)(?! users)|parallel\w*|at the same time|promise\.all|gather)\b/i, can: ['I have made several requests at the same time, for example with `Promise.all`', 'I can explain concurrency and parallelism with an example from the kitchen', 'I can find out if a slow program is waiting or working'] },
      { slug: 'threads', name: 'Threads and processes', say: 'threads and processes', find: /\b(threads?(?<!comment threads?)|multi-?thread\w*|multi-?process\w*|the gil|web workers?|thread pool)\b/i, can: ['I have used a web worker, a thread or a process pool', 'I can explain the GIL, and when it does not matter', 'I can write a pool of workers that take jobs from a queue'] },
      { slug: 'race-conditions', name: 'Race conditions and locks', say: 'race conditions', find: /\b(race conditions?|mutex\w*|locks?|double (booking|click|submit)s?|sold twice|for update|optimistic (locking|updates?))\b/i, can: ['I have fixed something that only went wrong when two things happened at once', 'I can explain why a lock in Python does not help with four servers', 'I can sell the last seat only once, with one line of SQL'] },
      { slug: 'deadlocks', name: 'Deadlocks', say: 'deadlocks', find: /\b(dead-?locks?|lock (order\w*|timeouts?))\b/i, can: ['I have seen an app that stopped answering, without any error', 'I can explain why one order for all locks is enough', 'I can write a transaction that tries again after a deadlock'] },
      { slug: 'async-python', name: 'Async Python', say: 'async Python', find: /\b(asyncio|async python|aiohttp|semaphores?|httpx)\b/i, can: ['I have written `async def` and `await` in Python', 'I can explain what one slow line does to an async server', 'I can ask 1,000 addresses, ten at a time, with a timeout'] },
    ],
  },
  {
    name: 'AI',
    skills: [
      { slug: 'llm', name: 'How an LLM works', say: 'working with LLMs', find: /\b(llms?|gpt|claude|gemini|language models?|chatbots?|openai|anthropic|prompts?|generative ai)\b/i, can: ['I have called an LLM from my own code', 'I can explain why a model makes things up', 'I can build an API that streams an answer and hides the key'] },
      { slug: 'tokens', name: 'Tokens and context', say: 'tokens and context windows', find: /\b(tokeni[sz]\w+|context windows?|token (limits?|counts?|costs?))\b/i, can: ['I have looked at how many tokens my prompts use', 'I can explain why a long chat gets slower and more expensive', 'I can keep a long chat inside a limit without losing the important part'] },
      { slug: 'embeddings', name: 'Embeddings', say: 'embeddings', find: /\b(embeddings?|semantic search|cosine similarity)\b/i, can: ['I have turned texts into vectors with a model', 'I can explain what it means that two texts are close', 'I can build a search that finds other words with the same meaning'] },
      { slug: 'vector-databases', name: 'Vector databases', say: 'vector databases', find: /\b(vector (databases?|dbs?|stores?|search)|pgvector|pinecone|qdrant|weaviate|chroma ?db|hnsw)\b/i, can: ['I have used pgvector or another vector database', 'I can explain what an HNSW index gives and what it costs', 'I can search by meaning, and only in what a person may read'] },
      { slug: 'rag', name: 'RAG', say: 'RAG', find: /\b(rag|retrieval|knowledge bases?|chunk(s|ing)?)\b/i, can: ['I have let a model answer from my own documents', 'I can explain each step from a file to an answer', 'I can find out if the search or the model made the mistake'] },
      { slug: 'agents', name: 'Tools and agents', say: 'AI agents', find: /\b(ai agents?|agentic|tool (use|calls?|calling)|function calling|mcp|langchain|prompt injection)\b/i, can: ['I have given a model a tool that calls my code', 'I can explain what prompt injection is, and what limits the damage', 'I can build an agent loop with a limit and a person who says yes'] },
      { slug: 'ai-quality', name: 'Testing AI: quality, cost, safety', say: 'testing AI features', find: /\b(evals?|llm (tests?|judges?)|prompt cach(e|ing)|guardrails?)\b/i, can: ['I have checked the same questions before and after a prompt change', 'I can explain why comparing whole texts does not work here', 'I can build an exam, and follow the price and time of each answer'] },
    ],
  },
]
export const skills = skillGroups.flatMap((g) => g.skills)

export type Level = 'strong' | 'some' | 'new'
/** Strong means you can explain it and build it. Having used it is a start, not the same thing. */
export function level(can: string[], slug: string): Level {
  const has = [0, 1, 2].filter((i) => can.includes(`${slug}/${i}`))
  return has.includes(1) && has.includes(2) ? 'strong' : has.length ? 'some' : 'new'
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)

/** What to learn next: first the things you half know, then the new ones, in the order of the menu */
export function nextUp(can: string[], hasLesson: (slug: string) => boolean, n = 3) {
  // The foundations first. Frontend comes last in the course
  const order = [...skillGroups.slice(1), skillGroups[0]].flatMap((g) => g.skills)
  const open = order.filter((s) => hasLesson(s.slug) && level(can, s.slug) !== 'strong')
  return [...open.filter((s) => level(can, s.slug) === 'some'), ...open.filter((s) => level(can, s.slug) === 'new')].slice(0, n)
}

/** A few honest sentences for "tell me about yourself" */
export function intro(can: string[], hasLesson: (slug: string) => boolean) {
  const at = (l: Level) => skills.filter((s) => level(can, s.slug) === l).map((s) => s.say)
  const strong = at('strong').slice(0, 4), next = nextUp(can, hasLesson, 2).map((s) => s.say)
  const some = at('some').filter((s) => !next.includes(s)).slice(0, 3)
  return [
    strong.length && `I am strong in ${list(strong)}. I can explain how they work, and build with them.`,
    some.length && `I also have experience with ${list(some)}.`,
    next.length && `Right now I am going deeper into ${list(next)}.`,
  ].filter(Boolean).join(' ')
}

export type WorkStory = { id: string; made: string; hard: string; did: string; changed: string }
export const parts: { key: Exclude<keyof WorkStory, 'id'>; ask: string; help: string; example: string }[] = [
  { key: 'made', ask: 'What did you build or fix?', help: 'One thing only. Say who used it.', example: 'The order list that our support team uses all day.' },
  { key: 'hard', ask: 'What was the problem?', help: 'Say what hurt, and whom. No code yet.', example: 'With 5,000 orders the page took 8 seconds to load. The team kept a second tab open while waiting.' },
  { key: 'did', ask: 'What did you do about it?', help: 'Say “I”, not “we”. Name the tools, and why you chose them.', example: 'I measured it first. Then I loaded 50 orders at a time from the API, cached them with React Query, and debounced the search.' },
  { key: 'changed', ask: 'What was better afterwards?', help: 'A number is best. A guess is fine if you say that it is one.', example: 'It loads in about 1 second. Support stopped complaining, and two other teams copied the idea.' },
]
export const finished = (s: WorkStory) => parts.every((p) => s[p.key].trim())

/** The skills a story shows, found by the words in it */
export const shows = (s: WorkStory) => skills.filter((k) => k.find.test([s.made, s.hard, s.did].join('\n')))

/** What an interviewer would ask you to improve */
export function advice(s: WorkStory) {
  const all = parts.map((p) => s[p.key]).join(' ')
  return [
    !/\d/.test(s.changed) && !/\b(one|two|three|four|five|six|seven|eight|nine|ten|half|twice|double)\b/i.test(s.changed) && 'Add a number to the result. “8 seconds became 1” is stronger than “it was faster”.',
    /\bwe\b/i.test(s.did) && !/\bI\b/.test(s.did) && 'You wrote “we”. Say what you did yourself, because they are hiring you.',
    s.did.trim().split(/\s+/).length < 12 && 'Say a little more about what you did. Name one choice you made, and why.',
    all.split(/\s+/).length > 200 && 'This takes more than a minute and a half to say. Cut the parts that nobody would miss.',
  ].filter((x) => x !== false)
}
