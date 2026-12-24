// Slow: for every order, look through every customer.
// 10,000 orders and 10,000 customers can take 100 million looks.
export function joinSlow(orders, customers) {
  return orders.map((order) => ({
    ...order,
    customer: customers.find((c) => c.id === order.customerId),
  }))
}

// Fast: put the customers on hooks first, then go straight to each one.
// The same work now takes about 20,000 steps.
export function join(orders, customers) {
  const byId = new Map(customers.map((c) => [c.id, c]))
  return orders.map((order) => ({ ...order, customer: byId.get(order.customerId) }))
}

// The same trick counts things.
export function countBy(list, label) {
  const counts = new Map()
  for (const item of list) {
    const key = label(item)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}
