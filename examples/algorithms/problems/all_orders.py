def all_orders(names):
    orders, order = [], []

    def step():
        if len(order) == len(names):
            orders.append(order[:])  # a copy, because `order` goes on changing
            return
        for name in names:
            if name not in order:
                order.append(name)
                step()
                order.pop()

    step()
    return orders
