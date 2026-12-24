import logging

from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

app = FastAPI()
products = {1: {'id': 1, 'name': 'Mug', 'price': 12}}


@app.get('/api/products/{product_id}')
def get_product(product_id: int):
    # 404: a fair question, but there is no such thing
    if product_id not in products:
        raise HTTPException(404, 'No such product')
    # 200: here you go
    return products[product_id]


@app.get('/api/broken')
def broken():
    raise RuntimeError('The database password is wrong')


# 400: the question itself makes no sense, such as /api/products/mug
@app.exception_handler(RequestValidationError)
def not_valid(request, err):
    return JSONResponse({'error': 'The id must be a whole number'}, 400)


# 500: something broke on our side. Log the reason, but do not send it out.
@app.exception_handler(Exception)
def crashed(request, err):
    logging.error('%s failed: %s', request.url.path, err)
    return JSONResponse({'error': 'Something went wrong'}, 500)
