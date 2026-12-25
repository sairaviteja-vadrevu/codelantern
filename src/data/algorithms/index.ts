import pairCode from '../../../examples/algorithms/pair.js?raw'
import pairPy from '../../../examples/algorithms/pair.py?raw'
import repeatsCode from '../../../examples/algorithms/repeats.js?raw'
import repeatsPy from '../../../examples/algorithms/repeats.py?raw'
import busiestCode from '../../../examples/algorithms/busiest.js?raw'
import busiestPy from '../../../examples/algorithms/busiest.py?raw'
import longestCode from '../../../examples/algorithms/longest.js?raw'
import longestPy from '../../../examples/algorithms/longest.py?raw'
import searchCode from '../../../examples/algorithms/search.js?raw'
import searchPy from '../../../examples/algorithms/search.py?raw'
import brokenCode from '../../../examples/algorithms/first-broken.js?raw'
import brokenPy from '../../../examples/algorithms/first_broken.py?raw'
import doorsCode from '../../../examples/algorithms/fewest-doors.js?raw'
import doorsPy from '../../../examples/algorithms/fewest_doors.py?raw'
import pondCode from '../../../examples/algorithms/pond.js?raw'
import pondPy from '../../../examples/algorithms/pond.py?raw'
import heapCode from '../../../examples/algorithms/heap.js?raw'
import heapPy from '../../../examples/algorithms/heap.py?raw'
import fewCode from '../../../examples/algorithms/best-few.js?raw'
import fewPy from '../../../examples/algorithms/best_few.py?raw'
import coinsCode from '../../../examples/algorithms/coins.js?raw'
import coinsPy from '../../../examples/algorithms/coins.py?raw'
import cheapCode from '../../../examples/algorithms/cheapest.js?raw'
import cheapPy from '../../../examples/algorithms/cheapest.py?raw'
import pickCode from '../../../examples/algorithms/pick.js?raw'
import pickPy from '../../../examples/algorithms/pick.py?raw'
import rivalsCode from '../../../examples/algorithms/rivals.js?raw'
import rivalsPy from '../../../examples/algorithms/rivals.py?raw'
import type { Interview } from '../build/types'
import { problems, type Problem } from './problems'
import { bestFew, broken, busiest, cheapest, coins, heap, longest, pair, pick, pond, pyAt, repeats, rivals, search, shortest, type Frame } from './traces'

export { pyName } from './problems'
export type { Case, Problem } from './problems'
export type { Ask, Frame } from './traces'

const files = import.meta.glob<string>('../../../examples/algorithms/problems/*.{js,py}', { query: '?raw', import: 'default', eager: true })
const fixed = import.meta.glob<string>('../../../examples/fixes/*.py', { query: '?raw', import: 'default', eager: true })
export const solution = (name: string) => files[`../../../examples/algorithms/problems/${name}`] ?? fixed[`../../../examples/fixes/${name}`]

export type Demo = { id: string; tab: string; task: string; file: { name: string; code: string }; py: { name: string; code: string; at: Record<string, string> }; runs: { label: string; frames: () => Frame[] }[] }
export type Algo = {
  slug: string
  name: string
  title: string
  line: string
  color: string
  idea: string[]
  like: string
  signs: string[]
  real: string[]
  demos: Demo[]
  problems: Problem[]
  interview: Interview[]
}

const prices = [3, 8, 12, 17, 21, 26, 34, 40, 45, 52]
const visits = [4, 7, 2, 6, 9, 8, 3, 5, 1, 6]
const costs = [4, 2, 5, 1, 3, 9, 2, 2, 3, 1]
/** A castle: the doors of each room, and where the rooms are on the map */
const castle = [[1, 2], [0, 3], [0, 3, 4], [1, 2, 5], [2, 6], [3, 7], [4], [5]]
const shut = castle.map((to, i) => (i === 5 ? [3] : i === 7 ? [] : to))
const spots: [number, number][] = [[7, 50], [28, 15], [28, 82], [50, 35], [52, 86], [72, 22], [78, 80], [93, 45]]
const field = ['.~~..~', '~~.~..', '.~..~~', '~..~~.']
const floor = [[1, 5, 1, 2], [1, 2, 8, 1], [6, 1, 1, 3]]
const sizes = [3, 8, 11, 17, 20, 26, 31, 35, 42, 57]

