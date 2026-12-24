// Slow: it measures, changes, measures, changes…
// Every time, the browser must work out the whole page again.
export function sameHeightSlow(cards) {
  let tallest = 0
  for (const card of cards) {
    tallest = Math.max(tallest, card.offsetHeight) // measure
    card.style.minHeight = `${tallest}px`          // change
  }
  for (const card of cards) card.style.minHeight = `${tallest}px`
}

// Fast: measure everything first. Then change everything.
export function sameHeight(cards) {
  const heights = [...cards].map((card) => card.offsetHeight)
  const tallest = Math.max(0, ...heights)
  for (const card of cards) card.style.minHeight = `${tallest}px`
}

// Best, when it is enough: let CSS do it, with no JavaScript.
// .cards { display: grid; grid-auto-rows: 1fr }
