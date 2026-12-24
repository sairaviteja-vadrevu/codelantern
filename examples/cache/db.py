# Stands in for your real database, so the example runs on its own
import time

products = {1: {'id': 1, 'name': 'Mug', 'price': 12}}


def find_product(product_id):
    time.sleep(0.2)  # slow, like a hard question
    return products.get(product_id)


def save_price(product_id, price):
    time.sleep(0.2)
    if product_id in products:
        products[product_id]['price'] = price
    return products.get(product_id)
