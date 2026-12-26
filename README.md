# Codelantern

For developers: hard ideas told as one simple picture story at a school of magic. Fifty-four topics, one page each: what it is, the story, the same story with the real code, full code, a quiz and interview questions. Ten topics also have a small machine to try, step by step, and eight show a real problem with and without the fix. "Practice" has two guided projects, a skills check, interview questions one at a time, coding problems and a cheat sheet.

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

## The installed app

`public/app.webmanifest` and the icons make the site installable, and `/install` explains how. `src/sw.js` keeps the site on the reader's device. The `offline` plugin in `vite.config.ts` fills in the list of built files and a version, and writes `dist/sw.js`. Lessons are saved on the first visit; Python and PostgreSQL (about 20 MB to download) when they are first used, or from `/install`. After a deploy, readers see "A new version is ready" and choose when to switch.

It is off in `npm run dev`. `npm run preview` does use it, so a page there may be the saved one: press "Use it now", or clear the site data. To take the offline part away for good, do not just delete `sw.js`: publish one that unregisters itself, or devices keep the old site.

The login topics are tested with real attacks in `examples/test/security.test.js`. Google itself is never asked: the test has a small stand-in that checks the code, the secret and PKCE. `src/ui/Badge.tsx` reads a JWT in the browser and sends it nowhere.

## A topic page

`src/pages/StoryPage.tsx` has three tabs: Story, Code and Quiz. Each shows only its own part. The address keeps the open tab (`#story`, `#code`, `#quiz`), and a link to a smaller part, such as `#play` or one problem, opens the right tab. When you add a part, add its id to `inTab`. Story or Code is remembered as the tab to start with.

## The backend path

`/path` leads through topics, database questions, coding problems, the project and interview questions in one order. The order is in `src/data/path.ts`. A test checks that every stop exists and that nothing is asked before it is explained. What counts as finished comes from the reader's saved progress.

Pages opened from the path carry their stop in the address, as `?on=topic-git`. `src/ui/OnPath.tsx` reads it and shows the next stop instead of the next chapter. Without it, a page behaves as part of Learn. A new kind of page on the path needs `PathCrumb` and `PathTurn`, and `useKeep` around links that belong to the same stop.

## The guided projects

`/project` builds a link shortener in Python in nine steps. Each folder in `examples/shortener/` holds only the files that are new or changed in that step, and `src/data/project.ts` holds the text. The tests put the folders on top of each other and run the project's own tests after every step. From step 3 on they need a real PostgreSQL and Redis, and are skipped without them:

```bash
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=links_test postgres:18
docker run -d -p 6379:6379 redis:8
export TEST_DATABASE_URL=postgresql://postgres:dev@localhost:5432/links_test TEST_REDIS_URL=redis://localhost:6379/1
examples/.venv/bin/python examples/test/databases.py
npm run test:examples
```

Not run by any test: building the Docker images, Caddy, and the GitHub Actions workflows.

The second project, "Ask my documents", works the same way: `examples/documents/`, `src/data/documents.ts`, and `src/data/projects.ts` for both. Slugs of steps must be unique across the two. Its tests need no real database: they use PGlite with pgvector. To run them on a real one, which the test of twenty questions at once deserves:

```bash
docker run -d -p 5433:5432 -e POSTGRES_PASSWORD=dev pgvector/pgvector:pg18
TEST_VECTOR_DATABASE_URL=postgresql://postgres:dev@localhost:5433/postgres npm run test:examples
```

The model and the embeddings are pretend in those tests, and `examples/test/python/documents_check.py` runs the two `model.py` files against a stand-in. Not run by any test: Claude itself, the embedding model, and the Docker images.

## Code that runs in the browser

### SQL and MongoDB

The AI topics have three things that run in the browser: `src/ui/Tokens.tsx` cuts text with [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) (about 1 MB compressed, loaded when somebody types), the vector questions use pgvector inside PGlite, and the problems are in `src/data/fixes.ts`. The examples that call Claude or Ollama are tested against a stand-in in `examples/test/python/ai_check.py`, so the tests cost nothing. To run one for real: `ant auth login   # or set ANTHROPIC_API_KEY`, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart

The SQL topics run real PostgreSQL in the browser with [PGlite](https://pglite.dev), about 16 MB (5.5 MB compressed), loaded when somebody writes or runs a query. The MongoDB topics use [mingo](https://github.com/kofrasa/mingo), which knows MongoDB's query language but is not a database. `src/ui/ask-sql.ts` and `src/ui/ask-mongo.ts` compare the reader's result with the solution's, on two sets of data, so an answer written by hand is found out. Every run starts with fresh data and is stopped after 5 seconds. The tests run each solution, and some likely mistakes. No real MongoDB server was used: Python runs on mongomock, Node.js on a stand-in.

### Python

The coding problems run in Python with [Pyodide](https://pyodide.org), served from this site at `/python/<version>/` by a small plugin in `vite.config.ts`. It is about 13 MB, so it is only loaded when somebody writes or runs a Python answer. `src/ui/runner.py` checks the answers, and the tests run it in normal Python and in Pyodide. To update, change the `pyodide` version in `package.json`.
