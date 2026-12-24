// Smaller goes left, bigger goes right.
export function add(node, value) {
  if (!node) return { value, left: null, right: null }
  if (value < node.value) node.left = add(node.left, value)
  if (value > node.value) node.right = add(node.right, value)
  return node
}

export function has(node, value) {
  while (node && node.value !== value) {
    node = value < node.value ? node.left : node.right
  }
  return node !== null
}

// Left side, then me, then right side. The values come out in order.
export function* inOrder(node) {
  if (!node) return
  yield* inOrder(node.left)
  yield node.value
  yield* inOrder(node.right)
}
