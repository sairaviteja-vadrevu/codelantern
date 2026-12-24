from fastapi import FastAPI, HTTPException

app = FastAPI()

# A small app with one job: it knows how many of each thing we have.
# Only this app may touch this data. Everybody else has to ask.
stock = {'lantern': 3, 'cloak': 0}


@app.get('/items/{item_id}')
def get_item(item_id: str):
    if item_id not in stock:
        raise HTTPException(404, 'No such item')
    return {'id': item_id, 'left': stock[item_id]}
