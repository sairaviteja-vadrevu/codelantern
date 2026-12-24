# Codelantern

For developers: hard ideas told as one simple picture story at a school of magic. Thirty-nine topics, one page each: what it is, the story, the same story with the real code, full code, a quiz and interview questions. Ten topics also have a small machine to try, step by step, and eight show a real problem with and without the fix. "Practice" has five things: a guided project, a skills check, interview questions one at a time, coding problems and a cheat sheet.

```bash
npm install
npm run dev      # develop
npm run build    # type-check and build to dist/
npm run preview  # serve the build
```

React, Vite, TypeScript and plain CSS. No backend: progress is kept in localStorage. Hosted on Netlify: `netlify.toml` has the build settings, and `public/_redirects` sends every address to the app.

| Path | What it holds |
|---|---|
| `src/data/hops.ts` | The ten machines: steps, words, commands and quiz questions |
| `src/data/patterns.ts` | Twelve problems with and without the fix, each shown on its `topic` page |
| `src/labs/` | The machines, shown by `src/ui/Play.tsx`; `kit.tsx` holds the shared parts |
| `src/ui/` | Labs parts, diagrams, search, quiz |
| `src/styles.css` | Colours, type and shared components |
| `src/store.ts` | Everything kept in the browser, and the backup file |
| `src/pages/Moved.tsx` | Sends old addresses (`/hop/`, `/patterns/`, `/glossary`) to the right topic |
| `src/data/queries.ts` | The practice school (tables and documents) and the 20 questions about it |
| `src/data/quizzes.ts` | Quiz questions for topics without a machine |
| `src/data/skills.ts` | The skills check, and the words that find skills in a work story |
| `src/data/build/` | Real-code examples and interview questions, per chapter |
| `src/data/stories.ts` | The topic menu, and the tale: every page, what is said and what to tap. `src/ui/cast.tsx` has the drawings, `src/ui/Tale.tsx` plays them |
| `src/data/real.ts` | What really happens on each page of the tale: the request, command or code beside each picture |
| `src/data/algorithms/` | Algorithm lessons. `traces.ts` makes the animations, `problems.ts` holds the problems and their test cases |
| `examples/` | The code shown in lessons, with tests |

The site imports its code samples straight from `examples/`, so edit them there and run `npm run test:examples` (run `npm install` in `examples` first). The tests use small stand-ins for Redis, PostgreSQL and an SSH server. Nothing runs the Nginx, systemd, Docker or GitHub Actions files or `vps/setup.sh`; at most their syntax is checked, and the lessons say so. Set `REDIS_URL` to run them against a real one.

Every backend lesson is shown in Python first, with Node.js behind a switch. The Python files sit beside the Node.js ones, and `src/data/build/python.ts` holds the text that differs. To test them, make a Python environment once. Without it, those tests are skipped:

```bash
cd examples && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
```

To add an algorithm problem, add it to `problems.ts` and put a solution with the same name in `examples/algorithms/problems/`. The tests then check it. Readers' code runs in a Web Worker (`src/ui/runner.worker.ts`) and is stopped after 3 seconds.

Every step in `hops.ts` has one task (`do`). The machine for that step shows only what the task needs and calls `done()` when it is finished.

## The backend path

`/path` leads through topics, database questions, coding problems, the project and interview questions in one order. The order is in `src/data/path.ts`. A test checks that every stop exists and that nothing is asked before it is explained. What counts as finished comes from the reader's saved progress.

## The guided project

`/project` builds a link shortener in Python in nine steps. Each folder in `examples/shortener/` holds only the files that are new or changed in that step, and `src/data/project.ts` holds the text. The tests put the folders on top of each other and run the project's own tests after every step. From step 3 on they need a real PostgreSQL and Redis, and are skipped without them:

```bash
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=links_test postgres:18
docker run -d -p 6379:6379 redis:8
export TEST_DATABASE_URL=postgresql://postgres:dev@localhost:5432/links_test TEST_REDIS_URL=redis://localhost:6379/1
examples/.venv/bin/python examples/test/databases.py
npm run test:examples
```

Not run by any test: building the Docker images, Caddy, and the GitHub Actions workflows.

## Code that runs in the browser

### SQL and MongoDB

The SQL topics run real PostgreSQL in the browser with [PGlite](https://pglite.dev), about 16 MB (5.5 MB compressed), loaded when somebody writes or runs a query. The MongoDB topics use [mingo](https://github.com/kofrasa/mingo), which knows MongoDB's query language but is not a database. `src/ui/ask-sql.ts` and `src/ui/ask-mongo.ts` compare the reader's result with the solution's, on two sets of data, so an answer written by hand is found out. Every run starts with fresh data and is stopped after 5 seconds. The tests run each solution, and some likely mistakes. No real MongoDB server was used: Python runs on mongomock, Node.js on a stand-in.

### Python

The coding problems run in Python with [Pyodide](https://pyodide.org), served from this site at `/python/<version>/` by a small plugin in `vite.config.ts`. It is about 13 MB, so it is only loaded when somebody writes or runs a Python answer. `src/ui/runner.py` checks the answers, and the tests run it in normal Python and in Pyodide. To update, change the `pyodide` version in `package.json`.
