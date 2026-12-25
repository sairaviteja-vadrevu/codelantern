import threading
from queue import Queue


def run_all(jobs, do, workers=3):
    todo = Queue(maxsize=100)  # full? then `put` waits, and memory stays small
    done, failed = [], []

    def work():
        while (job := todo.get()) is not None:
            try:
                done.append(do(job))
            except Exception as error:
                failed.append((job, error))  # one bad job must not end the worker

    threads = [threading.Thread(target=work) for _ in range(workers)]
    for t in threads:
        t.start()
    for job in jobs:
        todo.put(job)
    for _ in threads:
        todo.put(None)  # one "go home" for each worker
    for t in threads:
        t.join()
    return done, failed
