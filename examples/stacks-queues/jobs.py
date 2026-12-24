import logging
import queue
import threading


# Do slow jobs one after another, oldest first.
class Jobs:
    def __init__(self, work):
        self.work = work
        self.waiting = queue.Queue()
        # A second thread does the work, so the app can go on answering
        threading.Thread(target=self._run, daemon=True).start()

    def add(self, job):
        self.waiting.put(job)  # join at the back

    def _run(self):
        while True:
            job = self.waiting.get()  # leave from the front, or wait here
            try:
                self.work(job)
            except Exception:
                logging.exception('Job failed: %s', job)  # the rest carry on
            finally:
                self.waiting.task_done()
