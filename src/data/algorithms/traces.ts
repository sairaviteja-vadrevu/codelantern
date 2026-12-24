/**
 * Every frame of an animation is made by running the algorithm, never by hand.
 * `at` is a piece of the code shown beside it. The tests check that it matches exactly one line.
 * Keep this file free of imports so the tests can load it directly.
 */
export type Ask = { q: string; options: string[]; a: number; why: string }
export type Frame = {
  at: string
  note: string
  cells: (string | number)[]
  ptr: Record<string, number>
  vars: [string, string | number][]
  /** The stretch being looked at, first and last index */
  win?: [number, number]
  on?: number[]
  good?: number[]
  bad?: number[]
  out?: number[]
  /** A small text in each cell, such as the distance or the index */
  tags?: (string | number)[]
  /** Cells in a grid with this many columns, instead of in one row */
  cols?: number
  /** Cells as rooms on a map: the place of each in percent, and the doors between them */
  map?: { xy: [number, number][]; links: [number, number][] }
  /** Cells as a pyramid with this many floors */
  tree?: number
  /** In guessing mode the reader picks the next move */
  ask?: Ask
}

const outside = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => i).filter((i) => i < a || i > b)
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`

export function pair(prices: number[], budget: number) {
  const f: Frame[] = []
  const n = prices.length
  let left = 0, right = n - 1, tries = 0
  const all = (n * (n - 1)) / 2
  const base = () => ({ cells: prices, ptr: { left, right }, out: outside(n, left, right) })
  f.push({ ...base(), at: 'let right =', vars: [['budget', budget]], note: 'Put one finger on the cheapest price and one on the dearest.' })
  while (left < right) {
    const sum = prices[left] + prices[right]
    tries++
    const vars: Frame['vars'] = [['sum', sum], ['budget', budget]]
    f.push({
      ...base(), at: 'const sum', vars, on: [left, right], note: `${prices[left]} + ${prices[right]} is ${sum}. We want ${budget}.`,
      ask: { q: 'What next?', options: ['Move the left finger', 'Move the right finger', 'Stop, that is it'], a: sum === budget ? 2 : sum < budget ? 0 : 1, why: sum === budget ? 'Compare the sum with the budget again.' : sum < budget ? 'We need a bigger sum. Which finger can make it bigger?' : 'We need a smaller sum. Which finger can make it smaller?' },
    })
    if (sum === budget) {
      f.push({ ...base(), at: 'return [left, right]', vars, good: [left, right], note: `Found it after ${tries} ${tries === 1 ? 'try' : 'tries'}. Checking every pair could take ${all}.` })
      return { frames: f, result: [left, right] }
    }
    if (sum < budget) { left++; f.push({ ...base(), at: 'left++', vars, note: `${sum} was too little. Even the dearest price left could not save ${prices[left - 1]}, so it is out.` }) }
    else { right--; f.push({ ...base(), at: 'right--', vars, note: `${sum} was too much. Even the cheapest price left could not save ${prices[right + 1]}, so it is out.` }) }
  }
  f.push({ ...base(), at: 'return null', vars: [['budget', budget]], note: `The fingers met, so no pair makes ${budget}. We know that after ${tries} tries, not ${all}.` })
  return { frames: f, result: null }
}

export function repeats(input: (string | number)[]) {
  const f: Frame[] = []
  const list = [...input]
  let keep = 0
  const n = list.length
  const base = (read: number) => ({ cells: [...list], ptr: { keep: Math.min(keep, n - 1), read }, vars: [['kept', keep]] as Frame['vars'], win: (keep ? [0, keep - 1] : undefined) as Frame['win'] })
  f.push({ ...base(0), at: 'let keep = 0', note: 'Two fingers start together. One reads ahead, one marks the next free spot.' })
  for (let read = 0; read < n; read++) {
    const v = list[read]
    const fresh = keep === 0 || v !== list[keep - 1]
    f.push({
      ...base(read), at: 'if (keep === 0', on: [read], note: keep === 0 ? `We read ${v}. Nothing is kept yet.` : `We read ${v}. The last one we kept is ${list[keep - 1]}.`,
      ask: { q: `Keep this ${v}?`, options: ['Keep it', 'Skip it'], a: fresh ? 0 : 1, why: 'Compare it with the last one we kept.' },
    })
    if (fresh) { list[keep] = v; keep++; f.push({ ...base(read), at: 'list[keep] = list[read]', good: [keep - 1], note: `${v} is new, so it goes in spot ${keep}. The keep finger moves on.` }) }
    else f.push({ ...base(read), at: 'for (let read', note: `Another ${v}. Only the reading finger moves on.` })
  }
  f.push({ ...base(n - 1), at: 'list.length = keep', out: outside(n, 0, keep - 1), note: `${keep} ${keep === 1 ? 'number' : 'different numbers'} left out of ${n}, in one walk and without a second list.` })
  return { frames: f, result: list.slice(0, keep) }
}

export function busiest(visits: number[], size: number) {
  const f: Frame[] = []
  let sum = visits.slice(0, size).reduce((a, b) => a + b, 0)
  let best = sum, start = 0
  const base = (end: number) => ({ cells: visits, ptr: { end }, win: [end - size + 1, end] as [number, number], vars: [['sum', sum], ['best', best]] as Frame['vars'] })
  f.push({ ...base(size - 1), at: 'sum += visits[i]', note: `Add up the first ${size} hours: ${sum} visits. That is the best so far.` })
  for (let end = size; end < visits.length; end++) {
    sum += visits[end] - visits[end - size]
    const better = sum > best
    f.push({
      ...base(end), at: 'sum -= visits', on: [end], out: [end - size], note: `Slide along. ${visits[end]} comes in, ${visits[end - size]} drops out. The sum is ${sum}.`,
      ask: { q: 'Is this a new best?', options: ['Yes', 'No'], a: better ? 0 : 1, why: `Compare ${sum} with the best so far, ${best}.` },
    })
    if (better) { best = sum; start = end - size + 1; f.push({ ...base(end), at: '      best = sum', good: outside(visits.length, -1, -1).filter((i) => i >= start && i <= end), note: `${sum} is the new best, so remember where it starts.` }) }
    else f.push({ ...base(end), at: 'if (sum > best)', note: `${sum} does not beat ${best}. Carry on.` })
  }
  const end = start + size - 1
  f.push({ ...base(end), vars: [['best', best]], at: 'return { start, best }', good: Array.from({ length: size }, (_, i) => start + i), note: `The busiest ${size} hours had ${best} visits. Each hour was added once and removed at most once.` })
  return { frames: f, result: { start, best } }
}

export function longest(costs: number[], budget: number) {
  const f: Frame[] = []
  const n = costs.length
  let left = 0, sum = 0, best = 0, top: [number, number] | undefined
  const base = (right: number) => ({ cells: costs, ptr: (left < n ? { left, right } : { right }) as Record<string, number>, win: (left <= right ? [left, right] : undefined) as Frame['win'], out: outside(n, left, n), vars: [['sum', sum], ['budget', budget], ['best', best]] as Frame['vars'] })
  const ask = (): Ask => ({ q: 'Can we keep these days?', options: ['Yes, it fits', 'No, drop the first day'], a: sum > budget ? 1 : 0, why: `Compare ${sum} with the budget, ${budget}.` })
  for (let right = 0; right < n; right++) {
    sum += costs[right]
    f.push({ ...base(right), at: 'sum += costs[right]', on: [right], note: `Take one more day. It costs ${costs[right]}, so the trip costs ${sum}.`, ask: ask() })
    while (sum > budget) {
      const gone = costs[left]
      sum -= gone; left++
      f.push({ ...base(right), at: 'sum -= costs[left]', note: `Over budget, so the first day goes. That saves ${gone}, and the trip costs ${sum}.`, ask: left <= right ? ask() : undefined })
    }
    const len = right - left + 1
    const better = len > best
    if (better) { best = len; top = [left, right] }
    f.push({ ...base(right), at: 'best = Math.max', note: !len ? 'No days left, so start again with the next one.' : better ? `It fits. ${days(len)} is the longest so far.` : `It fits, but ${days(len)} does not beat ${days(best)}.` })
  }
  f.push({ ...base(n - 1), at: 'return best', win: top, out: [], ptr: {}, vars: [['best', best]], good: top && Array.from({ length: best }, (_, i) => top![0] + i), note: best ? `The longest trip is ${days(best)}. Neither end ever moved back.` : 'Not even one day fits the budget.' })
  return { frames: f, result: best }
}

export function search(list: number[], target: number) {
  const f: Frame[] = []
  const n = list.length
  let low = 0, high = n - 1, looks = 0
  const base = () => ({ cells: list, ptr: { low, high } as Record<string, number>, out: outside(n, low, high), vars: [['target', target], ['looks', looks]] as Frame['vars'] })
  f.push({ ...base(), at: 'let high =', note: `Somewhere between low and high, there may be a ${target}.` })
  while (low <= high) {
    const middle = (low + high) >> 1
    const v = list[middle]
    looks++
    const at = { ...base(), ptr: { low, middle, high } }
    f.push({
      ...at, at: 'const middle', on: [middle], note: `Look in the middle. It is ${v}, and we want ${target}.`,
      ask: { q: 'Where now?', options: ['Left half', 'Right half', 'Stop, that is it'], a: v === target ? 2 : v < target ? 1 : 0, why: 'The list goes from small to big. On which side can the target be?' },
    })
    if (v === target) {
      f.push({ ...at, at: 'return middle', good: [middle], note: `Found in ${looks} ${looks === 1 ? 'look' : 'looks'}. One by one, it would have taken ${middle + 1}.` })
      return { frames: f, result: middle }
    }
    if (v < target) { low = middle + 1; f.push({ ...safe(), at: 'low = middle + 1', note: `${v} is too small, and so is everything before it. Gone in one go.` }) }
    else { high = middle - 1; f.push({ ...safe(), at: 'high = middle - 1', note: `${v} is too big, and so is everything after it. Gone in one go.` }) }
  }
  // Once low has passed high, a finger may point past the end of the list
  function safe() { const b = base(); return low <= high ? b : { ...b, ptr: {} } }
  f.push({ ...safe(), at: 'return -1', note: `Nothing left to look at, so ${target} is not here. We are sure after only ${looks} looks.` })
  return { frames: f, result: -1 }
}

export function broken(count: number, first: number) {
  const f: Frame[] = []
  const cells = Array.from({ length: count }, (_, i) => `v${i + 1}`)
  const good: number[] = [], bad = [count - 1]
  let low = 0, high = count - 1, looks = 0
  const base = () => ({ cells, ptr: { low, high } as Record<string, number>, out: outside(count, low, high), good: [...good], bad: [...bad], vars: [['tests', looks]] as Frame['vars'] })
  f.push({ ...base(), at: 'let high =', note: `v${count} is broken, and v1 was released long ago. When did it start?` })
  while (low < high) {
    const middle = (low + high) >> 1
    const is = middle >= first
    looks++
    ;(is ? bad : good).push(middle)
    f.push({
      ...base(), ptr: { low, middle, high }, on: [middle], at: 'const middle', note: `Test v${middle + 1}, in the middle. It ${is ? 'is broken' : 'works'}.`,
      ask: { q: 'Where is the first broken one?', options: [`v${middle + 1} or earlier`, `After v${middle + 1}`], a: is ? 0 : 1, why: is ? 'This one is broken. Could it be the first?' : 'This one works, so everything before it works too.' },
    })
    if (is) { high = middle; f.push({ ...base(), at: 'high = middle', note: `v${middle + 1} may be the first, so keep it. Everything after it can go.` }) }
    else { low = middle + 1; f.push({ ...base(), at: 'low = middle + 1', note: `Everything up to v${middle + 1} works. The trouble starts later.` }) }
  }
  f.push({ ...base(), at: 'return releases[low]', bad: [low], good: [], note: `v${low + 1} broke it. We ran ${looks} tests for ${count} releases.` })
  return { frames: f, result: cells[low] }
}

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i)
const list = (l: (string | number)[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
const times = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export function shortest(doors: number[][], start: number, goal: number, xy: [number, number][]) {
  const f: Frame[] = []
  const from = new Map<number, number | null>([[start, null]]), far = new Map([[start, 0]])
  const queue = [start], done: number[] = []
  const links = doors.flatMap((to, a) => to.filter((b) => a < b || !doors[b].includes(a)).map((b) => [a, b] as [number, number]))
  const waiting = () => queue.filter((r) => !done.includes(r))
  const base = () => ({ cells: upTo(doors.length), ptr: {}, map: { xy, links }, tags: upTo(doors.length).map((r) => (far.has(r) ? far.get(r)! : '')), out: upTo(doors.length).filter((r) => !far.has(r)), vars: [['queue', waiting().join(' ') || 'empty']] as Frame['vars'] })
  f.push({ ...base(), at: 'const queue =', on: [start], note: `We are in room ${start} and want to get to room ${goal}. The small number is how many doors away a room is.` })
  let found = false
  for (const room of queue) {
    done.push(room)
    if (room === goal) { found = true; f.push({ ...base(), at: 'if (room === goal)', good: [room], note: `Room ${goal} is next in the queue. We are there!` }); break }
    f.push({ ...base(), at: 'const room of queue', on: [room], note: `Room ${room} has waited longest. Look through its doors.` })
    for (const next of doors[room]) {
      const old = from.has(next)
      f.push({ ...base(), at: 'if (cameFrom.has(next))', on: [room, next], note: `A door leads from ${room} to ${next}.`, ask: { q: `Put room ${next} in the queue?`, options: ['Yes', 'No'], a: old ? 1 : 0, why: old ? 'Look at its small number. We know that room already.' : 'We have never seen that room.' } })
      if (old) continue
      from.set(next, room); far.set(next, far.get(room)! + 1); queue.push(next)
      f.push({ ...base(), at: 'queue.push(next)', on: [next], note: `Room ${next} is new, and ${times(far.get(next)!, 'door')} away. It goes to the end of the queue.` })
    }
  }
  if (!found) {
    f.push({ ...base(), at: 'return null', note: `The queue is empty, and we never saw room ${goal}. There is no way.` })
    return { frames: f, result: null }
  }
  const way = [goal]
  while (way[0] !== start) way.unshift(from.get(way[0])!)
  f.push({ ...base(), at: 'return way', good: way, out: upTo(doors.length).filter((r) => !way.includes(r)), note: `Follow the rooms back to the start: ${way.join(', ')}. That is ${times(way.length - 1, 'door')}, and no way is shorter.` })
  return { frames: f, result: way }
}

export function pond(map: string[], row: number, column: number) {
  const f: Frame[] = []
  const w = map[0].length, id = (r: number, c: number) => r * w + c
  const seen = new Set([id(row, column)]), todo: [number, number][] = [[row, column]]
  const grass = upTo(map.length * w).filter((i) => map[Math.floor(i / w)][i % w] !== '~')
  const base = () => ({ cells: map.flatMap((r) => [...r].map((x) => (x === '~' ? '~' : ''))), ptr: {}, cols: w, out: grass, good: [...seen], vars: [['seen', seen.size], ['still to do', todo.length]] as Frame['vars'] })
  f.push({ ...base(), at: 'const todo =', on: [], note: 'Start on one square of water. Green means that we have seen it.' })
  while (todo.length) {
    const [r, c] = todo.pop()!
    const near = [[r - 1, c], [r, c + 1], [r + 1, c], [r, c - 1]].filter(([y, x]) => map[y]?.[x] === '~' && !seen.has(id(y, x)))
    f.push({
      ...base(), good: [...seen].filter((i) => i !== id(r, c)), on: [id(r, c)], at: 'todo.pop()', note: 'Take the newest square, and look up, right, down and left.',
      ask: { q: 'How many new squares of water does it touch?', options: ['0', '1', '2', '3', '4'], a: near.length, why: 'Count only water that is not green yet. Corners do not count.' },
    })
    for (const [y, x] of near) { seen.add(id(y, x)); todo.push([y, x]) }
    if (near.length) f.push({ ...base(), good: [...seen].filter((i) => !near.some(([y, x]) => id(y, x) === i)), on: near.map(([y, x]) => id(y, x)), at: 'todo.push([y, x])', note: `${times(near.length, 'new square')}. Mark them now, so that nobody adds them again.` })
  }
  f.push({ ...base(), at: 'return seen.size', note: `Nothing left to do. This pond has ${times(seen.size, 'square')}. Water that only touches at a corner is another pond.` })
  return { frames: f, result: seen.size }
}

export function heap(values: number[], pops: number) {
  const f: Frame[] = []
  const h: number[] = [], out: number[] = []
  const tree = Math.floor(Math.log2(values.length)) + 1
  const base = () => ({ cells: [...h], ptr: {}, tree, tags: upTo(h.length), vars: [['heap', `[${h.join(', ')}]`], ...(out.length ? [['taken out', out.join(', ')]] : [])] as Frame['vars'] })
  const swap = (a: number, b: number) => { [h[a], h[b]] = [h[b], h[a]] }
  for (const v of values) {
    h.push(v)
    let i = h.length - 1
    const up = () => (i - 1) >> 1
    const ask = (): Ask | undefined => (i === 0 ? undefined : { q: `Does ${v} change places with the ${h[up()]} above it?`, options: ['Yes', 'No'], a: h[up()] > v ? 0 : 1, why: 'The smaller one belongs on top.' })
    f.push({ ...base(), at: 'heap.push(value)', on: [i], note: `${v} comes in. It takes the first free place at the bottom.`, ask: ask() })
    while (i > 0 && h[up()] > v) {
      swap(i, up()); i = up()
      f.push({ ...base(), at: '[heap[above], heap[i]] =', on: [i], note: `${v} is smaller, so it moves up.`, ask: ask() })
    }
    if (i > 0) f.push({ ...base(), at: 'if (heap[above] <= heap[i]) break', good: [i, up()], note: `${h[up()]} is not bigger than ${v}. The order is right, so stop.` })
  }
  for (let n = 0; n < pops && h.length; n++) {
    const top = h[0]
    f.push({ ...base(), at: 'const top = heap[0]', good: [0], note: `We want the smallest. It is always on top: ${top}.` })
    out.push(top)
    const last = h.pop()!
    if (!h.length) break
    h[0] = last
    let i = 0
    const small = () => [2 * i + 1, 2 * i + 2].reduce((s, k) => (k < h.length && h[k] < h[s] ? k : s), i)
    const ask = (): Ask | undefined => {
      const kids = [2 * i + 1, 2 * i + 2].filter((k) => k < h.length), s = small()
      if (new Set([i, ...kids].map((k) => h[k])).size !== kids.length + 1 || !kids.length) return undefined
      return { q: `What does ${last} do?`, options: ['It stays', ...kids.map((k) => `It changes places with ${h[k]}`)], a: s === i ? 0 : 1 + kids.indexOf(s), why: 'The smallest of these must end up on top of the others.' }
    }
    f.push({ ...base(), at: 'heap[0] = last', on: [0], note: `The last one, ${last}, fills the hole at the top.`, ask: ask() })
    while (small() !== i) {
      const s = small()
      swap(i, s); i = s
      f.push({ ...base(), at: '[heap[i], heap[small]] =', on: [i], note: `${h[(i - 1) >> 1]} is smaller, so it goes up, and ${last} goes down.`, ask: ask() })
    }
    f.push({ ...base(), at: 'if (small === i) return top', good: [0], note: `Nothing below is smaller. Now ${h[0]} is on top, ready to be next.` })
  }
  return { frames: f, result: { heap: h, out } }
}

export function bestFew(scores: number[], count: number) {
  const f: Frame[] = []
  let best: number[] = []
  const kept: number[] = []
  const base = (now: number) => ({ cells: scores, ptr: { score: now }, good: [...kept], out: upTo(now).filter((i) => !kept.includes(i)), vars: [['best', best.join(' ') || 'empty'], ['weakest', best[0] ?? '-']] as Frame['vars'] })
  scores.forEach((v, i) => {
    if (best.length < count) {
      best = [...best, v].sort((a, b) => a - b); kept.push(i)
      f.push({ ...base(i), at: 'if (best.length < count)', note: `${v} is in. We keep ${times(count, 'score')}, and there ${best.length < count ? 'is room for more' : 'is no more room'}.` })
      return
    }
    const weak = best[0], better = v > weak
    f.push({ ...base(i), at: 'else if (score > best[0])', on: [i], note: `${v} comes along. The weakest one we keep is ${weak}.`, ask: { q: `Does ${v} get in?`, options: ['Yes', 'No'], a: better ? 0 : 1, why: `It only has to beat the weakest, ${weak}.` } })
    if (better) {
      kept.splice(kept.findIndex((k) => scores[k] === weak), 1, i)
      best = [...best.slice(1), v].sort((a, b) => a - b)
      f.push({ ...base(i), at: '      push(best, score)', note: `${weak} has to go, and ${v} takes its place. Now the weakest is ${best[0]}.` })
    }
  })
  const result = [...best].reverse()
  f.push({ ...base(scores.length - 1), ptr: {}, out: upTo(scores.length).filter((i) => !kept.includes(i)), at: 'return best.sort', note: `The best: ${list(result)}. We never kept more than ${count} at a time, however long the list is.` })
  return { frames: f, result }
}

export function coins(kinds: number[], amount: number) {
  const f: Frame[] = []
  const best = [0], say = (n: number) => (n === Infinity ? '-' : n)
  const base = (sum: number) => ({ cells: upTo(amount + 1).map((i) => (i < best.length ? say(best[i]) : '?')), tags: upTo(amount + 1), ptr: {}, out: upTo(amount + 1).filter((i) => i > sum), vars: [['coins', kinds.join(' ')]] as Frame['vars'] })
  f.push({ ...base(0), at: 'const fewest = [0]', good: [0], note: 'To make 0, you need 0 coins. The small number on top is what we want to make.' })
  for (let sum = 1; sum <= amount; sum++) {
    const fit = kinds.filter((k) => k <= sum), from = fit.map((k) => sum - k)
    const n = Math.min(...from.map((i) => best[i] + 1), Infinity)
    const wrong = [n + 1, n + 2, n > 1 ? n - 1 : n + 3]
    const options = [n, ...wrong].slice(0, 3)
    const a = sum % 3
    ;[options[0], options[a]] = [options[a], options[0]]
    f.push({
      ...base(sum), at: 'fewest[sum] = Infinity', on: [sum], good: from,
      note: fit.length ? `Make ${sum}. If the last coin is ${fit.length > 1 ? `${fit.slice(0, -1).join(', ')} or ${fit.at(-1)}` : fit[0]}, then ${from.length > 1 ? `${from.slice(0, -1).join(', ')} or ${from.at(-1)}` : from[0]} is left.` : `Make ${sum}. Every coin is too big.`,
      ask: n === Infinity ? undefined : { q: `How many coins for ${sum}?`, options: options.map(String), a, why: 'Take the smallest of the green numbers, and add 1 for the last coin.' },
    })
    best[sum] = n
    f.push({ ...base(sum), at: 'if (coin <= sum)', on: [sum], note: n === Infinity ? `So ${sum} cannot be made at all.` : `The smallest of those is ${n - 1}. One more coin makes ${n}.` })
  }
  const end = best[amount]
  f.push({ ...base(amount), at: 'return fewest[amount]', good: [amount], note: end === Infinity ? `No coins make ${amount}.` : `${amount} takes ${times(end, 'coin')}. We answered every smaller question once, and looked it up after that.` })
  return { frames: f, result: end === Infinity ? -1 : end }
}

export function cheapest(costs: number[][]) {
  const f: Frame[] = []
  const w = costs[0].length, all = costs.length * w
  const best = costs.map((r) => [...r])
  const base = (done: number) => ({ cells: upTo(all).map((i) => (i <= done ? best : costs)[Math.floor(i / w)][i % w]), tags: upTo(all).map((i) => (i <= done ? `+${costs[Math.floor(i / w)][i % w]}` : '')), ptr: {}, cols: w, out: upTo(all).filter((i) => i > done + 1), vars: [] as Frame['vars'] })
  f.push({ ...base(0), at: 'if (r === 0 && c === 0)', good: [0], out: upTo(all).slice(1), note: `Start in the top left corner. It costs ${costs[0][0]}. The other numbers are what each square costs.` })
  for (let r = 0; r < costs.length; r++) for (let c = 0; c < w; c++) {
    if (!r && !c) continue
    const i = r * w + c, up = best[r - 1]?.[c] ?? Infinity, left = best[r][c - 1] ?? Infinity, cost = costs[r][c]
    const both = r > 0 && c > 0
    if (both) f.push({ ...base(i - 1), at: 'const left =', on: [i], good: [i - w, i - 1], note: `You can come from above, which cost ${up} so far, or from the left, which cost ${left}.`, ask: up === left ? undefined : { q: 'Which way in is cheaper?', options: ['From above', 'From the left'], a: up < left ? 0 : 1, why: 'Compare the two green numbers.' } })
    best[r][c] = cost + Math.min(up, left)
    f.push({ ...base(i), at: 'best[r][c] = ', on: [i], note: `${both ? (up === left ? 'Both cost the same.' : up < left ? 'From above is cheaper.' : 'From the left is cheaper.') : `There is only one way in, from ${r ? 'above' : 'the left'}.`} ${Math.min(up, left)} + ${cost} makes ${best[r][c]}.` })
  }
  const way = [all - 1]
  for (let i = all - 1; i > 0;) { const r = Math.floor(i / w), c = i % w; i -= r && (!c || best[r - 1][c] <= best[r][c - 1]) ? w : 1; way.unshift(i) }
  const result = best.at(-1)!.at(-1)!
  f.push({ ...base(all - 1), at: 'return best', good: way, out: upTo(all).filter((i) => !way.includes(i)), note: `The cheapest way costs ${result}. Walk back from the corner, always to the smaller number, and you see the way itself.` })
  return { frames: f, result }
}

export function pick(weights: number[], goal: number) {
  const f: Frame[] = []
  const n = weights.length, picked: number[] = [], skipped: number[] = []
  const base = (left: number) => ({ cells: weights, ptr: {}, good: [...picked], out: [...skipped], vars: [['picked', picked.map((i) => weights[i]).join(' + ') || 'nothing'], ['left', left]] as Frame['vars'] })
  const ask = (i: number, left: number): Ask => ({ q: 'What now?', options: ['Take the next one', 'Step back', 'Stop, that is it'], a: left === 0 ? 2 : left < 0 || i === n ? 1 : 0, why: left === 0 ? 'Look at what is left to fill.' : left < 0 ? 'It is too heavy already. More crystals cannot help.' : i === n ? 'There is no next one.' : 'There is still room, and there are crystals to try.' })
  f.push({ ...base(goal), at: 'const picked =', note: `We need exactly ${goal}. Try the crystals from left to right.` })
  function go(i: number, left: number): boolean {
    if (left === 0) { f.push({ ...base(left), at: 'if (left === 0)', note: `${picked.map((k) => weights[k]).join(' + ') || 'Nothing'} makes ${goal}. Done!` }); return true }
    if (left < 0 || i === n) { f.push({ ...base(left), at: '// a dead end', bad: picked.slice(-1), good: picked.slice(0, -1), note: left < 0 ? `Too heavy by ${-left}. A dead end.` : `No crystals left to try, and ${left} is still missing. A dead end.` }); return false }
    picked.push(i)
    f.push({ ...base(left - weights[i]), at: 'picked.push', on: [i], good: picked.slice(0, -1), note: `Take the ${weights[i]}. ${left - weights[i] > 0 ? `${left - weights[i]} still to fill.` : left === weights[i] ? 'Nothing left to fill.' : 'Hmm, that is a lot.'}`, ask: ask(i + 1, left - weights[i]) })
    if (go(i + 1, left - weights[i])) return true
    picked.pop(); skipped.push(i)
    f.push({ ...base(left), at: 'picked.pop()', on: [i], out: skipped.filter((k) => k !== i), note: `Step back. The ${weights[i]} comes out again, and we go on without it.` })
    const won = go(i + 1, left)
    if (!won) skipped.splice(skipped.indexOf(i), 1)
    return won
  }
  const won = go(0, goal)
  if (!won) f.push({ ...base(goal), at: 'return tryFrom(0, goal)', out: upTo(n), note: `We tried everything that could work. No crystals make exactly ${goal}.` })
  return { frames: f, result: won ? picked.map((i) => weights[i]) : null }
}

export function rivals(n: number) {
  const f: Frame[] = []
  const seats: number[] = []
  const safe = (c: number, r = seats.length) => seats.every((x, y) => x !== c && Math.abs(x - c) !== r - y)
  const at = () => seats.map((c, r) => r * n + c)
  const base = () => ({ cells: upTo(n * n).map((i) => (at().includes(i) ? '★' : '')), ptr: {}, cols: n, good: at(), out: upTo(n * n).filter((i) => { const r = Math.floor(i / n); return r >= seats.length && !safe(i % n, r) }), vars: [['seats', `[${seats.join(', ')}]`]] as Frame['vars'] })
  let steps = 0
  function fill(): boolean {
    const r = seats.length
    if (r === n) return true
    for (let c = 0; ; c++) {
      while (c < n && !safe(c)) c++
      const some = c < n
      f.push({
        ...base(), at: 'if (!safe(column))', on: some ? [r * n + c] : [], note: some ? `Row ${r + 1}. The next safe chair is number ${c + 1}. Grey chairs are in somebody’s line.` : `Row ${r + 1}. No safe chair ${r ? 'is left' : 'at all'}.`,
        ask: r ? { q: 'What now?', options: ['Sit down there', 'Step back one row'], a: some ? 0 : 1, why: some ? 'There is a safe chair in this row.' : 'Nobody can sit in this row.' } : undefined,
      })
      if (!some) { f.push({ ...base(), at: 'return false', bad: at().slice(-1), good: at().slice(0, -1), note: r ? `So the rival in row ${r} sits in the wrong place.` : 'So it cannot be done.' }); return false }
      seats.push(c); steps++
      f.push({ ...base(), at: 'seats.push(column)', on: [r * n + c], note: `Rival ${r + 1} sits down. Their row, column and diagonals are closed now.` })
      if (fill()) return true
      seats.pop()
      f.push({ ...base(), at: 'seats.pop()', on: [r * n + c], note: `Rival ${r + 1} stands up again, and tries further to the right.` })
    }
  }
  const won = fill()
  if (won) f.push({ ...base(), at: 'if (seats.length === n)', out: [], note: `Everybody sits, after ${times(steps, 'try', 'tries')}. Each wrong start was dropped as soon as it failed.` })
  return { frames: f, result: won ? seats : null }
}

/** The same places in the Python files */
export const pyAt: Record<string, Record<string, string>> = {
  pair: { 'let right =': 'right = len(', 'const sum': 'total = prices', 'return [left, right]': 'return [left, right]', 'left++': 'left += 1', 'right--': 'right -= 1', 'return null': 'return None' },
  repeats: { 'let keep = 0': 'keep = 0', 'if (keep === 0': 'if keep == 0', 'list[keep] = list[read]': 'items[keep] = items[read]', 'for (let read': 'for read in', 'list.length = keep': 'del items' },
  busiest: { 'sum += visits[i]': 'total = sum(', 'sum -= visits': 'total -= visits', '      best = sum': '            best = total', 'if (sum > best)': 'if total > best', 'return { start, best }': 'return start, best' },
  longest: { 'sum += costs[right]': 'total += costs[right]', 'sum -= costs[left]': 'total -= costs[left]', 'best = Math.max': 'best = max(', 'return best': 'return best' },
  search: { 'let high =': 'high = len(', 'const middle': 'middle = (low', 'return middle': 'return middle', 'low = middle + 1': 'low = middle + 1', 'high = middle - 1': 'high = middle - 1', 'return -1': 'return -1' },
  first_broken: { 'let high =': 'high = len(', 'const middle': 'middle = (low', 'high = middle': 'high = middle', 'low = middle + 1': 'low = middle + 1', 'return releases[low]': 'return releases[low]' },
  fewest_doors: { 'const queue =': 'queue = deque(', 'const room of queue': 'room = queue.popleft()', 'if (room === goal)': 'if room == goal', 'if (cameFrom.has(next))': 'if next_room in came_from', 'queue.push(next)': 'queue.append(next_room)', 'return way': 'return way[::-1]', 'return null': 'return None' },
  pond: { 'const todo =': 'todo = [', 'todo.pop()': 'todo.pop()', 'todo.push([y, x])': 'todo.append(', 'return seen.size': 'return len(seen)' },
  heap: { 'heap.push(value)': 'heap.append(value)', '[heap[above], heap[i]] =': 'heap[above], heap[i] =', 'if (heap[above] <= heap[i]) break': 'if heap[above] <= heap[i]', 'const top = heap[0]': 'top = heap[0]', 'heap[0] = last': 'heap[0] = last', '[heap[i], heap[small]] =': 'heap[i], heap[small] =', 'if (small === i) return top': 'if small == i' },
  best_few: { 'if (best.length < count)': 'if len(best) < count', 'else if (score > best[0])': 'elif score > best[0]', '      push(best, score)': 'heapq.heapreplace', 'return best.sort': 'return sorted(' },
  coins: { 'const fewest = [0]': 'fewest = [0]', 'fewest[sum] = Infinity': 'fewest.append(', 'if (coin <= sum)': 'fewest[total] = min(', 'return fewest[amount]': 'return -1 if' },
  cheapest: { 'if (r === 0 && c === 0)': 'if r == 0 and c == 0', 'const left =': 'left = best[r][c - 1]', 'best[r][c] = ': 'best[r][c] = ', 'return best': 'return best' },
  pick: { 'const picked =': 'picked = []', 'if (left === 0)': 'if left == 0', '// a dead end': '# a dead end', 'picked.push': 'picked.append', 'picked.pop()': 'picked.pop()', 'return tryFrom(0, goal)': 'return picked if' },
  rivals: { 'if (!safe(column))': 'if not safe(column)', 'return false': 'return False', 'seats.push(column)': 'seats.append(column)', 'seats.pop()': 'seats.pop()', 'if (seats.length === n)': 'if len(seats) == n' },
}
