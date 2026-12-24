from collections import Counter


# Slow: for every order, look through every customer.
# 10,000 orders and 10,000 customers can take 100 million looks.
def join_slow(orders, customers):
    return [
        {**order, 'customer': next(
            (c for c in customers if c['id'] == order['customer_id']), None)}
        for order in orders
    ]


# Fast: put the customers on hooks first, then go straight to each one.
# The same work now takes about 20,000 steps.
def join(orders, customers):
    by_id = {c['id']: c for c in customers}
    return [{**order, 'customer': by_id.get(order['customer_id'])} for order in orders]


# The same trick counts things, and Python has it built in.
def count_by(items, label):
    return Counter(label(item) for item in items)