export const algos: Algo[] = [
  {
    slug: 'two-pointers', name: 'Two pointers', title: 'Let two fingers do the walking', color: 'sky',
    line: 'Walk through a list with two positions at once, and skip most of the work.',
    idea: [
      'The obvious way to find a matching pair is to try every pair. With 1,000 items, that is almost 500,000 tries.',
      'If the list is **sorted**, you can do better. Put one finger at each end. Every time you compare, you learn that one of the two can never be part of the answer. So you drop it and move on.',
      'Each step removes an item, so 1,000 items take fewer than 1,000 steps.',
    ],
    like: 'two people closing a zip from both ends. They never go back over the same teeth.',
    signs: ['The list is sorted, or you may sort it first', 'You need a pair, or have to match two lists', 'You must tidy a list without making a second one'],
    real: ['Databases join two sorted lists this way. It is called a merge join.', 'Merge sort uses it to combine two sorted halves.'],
    demos: [
      {
        id: 'ends', tab: 'From both ends', task: 'You have a gift card. Which two prices use it up exactly?', file: { name: 'pair.js', code: pairCode }, py: { name: 'pair.py', code: pairPy, at: pyAt.pair },
        runs: [{ label: 'Card of 43', frames: () => pair(prices, 43).frames }, { label: 'Card of 74', frames: () => pair(prices, 74).frames }, { label: 'Card of 50', frames: () => pair(prices, 50).frames }],
      },
      {
        id: 'same', tab: 'Side by side', task: 'The same customer number was saved more than once. Keep one of each, without a second list.', file: { name: 'repeats.js', code: repeatsCode }, py: { name: 'repeats.py', code: repeatsPy, at: pyAt.repeats },
        runs: [{ label: 'Some repeats', frames: () => repeats([2, 2, 5, 7, 7, 7, 9, 12]).frames }, { label: 'All the same', frames: () => repeats([4, 4, 4, 4, 4]).frames }],
      },
    ],
    problems: problems['two-pointers'],
    interview: [
      {
        kind: 'Warm-up', q: 'Find two numbers that add up to a target. When would you use two pointers, and when a hash map?',
        answer: [
          'If the list is already sorted, I use two pointers. It takes one walk through the list and no extra memory.',
          'If it is not sorted, I use a **hash map**: for each number, I check whether I have already seen the number that would complete it. That is one walk too, but it uses memory for what I have seen.',
          'Sorting first also works. It is slower than the map, and I lose the original positions unless I keep them.',
        ],
        checking: 'That you ask whether the list is sorted, and weigh time against memory.',
        trap: 'Using two pointers on an unsorted list. It still runs, and it quietly misses answers.',
        next: 'What if you need all the pairs? After a match, move both fingers, and step over repeats so you do not report a pair twice.',
      },
      {
        kind: 'Explain', q: 'Why is it safe to move a finger? Could you skip the right answer?',
        answer: [
          'Say the sum is too small. The left number was just paired with the biggest number still available. If even that is not enough, no other partner can be, so I can drop the left number for good.',
          'When the sum is too big, the same argument works the other way round for the right number. So each step drops one number that I have shown to be useless.',
        ],
        checking: 'That you can say why it works, and have not only learned the code.',
        trap: 'Answering “because the list is sorted” and stopping there. Say what the sorting lets you conclude.',
        next: 'How does this go with three numbers? Fix one number, and run two pointers on the rest. That takes n times n steps.',
      },
      {
        kind: 'Explain', q: 'How fast is it, and how much memory does it use?',
        answer: [
          'The fingers only move towards each other, so there are fewer steps than items: **O(n)** time. I store two positions whatever the size of the list: **O(1)** memory.',
          'If I have to sort first, the sorting costs more than the walk, so the whole thing is O(n log n).',
        ],
        checking: 'That you count the sorting.',
        trap: 'Saying O(n²) because there are two pointers. What counts is how often they move in total.',
        next: 'Is deleting inside a loop as good for removing repeats, with `list.pop(i)` in Python or `splice` in JavaScript? No. Each one moves everything behind it, so it can take n times n steps.',
      },
    ],
  },
  {
    slug: 'sliding-window', name: 'Sliding window', title: 'Slide along, do not start over', color: 'lime',
    line: 'Look at a stretch of a list, then move it along and fix only the edges.',
    idea: [
      'You want the busiest three hours of the day. You could add up three numbers for every possible start. For a month of data and a whole week at a time, that is a lot of adding.',
      'But two neighbouring stretches are nearly the same. One number comes in at the front and one drops out at the back. So keep the sum, and only fix the edges.',
      'Sometimes the size is fixed. Sometimes the window **grows** until something breaks, then **shrinks** until it is fine again. Try both.',
    ],
    like: 'looking out of a train window. New trees come in on one side while others leave on the other. You never see the whole view from scratch.',
    signs: ['The question says “in a row”, “stretch” or “last ten minutes”', 'You want the longest, shortest, biggest or smallest of these', 'Adding or dropping one item is easy to account for'],
    real: ['Rate limiters count the requests in the last minute this way.', 'TCP uses a sliding window to decide how much to send before it waits for a receipt.'],
    demos: [
      {
        id: 'fixed', tab: 'Fixed size', task: 'These are visits per hour. Which three hours in a row were the busiest?', file: { name: 'busiest.js', code: busiestCode }, py: { name: 'busiest.py', code: busiestPy, at: pyAt.busiest },
        runs: [{ label: 'Three hours', frames: () => busiest(visits, 3).frames }, { label: 'Five hours', frames: () => busiest(visits, 5).frames }],
      },
      {
        id: 'stretchy', tab: 'Grow and shrink', task: 'Each number is what a day costs. How many days in a row can you afford?', file: { name: 'longest.js', code: longestCode }, py: { name: 'longest.py', code: longestPy, at: pyAt.longest },
        runs: [{ label: 'Budget of 10', frames: () => longest(costs, 10).frames }, { label: 'Budget of 6', frames: () => longest(costs, 6).frames }],
      },
    ],
    problems: problems['sliding-window'],
    interview: [
      {
        kind: 'Warm-up', q: 'How do you recognise a sliding window problem?',
        answer: [
          'I look for a stretch of neighbours, such as “in a row” or “in the last hour”, and a question about the longest, shortest or biggest one.',
          'Then I check that I can update my answer cheaply when one item comes in and one drops out. A sum is easy. A count per item is easy with a map.',
        ],
        checking: 'That you know what makes it work, not only the name.',
        trap: 'Using it when the items need not be next to each other. Then it is a different problem.',
        next: 'How is it different from two pointers? It is a kind of two pointers. Both fingers move the same way, and what matters is everything between them.',
      },
      {
        kind: 'Explain', q: 'There is a loop inside a loop. Why is it not O(n²)?',
        answer: [
          'Because the inner loop does not start over each time. The left edge only moves forward, and it can move n times in total, over the whole run.',
          'So every item comes in once and drops out at most once. That is at most 2n steps, which is **O(n)**.',
        ],
        checking: 'That you count the total work, and do not just count loops.',
        trap: 'Multiplying because the loops are nested.',
        next: 'What does this way of counting have a name for? It is an **amortised** cost: a single step can be long, but all of them together are short.',
      },
      {
        kind: 'Explain', q: 'Find the longest stretch whose sum fits a budget. What breaks if some numbers are negative?',
        answer: [
          'The method relies on one thing: adding an item never makes the sum smaller, and dropping one never makes it bigger. So once a stretch is over budget, making it longer cannot help.',
          'With negative numbers, a later item could bring the sum down again. I might drop the first item too early and miss the best answer.',
          'Then I need another tool, such as running totals from the start of the list, compared with each other.',
        ],
        checking: 'That you know which promise the method depends on.',
        trap: 'Testing only with positive numbers and never asking what the input can be.',
        next: 'Does the fixed-size window have the same trouble? No. It never decides when to shrink, so negative numbers are fine.',
      },
    ],
  },
  {
    slug: 'binary-search', name: 'Binary search', title: 'Throw away half', color: 'orange',
    line: 'One look in the middle, and half of the possibilities are gone.',
    idea: [
      'You want a name in a phone book with a million entries. You do not start at page one. You open it in the middle, see whether you went too far, and forget about the other half.',
      'Every look halves what is left. A million becomes 500,000, then 250,000, and after about 20 looks there is one left.',
      'It is not only for sorted lists. It works whenever there is a **border**: everything on one side says no, and everything on the other says yes.',
    ],
    like: 'guessing a number between 1 and 100 when the other person says “higher” or “lower”. Seven guesses are always enough.',
    signs: ['The list is sorted', 'You look for the first or last item where something becomes true', 'You need the smallest number that is good enough, and can test one'],
    real: ['Git finds the commit that broke something this way: `git bisect`.', 'A database index uses the same idea, with wider steps, to find a row.', 'Python has it built in, in the `bisect` module.'],
    demos: [
      {
        id: 'find', tab: 'Find a number', task: 'The list is sorted. Is the number there, and where?', file: { name: 'search.js', code: searchCode }, py: { name: 'search.py', code: searchPy, at: pyAt.search },
        runs: [{ label: 'Find 31', frames: () => search(sizes, 31).frames }, { label: 'Find 57', frames: () => search(sizes, 57).frames }, { label: 'Find 30', frames: () => search(sizes, 30).frames }],
      },
      {
        id: 'border', tab: 'Find the border', task: 'The newest release is broken. Which one broke it? Testing one takes ten minutes.', file: { name: 'first-broken.js', code: brokenCode }, py: { name: 'first_broken.py', code: brokenPy, at: pyAt.first_broken },
        runs: [{ label: 'Ten releases', frames: () => broken(10, 6).frames }, { label: 'Another day', frames: () => broken(10, 2).frames }],
      },
    ],
    problems: problems['binary-search'],
    interview: [
      {
        kind: 'Warm-up', q: 'How fast is binary search, and when is it not worth it?',
        answer: [
          'It takes **O(log n)** steps. Doubling the list adds only one look.',
          'The list has to be sorted. If I search once in an unsorted list, sorting first costs more than just walking through it. If I search many times, sorting once pays off.',
          'If I only ask “is it in there?”, a set is simpler still.',
        ],
        checking: 'That you include the cost of getting the list sorted.',
        trap: 'Offering it for a linked list. You cannot jump to the middle of one.',
        next: 'What can a sorted list do that a set cannot? Find the nearest value, or everything between two values.',
      },
      {
        kind: 'Explain', q: 'Many people get binary search slightly wrong. Which mistakes do you watch for?',
        answer: [
          'First, a loop that never ends. If I write `low = middle`, and only two items are left, the middle can be `low` again and nothing changes. Every step has to make the range smaller.',
          'Second, being off by one: `<` or `<=`, and `middle` or `middle - 1`. I decide first what the range means, whether `high` is still a candidate or just past the end, and keep to that.',
          'Then I test the small cases: an empty list, one item, two items, first, last and missing.',
        ],
        checking: 'That you work from a rule, and do not change signs until it passes.',
        trap: 'Testing only with a number in the middle of a long list.',
        next: 'What is the famous bug with `(low + high) / 2`? In languages with fixed-size whole numbers, the sum can overflow on huge lists. Use `low + (high - low) / 2`. Python’s whole numbers never overflow, and in JavaScript it is not a problem at list sizes.',
      },
      {
        kind: 'Explain', q: 'How can you use binary search when there is no list?',
        answer: [
          'Search through possible answers. Say I want the slowest printer that finishes in time. If a speed is fast enough, every higher speed is too, so there is a border between “too slow” and “fast enough”.',
          'I write a function that tests one speed, then halve the range of speeds until I reach the border.',
        ],
        checking: 'That you see it as finding a border, not as finding a number in a list.',
        trap: 'Skipping the check that there is only one border. If “good” and “bad” alternate, halving proves nothing.',
        next: 'What does it cost? The number of halvings times the cost of one test.',
      },
    ],
  },
  {
    slug: 'graphs', name: 'Graphs', title: 'Follow every door once', color: 'yellow',
    line: 'Things with lines between them: rooms and doors, friends, web pages, tasks that wait.',
    idea: [
      'A graph is a set of things, and lines between them. A map is one. So are friends, links between pages, and packages that need other packages.',
      'To explore it, keep a list of places to look into, and a set of places you have **seen**. Take a place, add its new neighbours, and go on until the list is empty.',
      'Who is next decides everything. Take the **oldest** and you go out ring by ring. That finds the shortest way. People call it breadth-first search, or BFS. Take the **newest** and you go deep first: depth-first search, or DFS.',
    ],
    like: 'exploring a castle with a piece of chalk. You mark each door you have been through, so you never walk in circles.',
    signs: ['The question has things that are connected, or a map or a grid', 'You need the fewest steps from here to there', 'You must know what belongs together, or what has to come first'],
    real: ['`npm install` and `pip install` work out in which order packages must come.', '“People you may know” looks two steps away from you.', 'Search engines follow links from page to page.'],
    demos: [
      {
        id: 'ring', tab: 'The shortest way', task: 'You are in room 0. What is the way with the fewest doors?', file: { name: 'fewest-doors.js', code: doorsCode }, py: { name: 'fewest_doors.py', code: doorsPy, at: pyAt.fewest_doors },
        runs: [{ label: 'To room 7', frames: () => shortest(castle, 0, 7, spots).frames }, { label: 'To room 4', frames: () => shortest(castle, 0, 4, spots).frames }, { label: 'Door 7 is locked', frames: () => shortest(shut, 0, 7, spots).frames }],
      },
      {
        id: 'fill', tab: 'One whole piece', task: 'How big is the pond in the top left?', file: { name: 'pond.js', code: pondCode }, py: { name: 'pond.py', code: pondPy, at: pyAt.pond },
        runs: [{ label: 'Top left pond', frames: () => pond(field, 0, 1).frames }, { label: 'Right pond', frames: () => pond(field, 2, 4).frames }],
      },
    ],
    problems: problems.graphs,
    interview: [
      {
        kind: 'Warm-up', q: 'What is the difference between breadth-first and depth-first search? When do you use which?',
        answer: [
          'Both visit everything you can reach. **BFS** uses a queue and goes ring by ring. **DFS** uses a stack, or a function that calls itself, and follows one way to its end.',
          'I use BFS when I need the fewest steps. The first time it reaches a place, that is the shortest way.',
          'I use DFS when I only need to visit everything, find circles, or work out an order. Its code is often shorter.',
        ],
        checking: 'That you choose by the question, and not by habit.',
        trap: 'Using BFS when the lines have different lengths. Fewest steps is not the same as shortest time.',
        next: 'What if each road takes a different time? Then I use Dijkstra’s algorithm: the same walk, with a heap instead of a queue.',
      },
      {
        kind: 'Explain', q: 'How do you store a graph, and how fast is it to walk through one?',
        answer: [
          'Usually as a list of neighbours for each thing: a `dict` of lists in Python, or a `Map` of arrays in JavaScript.',
          'BFS and DFS look at each thing once and each line once, so they take **O(V + E)**: the number of things plus the number of lines.',
          'A table with a yes or no for each pair is faster for “are these two connected?”, but it takes n times n space. That only pays off when nearly everything is connected.',
        ],
        checking: 'That you count the lines too, and not only the things.',
        trap: 'Checking “have I seen it?” in a list. That is slow. Use a set.',
        next: 'How do you store one in a database? As a table with two columns, from and to. PostgreSQL can follow the lines with `WITH RECURSIVE`.',
      },
      {
        kind: 'Explain', q: 'Tasks depend on other tasks. How do you find an order, and how do you notice a circle?',
        answer: [
          'I count for each task how many others it still waits for. All tasks with zero can start, so they go into a queue.',
          'When I take a task out, every task that waited for it waits for one less. If that makes zero, it goes into the queue as well.',
          'If the queue is empty and some tasks are left, they wait for each other in a circle. This is called a **topological sort**.',
        ],
        checking: 'That you deal with circles without being asked.',
        trap: 'Thinking that there is only one right order. Often there are many.',
        next: 'Where do you meet this? In build tools, database migrations, spreadsheets and CI pipelines.',
      },
    ],
  },
  {
    slug: 'heaps', name: 'Heaps', title: 'The most urgent is always on top', color: 'pink',
    line: 'A pile that always hands you the smallest, or the biggest, without sorting everything.',
    idea: [
      'New jobs keep coming in, and you always want the most urgent one. Sorting everything again after each new job is a waste.',
      'A heap is half sorted. It looks like a pyramid with one rule: **nobody is bigger than the two below them**. So the smallest is always on top.',
      'When one comes in or goes out, only one path from top to bottom has to be put right. With a million items, that is about 20 steps.',
    ],
    like: 'the waiting room of a hospital. Nobody stands in a perfect line, but everybody knows who is next.',
    signs: ['You need the smallest or biggest again and again, while things change', 'The question asks for the best 10, or the nearest 5', 'You have to merge many sorted lists'],
    real: ['Python has one built in: the `heapq` module.', 'Timers such as `setTimeout` are often kept in a heap: the next one to ring is on top.', 'Maps use one to find the quickest route.'],
    demos: [
      {
        id: 'pile', tab: 'In and out', task: 'Numbers come in one by one. Then we take the smallest out.', file: { name: 'heap.js', code: heapCode }, py: { name: 'heap.py', code: heapPy, at: pyAt.heap },
        runs: [{ label: 'Six in, two out', frames: () => heap([5, 3, 8, 1, 9, 2], 2).frames }, { label: 'In from big to small', frames: () => heap([7, 6, 4, 3, 1], 1).frames }],
      },
      {
        id: 'few', tab: 'The best few', task: 'Scores stream in. Keep only the best three.', file: { name: 'best-few.js', code: fewCode }, py: { name: 'best_few.py', code: fewPy, at: pyAt.best_few },
        runs: [{ label: 'Mixed scores', frames: () => bestFew([40, 75, 20, 60, 90, 35, 80, 10], 3).frames }, { label: 'Better and better', frames: () => bestFew([10, 20, 30, 40, 50, 60], 3).frames }],
      },
    ],
    problems: problems.heaps,
    interview: [
      {
        kind: 'Warm-up', q: 'What is a heap good at, and what is it bad at?',
        answer: [
          'It gives me the smallest item at once, **O(1)**. Putting one in, or taking the top out, takes **O(log n)**.',
          'It is bad at everything else. To find any other item, I have to look through all of them, and it is not in sorted order.',
          'So I use it when I need the next most urgent thing again and again, and new things keep coming.',
        ],
        checking: 'That you know it is only half sorted.',
        trap: 'Saying that a heap is a sorted list. Only the top is certain.',
        next: 'How is it stored? In a plain list. Below place `i` are the places `2i + 1` and `2i + 2`, so it needs no pointers.',
      },
      {
        kind: 'Explain', q: 'Find the 10 biggest of a billion numbers that do not fit in memory.',
        answer: [
          'I read them one by one, and keep a heap of only 10, with the **smallest** on top.',
          'A new number only has to beat the one on top. If it does, the top goes out and the new one goes in.',
          'That takes one walk through the data, and memory for 10 numbers. Written down, it is O(n log k), with k = 10.',
        ],
        checking: 'That you use a heap with the smallest on top to find the biggest. It feels the wrong way round.',
        trap: 'Putting all of them into one big heap. Then you need memory for a billion.',
        next: 'What if the numbers are on 50 machines? Each finds its own best 10. Then I take the best 10 of those 500.',
      },
      {
        kind: 'Explain', q: 'Would you use a heap in memory as the job queue of a real app?',
        answer: [
          'Inside one program, yes. For the jobs of a real app, not on its own: when the program stops, everything in memory is gone.',
          'I would keep the jobs in a database or a queue service, and let it give me the most urgent one. In PostgreSQL that is `ORDER BY priority, created_at LIMIT 1` with an index and `FOR UPDATE SKIP LOCKED`.',
          'I would also watch out that jobs with a low priority get their turn at some point.',
        ],
        checking: 'That you see the difference between a data structure and a system.',
        trap: 'Forgetting the unimportant jobs, which may wait for ever.',
        next: 'How do you make sure nobody waits for ever? Raise the priority with the time a job has waited.',
      },
    ],
  },
  {
    slug: 'dynamic-programming', name: 'Dynamic programming', title: 'Answer it once, write it down', color: 'sky',
    line: 'Solve small versions first, keep the answers, and build the big answer from them.',
    idea: [
      'Some questions contain smaller versions of themselves. The fewest coins for 6 depends on the fewest coins for 5, 3 and 2.',
      'If you ask the small questions again each time, the work explodes. If you **write each answer down**, every question is answered once.',
      'So there are three steps. Say what one box in your table means. Find out which smaller boxes it needs. Then fill in the boxes, starting with the ones you know.',
    ],
    like: 'writing the answers in the margin of your exercise book. When the same sum comes back, you just look.',
    signs: ['The question asks for the best, the fewest, or how many ways', 'A choice now changes what is left to solve', 'You see the same small question more than once'],
    real: ['`git diff` finds what stayed the same in two versions. This is the classic way to do it.', '“Did you mean…?” counts the fewest typing mistakes between two words.', 'Typesetting programs such as TeX use it to break lines nicely.'],
    demos: [
      {
        id: 'coins', tab: 'Fill a row', task: 'You have coins of 1, 3 and 4. What are the fewest coins that make 6?', file: { name: 'coins.js', code: coinsCode }, py: { name: 'coins.py', code: coinsPy, at: pyAt.coins },
        runs: [{ label: 'Coins 1, 3, 4', frames: () => coins([1, 3, 4], 6).frames }, { label: 'Coins 2, 5', frames: () => coins([2, 5], 8).frames }],
      },
      {
        id: 'floor', tab: 'Fill a grid', task: 'Each square costs coins. What is the cheapest way to the bottom right?', file: { name: 'cheapest.js', code: cheapCode }, py: { name: 'cheapest.py', code: cheapPy, at: pyAt.cheapest },
        runs: [{ label: 'Three rows', frames: () => cheapest(floor).frames }, { label: 'Two rows', frames: () => cheapest(floor.slice(0, 2)).frames }],
      },
    ],
    problems: problems['dynamic-programming'],
    interview: [
      {
        kind: 'Warm-up', q: 'What is dynamic programming, in your own words?',
        answer: [
          'I solve a big problem from the answers to smaller ones, and I store those answers so that I never work them out twice.',
          'It fits when two things are true. The best big answer is made of best small answers, and the same small questions come back many times.',
        ],
        checking: 'That you can say it simply, without hiding behind the name.',
        trap: 'Saying “it is recursion”. Recursion without storing anything can be terribly slow.',
        next: 'What are the two ways to write it? From the top, with recursion and a cache, which is called memoization. Or from the bottom, by filling in a table.',
      },
      {
        kind: 'Explain', q: 'How do you start when you see a dynamic programming question?',
        answer: [
          'First I say in one sentence what a box means. For example: `fewest[6]` is the fewest coins that make 6.',
          'Then I look at the last choice. If the last coin was a 4, I need the box for 2. That gives me the rule.',
          'Then I fill in the boxes I know without any work, such as 0 coins for 0, and choose an order in which everything I need is already there.',
        ],
        checking: 'That you explain the meaning of the table before you write code.',
        trap: 'Writing loops first, and finding out later what the table was for.',
        next: 'How much memory do you need? Often only the last row, or the last two numbers.',
      },
      {
        kind: 'Explain', q: 'Why not always take the biggest coin first?',
        answer: [
          'That is a **greedy** method. It takes what looks best now, and never looks back.',
          'With coins of 1, 3 and 4, it makes 6 as 4 + 1 + 1. But 3 + 3 is better. So greedy can be wrong.',
          'With euro or dollar coins it happens to work. I would only use it if I can show that it always does.',
        ],
        checking: 'That you know an example that breaks the simple method.',
        trap: 'Trusting greedy because it was right on two examples.',
        next: 'How fast is the table? The amount times the number of different coins.',
      },
    ],
  },
  {
    slug: 'backtracking', name: 'Backtracking', title: 'Try it, and step back', color: 'lilac',
    line: 'Build an answer piece by piece. When it cannot work any more, undo the last piece.',
    idea: [
      'Sometimes you really have to try things: every order, every team, every seat in a puzzle.',
      'Build the answer one choice at a time. **Choose** something, **go on**, and if it ends badly, **undo** it and try the next one.',
      'The trick is to stop early. When the first two choices already break a rule, you can skip the thousands of answers that begin like that.',
    ],
    like: 'a maze with a thread in your hand. At a dead end you follow the thread back to the last crossing, not to the entrance.',
    signs: ['The question says “all”, “every way” or “is there any way”', 'You make one choice after another, and rules forbid some of them', 'The lists are short: about 20 items or fewer'],
    real: ['Sudoku solvers work this way.', 'Regular expressions step back when a match fails. A bad pattern can freeze a server.', 'Some package managers try versions, and step back when two do not fit together. `pip` is one.'],
    demos: [
      {
        id: 'pick', tab: 'Take it or leave it', task: 'Which crystals weigh exactly 10 together?', file: { name: 'pick.js', code: pickCode }, py: { name: 'pick.py', code: pickPy, at: pyAt.pick },
        runs: [{ label: 'Exactly 10', frames: () => pick([7, 4, 5, 1], 10).frames }, { label: 'Exactly 3', frames: () => pick([2, 4, 5], 3).frames }],
      },
      {
        id: 'rivals', tab: 'One in each row', task: 'Seat four rivals. No two may share a column or a diagonal.', file: { name: 'rivals.js', code: rivalsCode }, py: { name: 'rivals.py', code: rivalsPy, at: pyAt.rivals },
        runs: [{ label: 'Four rivals', frames: () => rivals(4).frames }, { label: 'Five rivals', frames: () => rivals(5).frames }, { label: 'Three rivals', frames: () => rivals(3).frames }],
      },
    ],
    problems: problems.backtracking,
    interview: [
      {
        kind: 'Warm-up', q: 'What is backtracking, and how is it better than trying everything?',
        answer: [
          'I build an answer step by step. As soon as a rule is broken, I undo the last step and try the next choice.',
          'It is still trying, but I drop a bad beginning at once, and with it every answer that starts that way.',
          'The pattern in code is always the same: choose, call the function again, undo.',
        ],
        checking: 'That you mention stopping early. People call it pruning.',
        trap: 'Forgetting to undo. Then choices from one try leak into the next.',
        next: 'How slow can it get? Very. Choosing yes or no for n things is 2ⁿ, and all orders of n things is n!. So it only fits short lists.',
      },
      {
        kind: 'Explain', q: 'Your function finds all teams, but every team in the result is the same. What happened?',
        answer: [
          'I saved the same list many times. In Python and JavaScript, a variable holds a reference to a list, not a copy.',
          'The list goes on changing while I backtrack, so all the saved ones change with it. At the end they are often all empty.',
          'The fix is to save a copy: `teams.append(team[:])` in Python, or `teams.push([...team])` in JavaScript.',
        ],
        checking: 'That you know how references work. It is a real bug, not only a puzzle.',
        trap: 'Blaming the recursion.',
        next: 'Is a copy each time not slow? It costs a little, but you need the result anyway.',
      },
      {
        kind: 'Explain', q: 'When do you use dynamic programming, and when backtracking?',
        answer: [
          'If I need **one number**, such as the best price or how many ways, and small questions repeat, I use dynamic programming.',
          'If I need to **list the answers**, or the rules depend on everything chosen so far, I use backtracking.',
          'I also look at the size. With 20 items I can try things. With 1,000 I need a table.',
        ],
        checking: 'That you look at the size of the input before you choose.',
        trap: 'Listing a million answers when only the number was asked for.',
        next: 'Can you combine them? Yes. Backtracking with a cache for repeated situations is dynamic programming from the top.',
      },
    ],
  },
]
export const algoBySlug = (s?: string) => algos.find((a) => a.slug === s)
