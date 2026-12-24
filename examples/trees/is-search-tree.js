// Every value must fit between the limits set by all the nodes above it.
export function isSearchTree(node, low = -Infinity, high = Infinity) {
  if (!node) return true
  if (node.value <= low || node.value >= high) return false
  return isSearchTree(node.left, low, node.value)
    && isSearchTree(node.right, node.value, high)
}
