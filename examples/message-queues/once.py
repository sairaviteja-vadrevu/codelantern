from concurrent.futures import Future
from threading import Lock


# The queue may bring the same job twice. This makes sure
# that the work happens once for each id.
def once(work):
    seen, lock = {}, Lock()

    def run(job_id, *args):
        with lock:  # only one thread at a time may look and write
            first = job_id not in seen
            if first:
                seen[job_id] = Future()
            result = seen[job_id]
        if first:
            try:
                result.set_result(work(*args))
            except Exception as err:
                del seen[job_id]  # it failed: allow another try
                result.set_exception(err)
        return result.result()  # the second caller gets the same answer
    return run
