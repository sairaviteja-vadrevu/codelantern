import json
import os

from fastapi import FastAPI, HTTPException, Response
from pydantic import BaseModel, Field
from redis import Redis

from db import find_product, save_price

app = FastAPI()
redis = Redis.from_url(
    os.environ.get('REDIS_URL', 'redis://localhost:6379'),
    decode_responses=True,  # text, not bytes
)


class NewPrice(BaseModel):
    price: float = Field(gt=0)


@app.get('/api/products/{product_id}')
def get_product(product_id: int, response: Response):
    key = f'product:{product_id}'

    # 1. Look on the shelf first
    copy = redis.get(key)
    if copy:
        response.headers['X-Cache'] = 'HIT'
        return json.loads(copy)

    # 2. Not there, so ask the database
    product = find_product(product_id)
    if not product:
        raise HTTPException(404, 'No such product')

    # 3. Leave a copy for the next person, for 60 seconds
    redis.set(key, json.dumps(product), ex=60)
    response.headers['X-Cache'] = 'MISS'
    return product


@app.put('/api/products/{product_id}/price')
def change_price(product_id: int, new: NewPrice):
    product = save_price(product_id, new.price)
    if not product:
        raise HTTPException(404, 'No such product')

    # The original changed, so throw the old copy away
    redis.delete(f'product:{product_id}')
    return product
