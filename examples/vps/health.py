import os
import shutil
import time

from fastapi import FastAPI, Response

app = FastAPI()
started = time.monotonic()


@app.get('/health')
def health(response: Response):
    disk = shutil.disk_usage('/')
    report = {
        # Average number of programs wanting the CPU, for each core you have
        'cpu': round(os.getloadavg()[0] / os.cpu_count(), 2),
        'diskUsed': round(100 * (disk.total - disk.free) / disk.total),
        'upForMinutes': round((time.monotonic() - started) / 60),
    }

    # A full disk stops databases and logs, so complain early
    ok = report['diskUsed'] < 90
    response.status_code = 200 if ok else 503
    return {'ok': ok, **report}
