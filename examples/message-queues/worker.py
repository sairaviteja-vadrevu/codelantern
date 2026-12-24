import logging
import threading

from jobs import done, failed, take


# One function for each kind of job. A job can come twice,
# so each function must be safe to run twice.
def work(handlers, stop=None):
    stop = stop or threading.Event()
    while not stop.is_set():
        job = take()
        if not job:
            stop.wait(0.5)  # nothing to do, look again soon
            continue
        try:
            handlers[job['kind']](job['data'], job['id'])
            done(job)
        except Exception as err:
            logging.exception('Job %s, try %s', job['id'], job['tries'])
            failed(job, err)
