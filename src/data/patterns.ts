export type Kind = 'user' | 'server' | 'db' | 'cache' | 'queue' | 'gate' | 'cdn' | 'worker'
export type Node = { id: string; x: number; y: number; k: Kind; label: string; state?: 'bad' | 'off' | 'new' }
export type Flow = { from: string; to: string; fail?: boolean; back?: boolean; delay?: number; dur?: number; label?: string }
export type Scene = { nodes: Node[]; flows: Flow[]; caption: string; ring?: boolean }
export type Pattern = {
  slug: string
  symptom: string
  name: string
  fix: string
  price: string
  seen: string
  /** the topic page that shows it */
  topic: string
  without: Scene
  with: Scene
}

const L = 80, M = 320, R = 560
const u = (y = 160, label = 'Visitors', id = 'u'): Node => ({ id, x: L, y, k: 'user', label })

export const patterns: Pattern[] = [
  {
    slug: 'load-balancer', symptom: 'One server can’t keep up', name: 'Load balancer',
    fix: 'Put one front door in front of several identical servers and share the requests between them. If one dies, the rest carry on.',
    price: 'One more part to run, and it needs a standby or it becomes the thing that takes you down. Servers must stop keeping data to themselves.',
    seen: 'Almost any site with more than one server.', topic: 'scale',
    without: { caption: 'Everyone lands on one server. It fills up and starts turning people away.', nodes: [u(), { id: 'a', x: R, y: 160, k: 'server', label: 'Server', state: 'bad' }], flows: [{ from: 'u', to: 'a' }, { from: 'u', to: 'a', fail: true, delay: 0.6 }, { from: 'u', to: 'a', fail: true, delay: 1.2 }] },
    with: { caption: 'The balancer deals requests out, so each server gets a third.', nodes: [u(), { id: 'g', x: M, y: 160, k: 'gate', label: 'Balancer', state: 'new' }, { id: 'a', x: R, y: 60, k: 'server', label: 'A' }, { id: 'b', x: R, y: 160, k: 'server', label: 'B' }, { id: 'c', x: R, y: 260, k: 'server', label: 'C' }], flows: [{ from: 'u', to: 'g' }, { from: 'g', to: 'a', delay: 0.3 }, { from: 'g', to: 'b', delay: 0.9 }, { from: 'g', to: 'c', delay: 1.5 }] },
  },
  {
    slug: 'cdn', symptom: 'It’s slow for people far away', name: 'CDN',
    fix: 'Keep copies of files that rarely change in many cities. Visitors get them from the nearest one.',
    price: 'Copies can go stale. You need a plan for clearing them when you publish something new.',
    seen: 'Images, video, scripts and whole static sites.', topic: 'cache',
    without: { caption: 'Every image crosses the ocean, for every visitor.', nodes: [u(160, 'Far away'), { id: 'a', x: R, y: 160, k: 'server', label: 'Origin' }], flows: [{ from: 'u', to: 'a', dur: 3 }, { from: 'a', to: 'u', back: true, dur: 3, delay: 1.5 }] },
    with: { caption: 'Most requests stop at the nearby copy. The origin rests.', nodes: [u(160, 'Far away'), { id: 'c', x: 240, y: 160, k: 'cdn', label: 'Nearby copy', state: 'new' }, { id: 'a', x: R, y: 160, k: 'server', label: 'Origin' }], flows: [{ from: 'u', to: 'c', dur: 0.8 }, { from: 'c', to: 'u', back: true, dur: 0.8, delay: 0.5 }, { from: 'c', to: 'a', dur: 6 }] },
  },
  {
    slug: 'queue', symptom: 'Slow jobs make people wait', name: 'Message queue',
    fix: 'Write the job down, answer the user at once, and let a worker do it afterwards.',
    price: 'The work happens later, so you must show “on its way”, retry failures, and cope with a job arriving twice.',
    seen: 'Emails, video processing, invoices, reports.', topic: 'message-queues',
    without: { caption: 'The visitor stares at a spinner while the email is sent.', nodes: [u(), { id: 'a', x: M, y: 160, k: 'server', label: 'App', state: 'bad' }, { id: 'e', x: R, y: 160, k: 'worker', label: 'Send email' }], flows: [{ from: 'u', to: 'a' }, { from: 'a', to: 'e', dur: 5 }] },
    with: { caption: 'The app replies straight away. The worker catches up in its own time.', nodes: [u(100), { id: 'a', x: 300, y: 100, k: 'server', label: 'App' }, { id: 'q', x: 300, y: 250, k: 'queue', label: 'Queue', state: 'new' }, { id: 'e', x: R, y: 250, k: 'worker', label: 'Worker', state: 'new' }], flows: [{ from: 'u', to: 'a', dur: 1 }, { from: 'a', to: 'u', back: true, dur: 1, delay: 0.5 }, { from: 'a', to: 'q', dur: 1 }, { from: 'q', to: 'e', dur: 3 }] },
  },
  {
    slug: 'pub-sub', symptom: 'One event must reach many places', name: 'Publish and subscribe',
    fix: 'Announce “an order was placed” once. Any service that cares listens for it. The sender does not know or mind who they are.',
    price: 'It is harder to follow what happens after an event. Good tracing becomes a must.',
    seen: 'Orders, notifications, analytics. Kafka is often used here.', topic: 'message-queues',
    without: { caption: 'Orders calls each service itself. One is down, so the whole order fails.', nodes: [{ id: 'o', x: 120, y: 160, k: 'server', label: 'Orders', state: 'bad' }, { id: 'a', x: R, y: 60, k: 'server', label: 'Email' }, { id: 'b', x: R, y: 160, k: 'server', label: 'Stock', state: 'off' }, { id: 'c', x: R, y: 260, k: 'server', label: 'Reports' }], flows: [{ from: 'o', to: 'a' }, { from: 'o', to: 'b', fail: true }, { from: 'o', to: 'c' }] },
    with: { caption: 'Orders announces once. Stock reads it when it is back.', nodes: [{ id: 'o', x: L, y: 160, k: 'server', label: 'Orders' }, { id: 't', x: M, y: 160, k: 'queue', label: 'Topic', state: 'new' }, { id: 'a', x: R, y: 60, k: 'server', label: 'Email' }, { id: 'b', x: R, y: 160, k: 'server', label: 'Stock' }, { id: 'c', x: R, y: 260, k: 'server', label: 'Reports' }], flows: [{ from: 'o', to: 't' }, { from: 't', to: 'a', delay: 0.5 }, { from: 't', to: 'b', delay: 0.5 }, { from: 't', to: 'c', delay: 0.5 }] },
  },
  {
    slug: 'replication', symptom: 'The database drowns in reads', name: 'Read replicas',
    fix: 'Copy the database to other machines. Write to the main one and read from the copies.',
    price: 'Copies lag slightly. Someone may save a change and not see it for a moment.',
    seen: 'Feeds, shops, wikis: anything read more than written.', topic: 'data',
    without: { caption: 'Reads and writes all queue for one machine.', nodes: [u(160, 'App'), { id: 'd', x: R, y: 160, k: 'db', label: 'Database', state: 'bad' }], flows: [{ from: 'u', to: 'd' }, { from: 'u', to: 'd', delay: 0.5, fail: true }, { from: 'u', to: 'd', delay: 1, fail: true }] },
    with: { caption: 'Writes go to the primary, which copies itself to the replicas. Reads spread out.', nodes: [u(160, 'App'), { id: 'd', x: M, y: 40, k: 'db', label: 'Primary' }, { id: 'a', x: R, y: 150, k: 'db', label: 'Replica', state: 'new' }, { id: 'b', x: R, y: 270, k: 'db', label: 'Replica', state: 'new' }], flows: [{ from: 'u', to: 'd', dur: 3 }, { from: 'd', to: 'a', back: true, dur: 3 }, { from: 'd', to: 'b', back: true, dur: 3 }, { from: 'u', to: 'a', delay: 0.4 }, { from: 'u', to: 'b' }] },
  },
  {
    slug: 'sharding', symptom: 'The data won’t fit on one machine', name: 'Sharding',
    fix: 'Split the rows across several databases by a key, such as customer. Each holds part of the whole.',
    price: 'Questions that touch every shard become slow, and moving data between shards is painful. Try everything else first.',
    seen: 'Very large social networks, chat and payment systems.', topic: 'scale',
    without: { caption: 'One disk, everybody’s data, and it is full.', nodes: [u(160, 'App'), { id: 'd', x: R, y: 160, k: 'db', label: 'A to Z', state: 'bad' }], flows: [{ from: 'u', to: 'd', fail: true }, { from: 'u', to: 'd', delay: 1 }] },
    with: { caption: 'The router looks at the key and goes straight to the right shard.', nodes: [u(160, 'App'), { id: 'g', x: M, y: 160, k: 'gate', label: 'Router', state: 'new' }, { id: 'a', x: R, y: 60, k: 'db', label: 'A to H' }, { id: 'b', x: R, y: 160, k: 'db', label: 'I to Q' }, { id: 'c', x: R, y: 260, k: 'db', label: 'R to Z' }], flows: [{ from: 'u', to: 'g' }, { from: 'g', to: 'a', delay: 0.4 }, { from: 'g', to: 'b', delay: 1 }, { from: 'g', to: 'c', delay: 1.6 }] },
  },
  {
    slug: 'consistent-hashing', symptom: 'Adding a cache server empties them all', name: 'Consistent hashing',
    fix: 'Place servers and keys around a circle. Each key belongs to the next server along. Add a server and only part of one neighbour’s keys move.',
    price: 'Load can be lumpy, so each server usually gets many points on the circle.',
    seen: 'Distributed caches and databases such as Cassandra.', topic: 'cache',
    without: { caption: 'With “key divided by number of servers”, a fourth server sends about three keys in four somewhere new.', nodes: [{ id: 'k', x: L, y: 160, k: 'queue', label: 'All keys' }, { id: 'a', x: R, y: 40, k: 'cache', label: 'A', state: 'bad' }, { id: 'b', x: R, y: 120, k: 'cache', label: 'B', state: 'bad' }, { id: 'c', x: R, y: 200, k: 'cache', label: 'C', state: 'bad' }, { id: 'd', x: R, y: 280, k: 'cache', label: 'D', state: 'new' }], flows: [{ from: 'k', to: 'a', fail: true }, { from: 'k', to: 'b', fail: true }, { from: 'k', to: 'c', fail: true }, { from: 'k', to: 'd' }] },
    with: { ring: true, caption: 'Keys go clockwise to the next server. D takes one slice from A. B and C do not notice.', nodes: [{ id: 'a', x: 320, y: 45, k: 'cache', label: 'A' }, { id: 'b', x: 520, y: 160, k: 'cache', label: 'B' }, { id: 'c', x: 320, y: 270, k: 'cache', label: 'C' }, { id: 'd', x: 120, y: 160, k: 'cache', label: 'D', state: 'new' }], flows: [{ from: 'a', to: 'd', dur: 2.6 }] },
  },
  {
    slug: 'rate-limiter', symptom: 'One caller is hogging everything', name: 'Rate limiter',
    fix: 'Give each caller a bucket of tokens that refills slowly. Each request spends one. An empty bucket gets “429 Too Many Requests”.',
    price: 'Set it too tight and you block good customers. The counts must be shared between your servers.',
    seen: 'Public APIs, login forms, anything bots like.', topic: 'rate-limiting',
    without: { caption: 'A bot takes every slot. Real people are left outside.', nodes: [{ id: 'b', x: L, y: 80, k: 'worker', label: 'Bot' }, u(240, 'Person'), { id: 'a', x: R, y: 160, k: 'server', label: 'API', state: 'bad' }], flows: [{ from: 'b', to: 'a', dur: 0.9 }, { from: 'b', to: 'a', dur: 0.9, delay: 0.3 }, { from: 'b', to: 'a', dur: 0.9, delay: 0.6 }, { from: 'u', to: 'a', fail: true }] },
    with: { caption: 'The bot runs out of tokens at the gate. The person walks through.', nodes: [{ id: 'b', x: L, y: 80, k: 'worker', label: 'Bot' }, u(240, 'Person'), { id: 'g', x: M, y: 160, k: 'gate', label: 'Limiter', state: 'new' }, { id: 'a', x: R, y: 160, k: 'server', label: 'API' }], flows: [{ from: 'b', to: 'g', dur: 0.9, fail: true }, { from: 'b', to: 'g', dur: 0.9, fail: true, delay: 0.4 }, { from: 'u', to: 'g' }, { from: 'g', to: 'a' }] },
  },
  {
    slug: 'circuit-breaker', symptom: 'One broken service drags the rest down', name: 'Circuit breaker',
    fix: 'After several failures, stop calling the broken service for a while and use a fallback. Try again later with a single request.',
    price: 'You need a sensible fallback, and thresholds that suit real traffic.',
    seen: 'Payments, recommendations, any third party you call.', topic: 'microservices',
    without: { caption: 'The shop waits on a dead service until the shop is stuck too.', nodes: [u(), { id: 'a', x: M, y: 160, k: 'server', label: 'Shop', state: 'bad' }, { id: 'r', x: R, y: 160, k: 'server', label: 'Reviews', state: 'off' }], flows: [{ from: 'u', to: 'a', fail: true }, { from: 'a', to: 'r', fail: true, dur: 4 }] },
    with: { caption: 'The breaker trips. The shop shows the page without reviews.', nodes: [u(100), { id: 'a', x: 300, y: 100, k: 'server', label: 'Shop' }, { id: 'g', x: 440, y: 230, k: 'gate', label: 'Breaker', state: 'new' }, { id: 'r', x: R, y: 100, k: 'server', label: 'Reviews', state: 'off' }], flows: [{ from: 'u', to: 'a', dur: 1.2 }, { from: 'a', to: 'u', back: true, dur: 1.2, delay: 0.6 }, { from: 'a', to: 'g', dur: 5, fail: true }] },
  },
  {
    slug: 'idempotency', symptom: 'A customer was charged twice', name: 'Idempotency key',
    fix: 'Send a unique key with each payment attempt. If the server has seen that key, it returns the first result instead of charging again.',
    price: 'You have to store the keys and decide how long to keep them.',
    seen: 'Payments, orders, anything a user might tap twice.', topic: 'apis',
    without: { caption: 'The reply got lost, so the phone tried again. Two charges.', nodes: [u(160, 'Tap, tap'), { id: 'a', x: M, y: 160, k: 'server', label: 'Payments' }, { id: 'c', x: R, y: 80, k: 'db', label: 'Charge 1' }, { id: 'd', x: R, y: 240, k: 'db', label: 'Charge 2', state: 'bad' }], flows: [{ from: 'u', to: 'a' }, { from: 'u', to: 'a', delay: 0.8 }, { from: 'a', to: 'c' }, { from: 'a', to: 'd', delay: 0.8 }] },
    with: { caption: 'Same key, same answer. One charge.', nodes: [u(160, 'Tap, tap'), { id: 'g', x: M, y: 160, k: 'gate', label: 'Seen this key?', state: 'new' }, { id: 'c', x: R, y: 160, k: 'db', label: 'Charge 1' }], flows: [{ from: 'u', to: 'g' }, { from: 'u', to: 'g', delay: 0.8 }, { from: 'g', to: 'c', dur: 4 }] },
  },
  {
    slug: 'websocket', symptom: 'Users keep refreshing for news', name: 'WebSocket',
    fix: 'Open one connection and leave it open. The server speaks up the moment something happens.',
    price: 'Every open connection uses memory on a server, and restarts disconnect everybody.',
    seen: 'Chat, live scores, shared documents, games.', topic: 'network',
    without: { caption: '“Anything new?” “No.” “Anything new?” “No.”', nodes: [u(), { id: 'a', x: R, y: 160, k: 'server', label: 'Chat', state: 'bad' }], flows: [{ from: 'u', to: 'a', dur: 1.2 }, { from: 'a', to: 'u', back: true, dur: 1.2, delay: 0.3 }, { from: 'u', to: 'a', dur: 1.2, delay: 0.6 }, { from: 'a', to: 'u', back: true, dur: 1.2, delay: 0.9 }] },
    with: { caption: 'One open line. Messages arrive when there are messages.', nodes: [u(), { id: 'a', x: R, y: 160, k: 'server', label: 'Chat' }], flows: [{ from: 'a', to: 'u', back: true, dur: 2.5 }] },
  },
  {
    slug: 'microservices', symptom: 'Teams keep tripping over each other', name: 'Microservices',
    fix: 'Split the app along clear lines so each team owns, releases and scales its own part.',
    price: 'Function calls become network calls that can fail. For a small team, one well organised app is nearly always better.',
    seen: 'Large companies with many teams.', topic: 'microservices',
    without: { caption: 'Three teams share one codebase and one release. Everyone waits for everyone.', nodes: [u(60, 'Team 1', 'a'), u(160, 'Team 2', 'b'), u(260, 'Team 3', 'c'), { id: 'm', x: R, y: 160, k: 'server', label: 'One big app', state: 'bad' }], flows: [{ from: 'a', to: 'm', fail: true }, { from: 'b', to: 'm' }, { from: 'c', to: 'm', fail: true, delay: 0.7 }] },
    with: { caption: 'Each team ships its own service when it is ready.', nodes: [u(60, 'Team 1', 'a'), u(160, 'Team 2', 'b'), u(260, 'Team 3', 'c'), { id: 'x', x: R, y: 60, k: 'server', label: 'Search', state: 'new' }, { id: 'y', x: R, y: 160, k: 'server', label: 'Basket', state: 'new' }, { id: 'z', x: R, y: 260, k: 'server', label: 'Payments', state: 'new' }], flows: [{ from: 'a', to: 'x' }, { from: 'b', to: 'y', delay: 0.5 }, { from: 'c', to: 'z', delay: 1 }] },
  },
]
