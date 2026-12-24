function allOrders(names) {
  const orders = [], order = []

  function next() {
    if (order.length === names.length) return orders.push([...order])
    for (const name of names) {
      if (order.includes(name)) continue
      order.push(name)
      next()
      order.pop()
    }
  }
  next()
  return orders
}
