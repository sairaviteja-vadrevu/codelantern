import basket from '../../../examples/scale/basket.js?raw'
import balancer from '../../../examples/scale/balancer.conf?raw'
import retry from '../../../examples/scale/retry.js?raw'
import bucket from '../../../examples/scale/bucket.js?raw'
import type { Extra } from './types'

export const scale: Extra = {
  examples: [
    {
      id: 'backend', tab: 'Backend', title: 'Make the servers forget',
      when: 'Use it before you add a second server. The basket moves out of the server’s memory and into Redis, so any server can answer.',
      packages: ['express', 'express-session', 'connect-redis', 'redis'],
      setup: [
        { cmd: 'npm install express express-session connect-redis redis', does: 'Add the packages' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'docker run -p 6379:6379 redis', does: 'Start Redis on your machine' },
        { cmd: 'SESSION_SECRET=change-me PORT=3001 node basket.js', does: 'Run it, then run a second one on port 3002 with the same secret' },
      ],
      files: [{ name: 'basket.js', code: basket }],
      notes: [
        'The cookie holds only an id. The basket itself sits in Redis under that id.',
        'Every server needs the same `SESSION_SECRET`. With different ones, each server rejects the others’ cookies.',
        '`trust proxy` tells Express that a load balancer in front handles HTTPS.',
      ],
      mistake: 'Leaving out `store`. Everything works with one server, then baskets vanish when you add the second.',
      check: 'Tested with two servers, stopping one halfway. Redis was a small stand-in.',
    },
    {
      id: 'balancer', tab: 'Load balancer', title: 'Share out the visitors',
      when: 'Use it when one server is not enough, or when you want the site to survive losing one.',
      packages: [],
      setup: [
        { cmd: 'sudo apt install nginx', does: 'Add Nginx on a machine of its own' },
        { cmd: 'sudo nginx -t && sudo systemctl reload nginx', does: 'Check the file, and use it only if it is fine' },
      ],
      files: [{ name: 'balancer.conf', code: balancer }],
      notes: [
        '`least_conn` sends each request to the least busy server. Leave the line out and they take turns.',
        'Free Nginx learns that a server is down when a visitor’s request fails. It then tries the next one, so most visitors never notice.',
        'The addresses start with `10.`, so they are private. Only the balancer is open to the internet.',
      ],
      mistake: 'Having one balancer and calling it safe. It is now the one thing that must not fail. Cloud providers run theirs in pairs.',
      check: 'We have not run this file as part of our tests. Check yours with nginx -t.',
    },
    {
      id: 'frontend', tab: 'Frontend', title: 'Try again, politely',
      when: 'Use it for reading data. While a server restarts, a second try a moment later usually works, and nobody sees an error.',
      packages: [],
      setup: [{ cmd: "const res = await getWithRetry('/api/products')", does: 'Copy the file into your project and use it in place of fetch. Nothing to install' }],
      files: [{ name: 'retry.js', code: retry }],
      notes: [
        'Only some codes are worth another try. A `404` will still be a `404`.',
        'The waits get longer, which is called **exponential backoff**. The random part is called **jitter**.',
        'TanStack Query retries by itself, so do not add this on top.',
      ],
      mistake: 'Retrying at once, without limit. Thousands of browsers then keep a struggling server down.',
      check: 'Tested against a server that is busy twice and then recovers.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What is the difference between scaling up and scaling out?',
      answer: [
        'Scaling up, or **vertical**, means a bigger machine. Scaling out, or **horizontal**, means more machines.',
        'Up is simple and needs no change to the code, but there is a largest size and still only one machine to lose. Out goes further and survives a failure, but the servers must not keep anything important to themselves.',
        'I would often scale up first, because it buys time cheaply.',
      ],
      checking: 'That you do not treat the bigger machine as a wrong answer.',
      trap: 'Jumping to fifty servers for a problem that one bigger machine solves.',
      next: 'Which is easier for a database? Up. Scaling a database out means copies or splitting the data, and both are hard work.',
    },
    {
      kind: 'Backend', q: 'You add a second server, and people keep getting logged out. Why?',
      answer: [
        'The login was kept in the first server’s memory. When the balancer sends the next request to the second server, it has never heard of that person.',
        'I would move sessions to a shared place such as Redis, so any server can look them up. **Sticky sessions**, where each visitor always gets the same server, work as a quick fix. People are still logged out whenever that server stops.',
      ],
      checking: 'That you understand stateless servers from a symptom, not only from the definition.',
      trap: 'Stopping at sticky sessions. Every release or crash logs people out again.',
      next: 'Would a signed token such as a JWT help? Yes, any server can check it without a lookup. But it is hard to cancel before it runs out.',
    },
    {
      kind: 'Backend', q: 'Someone changes their name, reloads, and sees the old one. You use read replicas. What happened?',
      answer: [
        'The write went to the main database, and the read came from a copy that had not caught up yet. This is **replication lag**, usually well under a second.',
        'I would read a person’s own data from the main database for a short while after they change it. Everyone else can keep reading from the copies, because they will not notice.',
      ],
      checking: 'That you find a fix for the one person affected, without giving up the replicas.',
      trap: 'Sending every read to the main database. Then the replicas do nothing.',
      next: 'What if the lag grows to a minute? Watch it as a number, raise an alarm, and stop using a copy that is too far behind.',
    },
    {
      kind: 'Backend', q: 'How would you choose what to split a database by?',
      answer: [
        'I look for a key that spreads the load evenly and keeps together what is read together. For a shop tool with many companies, the company id often works, because nearly every query is about one company.',
        'I would avoid dates. All new data then lands on the same machine, which is as busy as before.',
        'First I would try indexes, caching, replicas and a bigger machine. Splitting is hard to undo.',
      ],
      checking: 'That you think about even load, common queries, and whether it is needed at all.',
      trap: 'Forgetting queries that need every shard. A report over all customers becomes slow and awkward.',
      next: 'What if one customer is bigger than all the others? Give them a shard of their own.',
    },
    {
      kind: 'Coding', q: 'Build a rate limiter: ten requests at once, then one per second.',
      answer: [
        'I would use a **token bucket**. Each caller has a bucket with ten tokens. A request costs one, and one comes back every second.',
        'There is no need for a timer per caller. When a request arrives, I work out how much time has passed and add that many tokens.',
      ],
      code: { name: 'bucket.js', code: bucket },
      checking: 'That short bursts are fine, that a bucket never overfills, and that you pass the clock in so it can be tested.',
      trap: 'Counting per minute and starting again at zero. Somebody can send ten just before the minute ends and ten just after.',
      next: 'What changes with several servers? The buckets move to Redis, so all servers count together. Old buckets also need removing, or the map grows forever.',
    },
  ],
}
