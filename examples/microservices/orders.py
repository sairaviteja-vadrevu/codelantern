import logging
import os
from urllib.parse import quote

import httpx
from fastapi import FastAPI, HTTPException

from breaker import Breaker

app = FastAPI()
stock = httpx.Client(
    base_url=os.environ.get('STOCK_URL', 'http://localhost:3002'),
    timeout=0.5,  # never wait forever
)


@Breaker
def ask_stock(product_id):
    res = stock.get(f'/items/{quote(product_id, safe="")}')
    if res.status_code == 404:
        return None
    res.raise_for_status()
    return res.json()


@app.get('/product/{product_id}')
def product(product_id: str):
    try:
        item = ask_stock(product_id)
    except (httpx.HTTPError, ConnectionError) as err:
        # Stock is down. Show the page anyway, just without the number.
        logging.error('Stock: %s', err)
        return {'id': product_id, 'left': 'unknown'}
    if not item:
        raise HTTPException(404, 'No such product')
    return {'id': product_id, 'left': item['left']}
