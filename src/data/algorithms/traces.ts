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

/** The same places in the Python files */
export const pyAt: Record<string, Record<string, string>> = {
  pair: { 'let right =': 'right = len(', 'const sum': 'total = prices', 'return [left, right]': 'return [left, right]', 'left++': 'left += 1', 'right--': 'right -= 1', 'return null': 'return None' },
  repeats: { 'let keep = 0': 'keep = 0', 'if (keep === 0': 'if keep == 0', 'list[keep] = list[read]': 'items[keep] = items[read]', 'for (let read': 'for read in', 'list.length = keep': 'del items' },
  busiest: { 'sum += visits[i]': 'total = sum(', 'sum -= visits': 'total -= visits', '      best = sum': '            best = total', 'if (sum > best)': 'if total > best', 'return { start, best }': 'return start, best' },
  longest: { 'sum += costs[right]': 'total += costs[right]', 'sum -= costs[left]': 'total -= costs[left]', 'best = Math.max': 'best = max(', 'return best': 'return best' },
  search: { 'let high =': 'high = len(', 'const middle': 'middle = (low', 'return middle': 'return middle', 'low = middle + 1': 'low = middle + 1', 'high = middle - 1': 'high = middle - 1', 'return -1': 'return -1' },
  first_broken: { 'let high =': 'high = len(', 'const middle': 'middle = (low', 'high = middle': 'high = middle', 'low = middle + 1': 'low = middle + 1', 'return releases[low]': 'return releases[low]' },
}
