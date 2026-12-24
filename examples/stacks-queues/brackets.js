const pairs = { ')': '(', ']': '[', '}': '{' }

// Does every bracket close, and in the right order?
export function closes(text) {
  const open = []
  for (const c of text) {
    if ('([{'.includes(c)) open.push(c)
    if (c in pairs && open.pop() !== pairs[c]) return false
  }
  return open.length === 0
}
