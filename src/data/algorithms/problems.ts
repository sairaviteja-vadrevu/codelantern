/** Original problems. Solutions live in /examples/algorithms/problems, named after `fn`. Keep this file free of imports. */
export type Case = { args: unknown[]; want: unknown }
export type Problem = {
  fn: string
  title: string
  level: 'Easy' | 'Medium'
  story: string[]
  params: string
  cases: Case[]
  /** Too big to show. Catches answers that work but take too long. */
  big?: { label: string; make: () => Case }
  hints: string[]
  cost: string
  /** Where the Python version needs other words */
  py?: { hints?: string[]; cost?: string }
}
/** Python writes names with underscores: heaviestPair becomes heaviest_pair */
export const pyName = (fn: string) => fn.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
const range = (n: number, f: (i: number) => unknown) => Array.from({ length: n }, (_, i) => f(i))

export const problems: Record<string, Problem[]> = {
  'two-pointers': [
    {
      fn: 'heaviestPair', title: 'Two seats in the cable car', level: 'Easy', params: 'weights, limit',
      story: [
        'A cable car takes exactly two people, and the pair may weigh `limit` at most. You get everyone’s weight, from lightest to heaviest.',
        'Return the weight of the heaviest pair that may ride. If no pair may, return `0`.',
      ],
      cases: [
        { args: [[45, 60, 72, 80, 95], 150], want: 140 },
        { args: [[50, 50, 50], 100], want: 100 },
        { args: [[90, 95, 110], 150], want: 0 },
        { args: [[70], 200], want: 0 },
        { args: [[40, 55, 65, 90], 300], want: 155 },
      ],
      big: { label: '200,000 people', make: () => ({ args: [range(200_000, (i) => i + 1), 200_001], want: 200_001 }) },
      hints: ['Start with the lightest and the heaviest person. What do you know if they are too heavy together?', 'If they fit, write the sum down. Then try to beat it. Which finger can make the pair heavier?'],
      cost: 'Each step drops one person, so there are never more steps than people. It needs no extra list.',
    },
    {
      fn: 'sharedHours', title: 'When are we both free?', level: 'Easy', params: 'a, b',
      story: [
        'Two people each send you the hours they are free, from early to late, without repeats.',
        'Return the hours when both are free, from early to late.',
      ],
      cases: [
        { args: [[9, 11, 14, 16], [10, 11, 16, 18]], want: [11, 16] },
        { args: [[8, 9], [10, 12]], want: [] },
        { args: [[], [9, 10]], want: [] },
        { args: [[13], [9, 10, 11, 12, 13]], want: [13] },
        { args: [[9, 10, 11], [9, 10, 11]], want: [9, 10, 11] },
      ],
      big: { label: 'Two calendars with 300,000 hours each', make: () => ({ args: [range(300_000, (i) => i * 2), range(300_000, (i) => i * 3)], want: range(100_000, (i) => i * 6) }) },
      hints: ['Put a finger at the start of each list. What do you do when both point at the same hour?', 'If one points at 9 and the other at 10, can the 9 still find a partner?'],
      cost: 'Every step moves at least one finger forward, so the work is the two lengths added, not multiplied.',
    },
    {
      fn: 'shortestWait', title: 'Bus to train', level: 'Medium', params: 'buses, trains',
      story: [
        'You arrive by bus and leave by train. `buses` holds arrival times and `trains` holds departure times. Both are in minutes, from early to late.',
        'You can catch a train that leaves when your bus arrives, or later. Return the shortest wait any bus can give you. If no bus reaches a train, return `-1`.',
      ],
      cases: [
        { args: [[10, 30, 55], [5, 25, 48, 60]], want: 5 },
        { args: [[10, 20], [20, 40]], want: 0 },
        { args: [[50], [10, 20]], want: -1 },
        { args: [[1, 2, 3, 40], [30, 47]], want: 7 },
        { args: [[], [10]], want: -1 },
      ],
      big: { label: '100,000 buses and trains', make: () => ({ args: [range(100_000, (i) => i * 10), range(100_000, (i) => i * 10 + 7)], want: 7 }) },
      hints: ['For one bus, which train matters? Only the first one that has not left yet.', 'The next bus comes later. Can it ever need a train that the last bus already missed?'],
      cost: 'Neither finger ever goes back, so every bus and every train is looked at once.',
    },
  ],
  'sliding-window': [
    {
      fn: 'quietestHours', title: 'A quiet time to update', level: 'Easy', params: 'noise, size',
      story: [
        'You want to update a server while few people use it. `noise` holds the number of visitors in each hour, and the update takes `size` hours in a row.',
        'Return the index of the hour to start. If several are equally quiet, return the earliest. `size` is at least 1 and never longer than the list.',
      ],
      cases: [
        { args: [[8, 3, 2, 4, 9, 1], 2], want: 1 },
        { args: [[5, 5, 5, 5], 2], want: 0 },
        { args: [[9, 4, 7], 1], want: 1 },
        { args: [[4, 2, 6], 3], want: 0 },
        { args: [[9, 8, 7, 1, 0, 2], 3], want: 3 },
      ],
      big: { label: '200,000 hours, 50,000 at a time', make: () => ({ args: [range(200_000, (i) => (i >= 100_000 && i < 150_000 ? 4 : 5)), 50_000], want: 100_000 }) },
      hints: ['Add up the first `size` hours. What changes when you slide along by one?', 'One hour comes in and one drops out. The rest of the sum stays as it is.'],
      cost: 'Each hour is added once and taken away at most once, however long the update is.',
    },
    {
      fn: 'longestMix', title: 'The longest mix', level: 'Medium', params: 'artists, kinds',
      story: [
        'A radio show plays songs from a list, in order. `artists` says who made each song. You may pick any stretch of the list, but with at most `kinds` different artists in it.',
        'Return the length of the longest stretch.',
      ],
      cases: [
        { args: [['Mia', 'Leo', 'Mia', 'Zoe', 'Zoe', 'Mia'], 2], want: 4 },
        { args: [['Mia', 'Mia', 'Mia'], 1], want: 3 },
        { args: [['Mia', 'Leo', 'Zoe'], 1], want: 1 },
        { args: [['Mia', 'Leo', 'Zoe'], 5], want: 3 },
        { args: [[], 2], want: 0 },
      ],
      big: { label: '100,000 songs', make: () => ({ args: [range(100_000, (i) => (i % 2 ? 'Mia' : 'Leo')), 2], want: 100_000 }) },
      hints: ['Add songs on the right. What has to happen when there is one artist too many?', 'Dropping one song may not be enough to lose an artist. Count the songs by each artist with a `Map`.'],
      cost: 'Each song comes in once and drops out at most once. The `Map` never holds more than one artist too many.',
      py: {
        hints: ['Add songs on the right. What has to happen when there is one artist too many?', 'Dropping one song may not be enough to lose an artist. Count the songs by each artist with a `dict`.'],
        cost: 'Each song comes in once and drops out at most once. The `dict` never holds more than one artist too many.',
      },
    },
    {
      fn: 'firstAlarm', title: 'Too many logins', level: 'Medium', params: 'times, limit, seconds',
      story: [
        'Somebody may be guessing a password. `times` holds the second of each login attempt, from early to late.',
        'An alarm rings on the first attempt that makes **more than** `limit` attempts within the last `seconds` seconds. An attempt exactly `seconds` ago no longer counts. Return the time the alarm rings, or `-1` if it never does.',
      ],
      cases: [
        { args: [[1, 5, 8, 9], 2, 5], want: 9 },
        { args: [[0, 10, 20, 30], 1, 10], want: -1 },
        { args: [[3, 3, 3], 2, 1], want: 3 },
        { args: [[1, 2, 50, 51, 52], 2, 10], want: 52 },
        { args: [[], 3, 60], want: -1 },
      ],
      big: { label: '200,000 attempts', make: () => ({ args: [range(200_000, (i) => i), 60_000, 60_000], want: -1 }) },
      hints: ['When a new attempt arrives, which old ones stop counting?', 'The attempts that still count are always next to each other. How many are there between your two fingers?'],
      cost: 'Each attempt is added once and forgotten at most once. Real rate limiters work this way.',
    },
  ],
  'binary-search': [
    {
      fn: 'placeFor', title: 'Where do I land?', level: 'Easy', params: 'scores, score',
      story: [
        'A leaderboard is sorted from **highest to lowest**. You finish a game with `score`.',
        'Return your place, starting at 1. Players who already have the same score stay ahead of you.',
      ],
      cases: [
        { args: [[90, 70, 50], 80], want: 2 },
        { args: [[90, 70, 70, 50], 70], want: 4 },
        { args: [[90, 70], 95], want: 1 },
        { args: [[90, 70], 10], want: 3 },
        { args: [[], 42], want: 1 },
      ],
      hints: ['You are looking for a border: the first player with a lower score than yours.', 'You might come last, one place after everyone. So let `high` start at `scores.length`.'],
      cost: 'The list halves each time. A million players take about 20 looks.',
      py: { hints: ['You are looking for a border: the first player with a lower score than yours.', 'You might come last, one place after everyone. So let `high` start at `len(scores)`.'] },
    },
    {
      fn: 'hottestHour', title: 'The hottest hour', level: 'Medium', params: 'temps',
      story: [
        'The temperature rises through the day, reaches its top once, then falls. It is never the same two hours running. On some days it only rises, or only falls.',
        'Return the index of the hottest hour, without looking at every hour.',
      ],
      cases: [
        { args: [[14, 18, 23, 27, 25, 19]], want: 3 },
        { args: [[30, 28, 21]], want: 0 },
        { args: [[12, 15, 19]], want: 2 },
        { args: [[20]], want: 0 },
        { args: [[10, 30, 29, 28, 27, 26, 25]], want: 1 },
      ],
      hints: ['The list is not sorted, but one look at an hour and its neighbour tells you something. What?', 'If it is still getting warmer, the top must be further right.'],
      cost: 'Half the day goes with every look. You never needed a sorted list, only a reason to throw away half.',
    },
    {
      fn: 'slowestPrinter', title: 'The slowest printer that will do', level: 'Medium', params: 'jobs, minutes',
      story: [
        'Slow printers are cheaper. `jobs` holds the number of pages in each job. A printer prints a fixed number of pages a minute, and starts each job at the beginning of a new minute, even if it had time left.',
        'Return the lowest speed, in whole pages a minute, that finishes all jobs within `minutes`. There is always at least one minute for each job.',
      ],
      cases: [
        { args: [[10, 20, 30], 6], want: 10 },
        { args: [[10, 20, 30], 3], want: 30 },
        { args: [[7], 7], want: 1 },
        { args: [[5, 5, 5], 4], want: 5 },
        { args: [[100, 1, 1], 12], want: 10 },
      ],
      hints: ['There is no list to search, but there is a range of speeds, from 1 to the biggest job.', 'If a speed is fast enough, every higher speed is too. So there is a border. Write a small function that says whether one speed is enough.'],
      cost: 'With a biggest job of a million pages, you test about 20 speeds. Each test walks through the jobs once.',
    },
  ],
}
