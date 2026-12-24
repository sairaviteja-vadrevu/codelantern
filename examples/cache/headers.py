from fastapi import FastAPI, Response
from fastapi.staticfiles import StaticFiles

app = FastAPI()


# Built files have a hash in their name, like app.3f9a1c.js.
# A new version gets a new name, so the old one can be kept for a year.
class ForeverFiles(StaticFiles):
    def file_response(self, *args, **kwargs):
        response = super().file_response(*args, **kwargs)
        response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
        return response


app.mount('/assets', ForeverFiles(directory='dist/assets'))


# The same for everyone. The browser keeps it for 1 minute, the CDN for 10.
@app.get('/api/menu')
def menu(response: Response):
    response.headers['Cache-Control'] = 'public, max-age=60, s-maxage=600'
    return [{'name': 'Mug', 'price': 12}]


# Private to one person, so nobody may keep a copy
@app.get('/api/me')
def me(response: Response):
    response.headers['Cache-Control'] = 'no-store'
    return {'name': 'Asha'}
