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
import type { Interview } from '../build/types'
import { problems, type Problem } from './problems'
import { broken, busiest, longest, pair, repeats, pyAt, search, type Frame } from './traces'

export { pyName } from './problems'
export type { Case, Problem } from './problems'
export type { Ask, Frame } from './traces'

const files = import.meta.glob<string>('../../../examples/algorithms/problems/*.{js,py}', { query: '?raw', import: 'default', eager: true })
export const solution = (name: string) => files[`../../../examples/algorithms/problems/${name}`]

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
]
export const algoBySlug = (s?: string) => algos.find((a) => a.slug === s)
