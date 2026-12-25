import asyncio


async def run_limited(jobs, most):
    """jobs are functions that start the work. Answers keep their order."""
    answers = [None] * len(jobs)
    todo = iter(enumerate(jobs))

    async def worker():
        for i, job in todo:  # all workers take from the same list
            answers[i] = await job()

    async with asyncio.TaskGroup() as group:  # waits for all of them
        for _ in range(min(most, len(jobs))):
            group.create_task(worker())
    return answers
