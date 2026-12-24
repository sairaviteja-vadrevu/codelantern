import secrets

from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# The page is on shop.example and this API is on api.shop.example.
# To a browser those are different origins, so say who may read the replies.
app.add_middleware(
    CORSMiddleware,
    allow_origins=['https://shop.example'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


# Tells browsers to always come back over HTTPS, for one year
@app.middleware('http')
async def safer_headers(request, call_next):
    response = await call_next(request)
    response.headers['Strict-Transport-Security'] = 'max-age=31536000'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response


@app.post('/login')
def login(response: Response):
    # Check the password here first, then:
    response.set_cookie(
        'session', secrets.token_urlsafe(32),
        httponly=True,  # scripts on the page cannot read it
        secure=True,  # only ever sent over HTTPS
        samesite='lax',  # not sent along with requests from other sites
        max_age=7 * 24 * 60 * 60,  # one week
    )
    return {'ok': True}
