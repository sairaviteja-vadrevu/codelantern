/** Original problems. Solutions live in /examples/algorithms/problems, named after `fn`. Keep this file free of imports. */
export type Case = { args: unknown[]; want: unknown }
export type Problem = {
  fn: string
  title: string
  level: 'Easy' | 'Medium' | 'Hard'
  story: string[]
  params: string
  cases: Case[]
  /** Too big to show. Catches answers that work but take too long. */
  big?: { label: string; make: () => Case }
  hints: string[]
  cost: string
  /** Where the Python version needs other words */
  py?: { hints?: string[]; cost?: string }
  /** Code to start from, with a mistake in it. Python only */
  given?: string
  /** What to say when only the big example takes too long */
  slow?: string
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
  graphs: [
    {
      fn: 'canReach', title: 'Is there a way?', level: 'Easy', params: 'doors, start, goal',
      story: [
        'A castle has rooms with numbers, from 0 up. `doors[3]` lists the rooms you can walk into from room 3. Some doors only open one way.',
        'You stand in room `start`. Return whether you can get to room `goal`, through any number of doors.',
      ],
      cases: [
        { args: [[[1], [2], []], 0, 2], want: true },
        { args: [[[1], [2], []], 2, 0], want: false },
        { args: [[[1], [0], [1]], 0, 2], want: false },
        { args: [[[1, 2], [0, 3], [0], []], 2, 3], want: true },
        { args: [[[]], 0, 0], want: true },
      ],
      big: { label: 'a castle with 100,000 rooms in a row', make: () => ({ args: [range(100_000, (i) => (i < 99_999 ? [i + 1] : [])), 0, 99_999], want: true }) },
      hints: ['Keep a list of rooms you still have to look into. It starts with one room.', 'Rooms can lead back to each other. What stops you from walking in circles for ever? Remember the rooms you have seen in a `Set`.', 'A function that calls itself runs out of room when the castle is deep. A list and a loop do not.'],
      cost: 'You look into each room once, and through each door once.',
      py: { hints: ['Keep a list of rooms you still have to look into. It starts with one room.', 'Rooms can lead back to each other. What stops you from walking in circles for ever? Remember the rooms you have seen in a `set`.', 'A function that calls itself more than about 1,000 times deep stops with a `RecursionError`. A list and a loop do not.'] },
    },
    {
      fn: 'countPonds', title: 'How many ponds?', level: 'Medium', params: 'rows',
      story: [
        'You look down on a field. Each text in `rows` is one row of squares: `~` is water and `.` is grass.',
        'Squares of water that touch at a side belong to the same pond. Touching at a corner does not count. Return the number of ponds.',
      ],
      cases: [
        { args: [['~~.', '...', '.~~']], want: 2 },
        { args: [['~.~', '.~.', '~.~']], want: 5 },
        { args: [['~~~', '~.~', '~~~']], want: 1 },
        { args: [['...', '...']], want: 0 },
        { args: [['~']], want: 1 },
      ],
      big: { label: 'a field of 400 by 400', make: () => ({ args: [range(400, (i) => (i % 2 ? '.' : '~').repeat(400))], want: 200 }) },
      hints: ['There is a graph here, without a list of doors. Which squares are the neighbours of a square?', 'When you find water you have not seen, that is a new pond. Now visit all of it, so that you never count it again.'],
      cost: 'Every square is visited once, however strange the ponds look.',
    },
    {
      fn: 'wayOut', title: 'The way out', level: 'Medium', params: 'maze',
      story: [
        'Each text in `maze` is one row of squares. `#` is a wall and `.` is free. You start in the top left corner, and the way out is in the bottom right corner. Both are always free.',
        'You can step up, down, left or right. Return the fewest steps to get out, or `-1` if there is no way.',
      ],
      cases: [
        { args: [['...', '##.', '...']], want: 4 },
        { args: [['.#', '#.']], want: -1 },
        { args: [['....', '.##.', '....']], want: 5 },
        { args: [['...#', '.#..', '.###', '....']], want: 6 },
        { args: [['.']], want: 0 },
      ],
      big: { label: 'a hall of 250 by 250', make: () => ({ args: [range(250, () => '.'.repeat(250))], want: 498 }) },
      hints: ['First look at everything one step away, then at everything two steps away. Who should be next in line: the oldest square, or the newest?', 'Mark a square when you put it in the line, not when you take it out. Otherwise it gets in many times.'],
      cost: 'Each square gets in line once. The first time you reach the way out, no shorter way can exist.',
    },
    {
      fn: 'newsTime', title: 'Everybody knows', level: 'Medium', params: 'friends, first',
      story: [
        '`friends[2]` lists the people that person 2 will tell. The people in `first` hear some news now. Each minute, everybody who knows it tells all their friends.',
        'Return after how many minutes everybody knows. If somebody never hears it, return `-1`.',
      ],
      cases: [
        { args: [[[1], [2], [3], []], [0]], want: 3 },
        { args: [[[1], [2], [3], []], [0, 2]], want: 1 },
        { args: [[[1], [0], []], [0]], want: -1 },
        { args: [[[1, 2, 3], [], [], []], [0]], want: 1 },
        { args: [[[1], [0]], [0, 1]], want: 0 },
      ],
      big: { label: '100,000 people', make: () => ({ args: [range(100_000, (i) => (i < 99_999 ? [i + 1] : [])), [0, 50_000]], want: 49_999 }) },
      hints: ['One person tells the news, or many do. Does that change anything? Put them all in the line at the start.', 'Go minute by minute: everybody who heard it in the last minute tells their friends now.'],
      cost: 'Everybody tells the news once. With many starting points the work stays the same.',
    },
    {
      fn: 'daysToFinish', title: 'What can we do today?', level: 'Medium', params: 'count, needs',
      story: [
        'There are `count` tasks, with numbers from 0 up. A pair `[3, 1]` in `needs` means: task 3 can only start on a day after task 1 is done. Every task takes one day, and you can do any number on the same day.',
        'Return the fewest days to finish everything. If tasks wait for each other in a circle, return `-1`.',
      ],
      cases: [
        { args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], want: 3 },
        { args: [2, [[0, 1], [1, 0]]], want: -1 },
        { args: [3, []], want: 1 },
        { args: [3, [[2, 1], [1, 0]]], want: 3 },
        { args: [0, []], want: 0 },
      ],
      big: { label: '50,000 tasks, one after the other', make: () => ({ args: [50_000, range(49_999, (i) => [i, i + 1])], want: 50_000 }) },
      hints: ['Which tasks can you do on the first day? Count, for each task, how many others it waits for.', 'When a task is done, every task that waited for it waits for one less. Who is ready now?', 'What is left when nobody is ready any more? Only circles.'],
      cost: 'Each task and each pair is looked at once. Build tools and package managers do the same.',
    },
  ],
  heaps: [
    {
      fn: 'fairSoup', title: 'Fair soup', level: 'Easy', params: 'bowls, ladles',
      story: [
        '`bowls` says how much soup is in each bowl. You give out `ladles` more. Each ladle adds 1, and always goes to the emptiest bowl.',
        'Return how much is in the emptiest bowl at the end. There is always at least one bowl.',
      ],
      cases: [
        { args: [[3, 1, 2], 3], want: 3 },
        { args: [[5, 0], 3], want: 3 },
        { args: [[4], 2], want: 6 },
        { args: [[1, 1, 1], 0], want: 1 },
        { args: [[0, 0, 9], 3], want: 1 },
      ],
      big: { label: '100,000 bowls and 150,000 ladles', make: () => ({ args: [range(100_000, () => 0), 150_000], want: 1 }) },
      hints: ['You need the smallest number again and again, and the numbers keep changing. Looking through all bowls each time is slow.', 'JavaScript has no heap of its own. Take the one from “Watch”, or write a small one.'],
      cost: 'With 100,000 bowls, each ladle takes about 17 steps, not 100,000.',
      py: { hints: ['You need the smallest number again and again, and the numbers keep changing. Looking through all bowls each time is slow.', 'Use `import heapq`. `heapq.heapify(bowls)` makes a heap, and `heap[0]` is the smallest. `heapq.heapreplace(heap, x)` takes it out and puts `x` in.'] },
    },
    {
      fn: 'mergeTime', title: 'One big pile', level: 'Medium', params: 'piles',
      story: [
        '`piles` says how many letters are in each sorted pile. Merging two piles into one takes one minute for each letter in them.',
        'Return the fewest minutes to end up with a single pile.',
      ],
      cases: [
        { args: [[2, 3, 4]], want: 14 },
        { args: [[1, 1, 1, 1]], want: 8 },
        { args: [[10]], want: 0 },
        { args: [[5, 5, 1, 1]], want: 21 },
        { args: [[]], want: 0 },
      ],
      big: { label: '65,536 piles', make: () => ({ args: [range(65_536, () => 1)], want: 1_048_576 }) },
      hints: ['A letter costs a minute each time it is moved. Which piles should be moved most often?', 'Always merge the two smallest. The new pile goes back to the others.'],
      cost: 'Each merge takes two piles out and puts one back. Zip files use the same idea to give common letters short codes.',
    },
    {
      fn: 'closingTime', title: 'Closing time', level: 'Medium', params: 'minutes, desks',
      story: [
        'People stand in one line in front of `desks` desks. `minutes` says how long each person needs, in the order of the line. The next person always goes to the first desk that is free.',
        'Return the minute when the last person is done. All desks are free at minute 0.',
      ],
      cases: [
        { args: [[5, 3, 4], 2], want: 7 },
        { args: [[2, 2, 2, 2], 2], want: 4 },
        { args: [[9, 1, 1, 1], 2], want: 9 },
        { args: [[4, 6], 5], want: 6 },
        { args: [[], 3], want: 0 },
      ],
      big: { label: '200,000 people and 50,000 desks', make: () => ({ args: [range(200_000, () => 3), 50_000], want: 12 }) },
      hints: ['You do not need to know which desk is which. What is the only thing you need to know about each desk?', 'Keep the minutes when the desks are free again. You always want the smallest one.'],
      cost: 'Each person takes a few steps, even with many desks. A job queue with many workers behaves the same way.',
    },
    {
      fn: 'quickestRoute', title: 'The quickest route', level: 'Medium', params: 'roads, start, goal',
      story: [
        'Towns have numbers. `roads[2]` lists the roads that leave town 2, each as `[town, minutes]`. Roads go one way.',
        'Return the fewest minutes from `start` to `goal`, or `-1` if you cannot get there.',
      ],
      cases: [
        { args: [[[[1, 10], [2, 3]], [], [[1, 4]]], 0, 1], want: 7 },
        { args: [[[[1, 5]], [[0, 5]], []], 0, 2], want: -1 },
        { args: [[[]], 0, 0], want: 0 },
        { args: [[[[1, 1], [2, 9]], [[2, 1], [3, 9]], [[3, 1]], []], 0, 3], want: 3 },
        { args: [[[[1, 2], [2, 2]], [[3, 5]], [[3, 1]], []], 0, 3], want: 3 },
      ],
      big: { label: '30,000 towns', make: () => ({ args: [range(30_000, (i) => [[i + 1, 1], [i + 2, 3]].filter(([t]) => t < 30_000)), 0, 29_999], want: 29_999 }) },
      hints: ['The way with the fewest roads may not be the quickest. So a plain line is not enough.', 'Always go on from the town you can reach soonest. Keep pairs of minutes and town in a heap.', 'A town can be in the heap more than once. The first time it comes out is the quickest, so skip it after that.'],
      cost: 'This is called Dijkstra’s algorithm. Maps and networks use it, and it needs times that are never below zero.',
    },
    {
      fn: 'runningMiddle', title: 'The middle so far', level: 'Hard', params: 'numbers',
      story: [
        'Response times come in one by one. After each one, you want to know the **middle** one so far: sort them, and take the one in the middle. If there are two in the middle, take the smaller.',
        'Return a list with the middle after each number.',
      ],
      cases: [
        { args: [[5, 1, 9, 2]], want: [5, 1, 5, 2] },
        { args: [[1, 2, 3, 4, 5]], want: [1, 1, 2, 2, 3] },
        { args: [[7]], want: [7] },
        { args: [[4, 4, 1]], want: [4, 4, 4] },
        { args: [[]], want: [] },
      ],
      big: { label: '100,000 numbers', make: () => ({ args: [range(100_000, (i) => 100_000 - i)], want: range(100_000, (i) => 100_000 - Math.ceil(i / 2)) }) },
      hints: ['Split the numbers into a small half and a big half. Which one number do you need from each half?', 'Use two heaps. One gives you the biggest of the small half, the other the smallest of the big half. Keep them the same size, or the small half one ahead.'],
      cost: 'Each number moves between the heaps a few times. Sorting again after each one would be far slower.',
      py: { hints: ['Split the numbers into a small half and a big half. Which one number do you need from each half?', 'Use two heaps, the same size, or the small half one ahead. `heapq` gives you the smallest first. For the small half, store `-n`, so that the biggest comes first.'] },
    },
  ],
  'dynamic-programming': [
    {
      fn: 'waysUp', title: 'How many ways up?', level: 'Easy', params: 'steps, broken',
      story: [
        'A staircase has `steps` steps. You go up 1 or 2 at a time. The steps in `broken` cannot be used. The first step is number 1.',
        'Return in how many different ways you can get to the top step.',
      ],
      cases: [
        { args: [3, []], want: 3 },
        { args: [4, [2]], want: 1 },
        { args: [5, []], want: 8 },
        { args: [5, [2, 3]], want: 0 },
        { args: [1, []], want: 1 },
      ],
      big: { label: '70 steps', make: () => ({ args: [70, []], want: 308_061_521_170_129 }) },
      hints: ['Think about the last move. From which two steps can you arrive at step 5?', 'So the ways to step 5 are the ways to step 4 plus the ways to step 3. Start at the bottom and write them down.', 'How many ways lead to a broken step? None.'],
      cost: 'One small sum for each step. Without writing anything down, 70 steps would take many years.',
    },
    {
      fn: 'bestShows', title: 'A day to rest', level: 'Easy', params: 'fans',
      story: [
        'A band could play every day. `fans` says how many people would come each day. But after a show, the band has to rest for a day.',
        'Return the most fans the band can play for in total.',
      ],
      cases: [
        { args: [[4, 9, 6, 1]], want: 10 },
        { args: [[10, 1, 1, 10]], want: 20 },
        { args: [[5, 8]], want: 8 },
        { args: [[7]], want: 7 },
        { args: [[]], want: 0 },
      ],
      big: { label: '100,000 days', make: () => ({ args: [range(100_000, () => 1)], want: 50_000 }) },
      hints: ['For each day there are two choices: play or rest. What does each choice mean for the day before?', 'Keep two numbers while you walk through the days: the best so far if you play today, and the best so far if you rest.'],
      cost: 'One walk, and only two numbers to remember.',
    },
    {
      fn: 'canRead', title: 'No spaces', level: 'Medium', params: 'text, words',
      story: [
        'Somebody wrote a text without spaces. You know all the words in `words`, and a word may be used more than once.',
        'Return whether the whole `text` can be split into words you know.',
      ],
      cases: [
        { args: ['theowlsleeps', ['owl', 'the', 'sleeps']], want: true },
        { args: ['theowls', ['the', 'owl']], want: false },
        { args: ['redredred', ['red']], want: true },
        { args: ['carpets', ['car', 'carpet', 'pets']], want: true },
        { args: ['', ['a']], want: true },
      ],
      big: { label: 'a text of 300 letters', make: () => ({ args: ['a'.repeat(300) + 'b', ['a', 'aa', 'aaa', 'aaaa']], want: false }) },
      hints: ['Taking the first word that fits can go wrong. Try “carpets” with “carpet” first.', 'Ask a smaller question: can the first 5 letters be read? If you know that for all shorter beginnings, what do you check for 6?'],
      cost: 'You answer the question once for each place in the text, instead of trying all splits.',
    },
    {
      fn: 'keptLines', title: 'What did not change?', level: 'Medium', params: 'old, now',
      story: [
        'You have an old version of a file and a new one, as lists of lines. Lines were added and removed, but never moved.',
        'Return the most lines that can have stayed: they are in both lists, in the same order. They need not be next to each other.',
      ],
      cases: [
        { args: [['a', 'b', 'c'], ['a', 'x', 'c']], want: 2 },
        { args: [['a', 'b'], ['b', 'a']], want: 1 },
        { args: [['a', 'b', 'c', 'd'], ['c', 'd', 'a', 'b', 'd']], want: 3 },
        { args: [['a'], ['b']], want: 0 },
        { args: [[], ['a']], want: 0 },
      ],
      big: { label: 'two files of 700 lines', make: () => ({ args: [range(700, () => 'x'), range(700, (i) => (i % 2 ? 'y' : 'x'))], want: 350 }) },
      hints: ['Compare the last lines. If they are the same, keep them. What is left to solve then?', 'If they differ, one of the two has to go. Try both, and take the better.', 'Make a table: one row for each old line, one column for each new line.'],
      cost: 'One small step for each pair of lines. `git diff` answers the same question, with a faster method.',
    },
    {
      fn: 'packTrunk', title: 'Pack the trunk', level: 'Medium', params: 'weights, joys, limit',
      story: [
        'Your trunk can carry `limit` kilos. Thing number `i` weighs `weights[i]` and gives you `joys[i]` joy. You have one of each. All numbers are whole, and every weight is at least 1.',
        'Return the most joy that fits.',
      ],
      cases: [
        { args: [[1, 3, 4], [15, 20, 30], 4], want: 35 },
        { args: [[5, 4, 4], [9, 6, 6], 8], want: 12 },
        { args: [[10], [100], 5], want: 0 },
        { args: [[2], [3], 9], want: 3 },
        { args: [[], [], 5], want: 0 },
      ],
      big: { label: '100 things', make: () => ({ args: [range(100, () => 50), range(100, () => 7), 2500], want: 350 }) },
      hints: ['Taking the thing with the most joy for each kilo first sounds right. The second example shows why it is not.', 'For each thing: leave it, or take it and have less room for the others. Which smaller question is that?', 'Keep a list with the best joy for each limit from 0 up. Go from heavy to light, or one thing gets packed twice.'],
      cost: 'Things times kilos. Trying every mix of 100 things would never end.',
    },
  ],
  backtracking: [
    {
      fn: 'allOrders', title: 'Every order', level: 'Easy', params: 'names',
      story: [
        'Some friends stand in a row for a photo. Return every possible order, as a list of lists. All names are different.',
        'For each place, try the names from left to right as they come in `names`. That gives the orders in the same order as below.',
      ],
      cases: [
        { args: [['Mira', 'Tobin']], want: [['Mira', 'Tobin'], ['Tobin', 'Mira']] },
        { args: [['A', 'B', 'C']], want: [['A', 'B', 'C'], ['A', 'C', 'B'], ['B', 'A', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B'], ['C', 'B', 'A']] },
        { args: [['Juno']], want: [['Juno']] },
        { args: [[]], want: [[]] },
      ],
      hints: ['Fill the places one by one. Who can stand in the next place? Everybody who is not in the row yet.', 'After trying a name, take it out again, so that the next name can have the place.', 'If all your answers look the same, you saved the same list many times. Save a copy.'],
      cost: 'There are 6 orders for 3 friends, and 3,628,800 for 10. No trick makes the list shorter.',
    },
    {
      fn: 'allTeams', title: 'Every team', level: 'Medium', params: 'names, size',
      story: [
        'Return every team of `size` people you can make from `names`. The order inside a team does not matter, so each team comes only once.',
        'Keep the names in a team in the order of `names`, and try them from left to right.',
      ],
      cases: [
        { args: [['A', 'B', 'C'], 2], want: [['A', 'B'], ['A', 'C'], ['B', 'C']] },
        { args: [['A', 'B', 'C', 'D'], 3], want: [['A', 'B', 'C'], ['A', 'B', 'D'], ['A', 'C', 'D'], ['B', 'C', 'D']] },
        { args: [['A', 'B'], 1], want: [['A'], ['B']] },
        { args: [['A', 'B'], 3], want: [] },
        { args: [['A', 'B'], 0], want: [[]] },
      ],
      hints: ['How do you avoid getting both A, B and B, A? After B, only look at names that come later.', 'Give your function a number: the first name it may still pick.'],
      cost: 'You only build teams, never the same one twice.',
    },
    {
      fn: 'findWord', title: 'The hidden word', level: 'Medium', params: 'rows, word',
      story: [
        'Each text in `rows` is one row of letters. Start on any letter, and step up, down, left or right to the next.',
        'Return whether you can spell `word`. You may not use the same square twice. The word has at least one letter.',
      ],
      cases: [
        { args: [['cat', 'oxe', 'wsn'], 'cow'], want: true },
        { args: [['cat', 'oxe', 'wsn'], 'cot'], want: false },
        { args: [['ab', 'cd'], 'aba'], want: false },
        { args: [['aab', 'aba'], 'abab'], want: true },
        { args: [['x'], 'x'], want: true },
      ],
      hints: ['Try every square as the first letter. From there, which squares can be the second?', 'Mark a square while you stand on it. When you step back, take the mark away again.'],
      cost: 'Most ways end after a letter or two. That is why this is fast, although there are so many ways.',
    },
    {
      fn: 'splitWork', title: 'Fair hours', level: 'Medium', params: 'jobs, people, limit',
      story: [
        '`jobs` says how many hours each job takes. A job cannot be split. There are `people` people, and nobody works more than `limit` hours.',
        'Return whether all jobs can be done.',
      ],
      cases: [
        { args: [[5, 4, 3, 2], 2, 7], want: true },
        { args: [[5, 5, 5], 2, 9], want: false },
        { args: [[6, 4, 4, 3, 3], 2, 10], want: true },
        { args: [[8], 3, 7], want: false },
        { args: [[], 1, 0], want: true },
      ],
      big: { label: '14 equal jobs', make: () => ({ args: [range(14, () => 3), 4, 10], want: false }) },
      hints: ['Give the first job to somebody, then go on with the next one. If it ends badly, give it to somebody else.', 'Two people who have the same hours so far are the same to you. Try only one of them.', 'Start with the longest jobs. They fail sooner, and that saves a lot of tries.'],
      cost: 'It can still take long with many different jobs. Nobody knows a method that is always fast.',
    },
    {
      fn: 'countSeatings', title: 'The rivals', level: 'Hard', params: 'n',
      story: [
        'A hall has `n` rows and `n` columns of chairs. You have `n` rivals. No two of them may sit in the same row, in the same column or on the same diagonal, however far apart.',
        'Return in how many ways they can sit. All rivals look the same to us.',
      ],
      cases: [
        { args: [4], want: 2 },
        { args: [1], want: 1 },
        { args: [3], want: 0 },
        { args: [5], want: 10 },
        { args: [6], want: 4 },
      ],
      big: { label: '8 rivals', make: () => ({ args: [8], want: 92 }) },
      hints: ['There is exactly one rival in each row. So go row by row, and only choose the column.', 'All squares on one diagonal have the same `row - column`. On the other kind, `row + column` is the same.', 'Remember the used columns and diagonals. Take them out again when you step back.'],
      cost: 'There are over four billion ways to put 8 rivals on 64 chairs. By stopping early, you try about 2,000.',
    },
  ],
}
