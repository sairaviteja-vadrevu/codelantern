/** The backend path: one order through topics, queries, problems, the project and the interview questions.
    No runtime imports, so the tests can load it. Names come from the lessons themselves. */
export type Stop =
  | { topic: string }
  | { /** all the database questions of a topic */ ask: string }
  | { /** a step of the project */ build: string }
  | { /** coding problems of an algorithm topic */ solve: string; fns: string[] }
  | { /** interview questions of a topic */ drill: string }
  | { /** one finished work story */ tell: true }
export type Part = { name: string; when: string; /** what you can do at the end */ can: string; stops: Stop[] }

/** This many known answers are enough to go on */
export const enough = 3

export const path: Part[] = [
  {
    name: 'An API that remembers', when: 'Months 1 to 3',
    can: 'You can build an API with a database behind it, test it, and write the SQL yourself.',
    stops: [
      { topic: 'request' }, { topic: 'apis' }, { build: 'first' }, { topic: 'git' }, { topic: 'testing' }, { build: 'tests' },
      { topic: 'hash-maps' }, { topic: 'two-pointers' }, { solve: 'two-pointers', fns: ['heaviestPair', 'sharedHours'] },
      { topic: 'data' }, { topic: 'sql-joins' }, { ask: 'sql-joins' }, { topic: 'sql-grouping' }, { ask: 'sql-grouping' }, { topic: 'sql-indexes' }, { ask: 'sql-indexes' },
      { topic: 'sql-nosql' }, { build: 'database' }, { drill: 'apis' }, { drill: 'data' },
    ],
  },
  {
    name: 'Safe, quick and fair', when: 'Months 4 to 6',
    can: 'You can add logins, a cache, background work and limits, and say why each one is there.',
    stops: [
      { topic: 'names-and-locks' }, { topic: 'logins' }, { build: 'logins' },
      { topic: 'sliding-window' }, { solve: 'sliding-window', fns: ['quietestHours', 'longestMix'] },
      { topic: 'cache' }, { build: 'cache' }, { topic: 'stacks-queues' }, { topic: 'message-queues' }, { build: 'clicks' },
      { topic: 'binary-search' }, { solve: 'binary-search', fns: ['placeFor', 'hottestHour'] },
      { topic: 'rate-limiting' }, { build: 'limits' }, { solve: 'sliding-window', fns: ['firstAlarm'] },
      { drill: 'logins' }, { drill: 'cache' }, { drill: 'message-queues' },
    ],
  },
  {
    name: 'Put it online', when: 'Months 7 to 9',
    can: 'Your app runs on your own server, and a push to GitHub updates it.',
    stops: [
      { topic: 'network' }, { topic: 'vps' }, { topic: 'ssh' }, { topic: 'go-live' }, { topic: 'scale' }, { build: 'docker' },
      { topic: 'trees' }, { topic: 'graphs' }, { solve: 'graphs', fns: ['canReach', 'countPonds', 'daysToFinish'] },
      { topic: 'design' }, { build: 'online' },
      { topic: 'heaps' }, { solve: 'heaps', fns: ['fairSoup', 'mergeTime'] },
      { drill: 'request' }, { drill: 'go-live' },
    ],
  },
  {
    name: 'Design it, and talk about it', when: 'Months 10 to 12',
    can: 'You can plan a system on a whiteboard, solve a coding question out loud, and tell the story of your own project.',
    stops: [
      { tell: true }, { topic: 'microservices' }, { topic: 'solid' }, { topic: 'mongodb' }, { ask: 'mongodb' },
      { topic: 'backtracking' }, { solve: 'backtracking', fns: ['allOrders', 'allTeams'] },
      { topic: 'dynamic-programming' }, { solve: 'dynamic-programming', fns: ['waysUp', 'bestShows', 'canRead'] },
      { drill: 'scale' }, { drill: 'design' }, { drill: 'microservices' }, { drill: 'solid' },
    ],
  },
]

export const idOf = (s: Stop) => ('topic' in s ? `topic-${s.topic}` : 'ask' in s ? `ask-${s.ask}` : 'build' in s ? `build-${s.build}` : 'solve' in s ? `solve-${s.fns[0]}` : 'drill' in s ? `drill-${s.drill}` : 'tell')
export const allStops = path.flatMap((p) => p.stops)

export type Know = { did: string[]; /** finished work stories */ told: number; /** ids of the questions of a database topic */ asks: (slug: string) => string[] }
/** How far the reader is with one stop */
export function count(s: Stop, k: Know): [have: number, of: number] {
  const has = (ids: string[]): [number, number] => [ids.filter((id) => k.did.includes(id)).length, ids.length]
  if ('topic' in s) return has([`story/${s.topic}`])
  if ('ask' in s) return has(k.asks(s.ask).map((id) => `${s.ask}/${id}`))
  if ('build' in s) return has([`project/${s.build}`])
  if ('solve' in s) return has(s.fns.map((fn) => `${s.solve}/${fn}`))
  if ('drill' in s) return [Math.min(enough, k.did.filter((d) => d.startsWith(`drill/${s.drill}-`) && /^\d+$/.test(d.slice(`drill/${s.drill}-`.length))).length), enough]
  return [Math.min(1, k.told), 1]
}
export type State = 'done' | 'skipped' | 'open'
export function state(s: Stop, k: Know): State {
  const [have, of] = count(s, k)
  return have === of ? 'done' : k.did.includes(`skip/${idOf(s)}`) ? 'skipped' : 'open'
}
/** Topics the reader is strong in, by their own skills check, and has not finished here */
export const known = (k: Know, strong: (slug: string) => boolean) => allStops.filter((s) => 'topic' in s && state(s, k) === 'open' && strong(s.topic))
