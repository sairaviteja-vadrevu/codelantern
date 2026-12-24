import json
import logging
import time

from fastapi import FastAPI, Request
from prometheus_client import Histogram, make_asgi_app

logging.basicConfig(level=logging.INFO, format='%(message)s')
log = logging.getLogger('app')

duration = Histogram(
    'http_request_seconds', 'How long requests take',
    ['method', 'route', 'status'],
    buckets=[0.01, 0.05, 0.1, 0.3, 1, 3],
)

app = FastAPI()
# Prometheus collects the numbers from here. Keep this off the public internet.
app.mount('/metrics', make_asgi_app())


@app.middleware('http')
async def watch(request: Request, call_next):
    start = time.perf_counter()
    status = 500  # if the code below crashes, this is what people see
    try:
        response = await call_next(request)
        status = response.status_code
        return response
    finally:
        seconds = time.perf_counter() - start
        # Use the pattern, /users/{user_id}, not the real address with every id
        route = getattr(request.scope.get('route'), 'path', 'unknown')
        labels = {'method': request.method, 'route': route, 'status': status}
        duration.labels(**labels).observe(seconds)
        log.info(json.dumps({**labels, 'seconds': round(seconds, 4)}))


@app.get('/users/{user_id}')
def get_user(user_id: int):
    return {'id': user_id}
