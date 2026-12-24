# Ten Hops

For developers: hard ideas told as one simple picture story at a school of magic. Thirty topics, one page each: what it is, the story, the same story with the real code, full code, a quiz and interview questions. "Practice" adds interview questions one at a time, coding problems, a cheat sheet, and ten lessons with machines to break and full code to copy.

```bash
npm install
npm run dev      # develop
npm run build    # type-check and build to dist/
npm run preview  # serve the build
```

React, Vite, TypeScript and plain CSS. No backend: progress is kept in localStorage. Hosted on Netlify: `netlify.toml` has the build settings, and `public/_redirects` sends every address to the app.

| Path | What it holds |
|---|---|
| `src/data/hops.ts` | Every lesson, term, command and quiz question |
| `src/data/patterns.ts` | The pattern finder and its diagrams |
| `src/labs/` | One machine per hop; `kit.tsx` holds the shared parts |
| `src/ui/` | Labs parts, diagrams, search, quiz |
| `src/styles.css` | Colours, type and shared components |

| `src/data/quizzes.ts` | Quiz questions for topics without a machine |
| `src/data/skills.ts` | The skills check, and the words that find skills in a work story |
| `src/data/build/` | Real-code examples and interview questions, per chapter |
| `src/data/stories.ts` | The topic menu, and the tale: every page, what is said and what to tap. `src/ui/cast.tsx` has the drawings, `src/ui/Tale.tsx` plays them |
| `src/data/real.ts` | What really happens on each page of the tale: the request, command or code beside each picture |
| `src/data/algorithms/` | Algorithm lessons. `traces.ts` makes the animations, `problems.ts` holds the problems and their test cases |
| `examples/` | The code shown in lessons, with tests |

The site imports its code samples straight from `examples/`, so edit them there and run `npm run test:examples` (run `npm install` in `examples` first). The tests use small stand-ins for Redis, PostgreSQL and an SSH server. Nothing runs the Nginx, systemd, Docker or GitHub Actions files or `vps/setup.sh`; at most their syntax is checked, and the lessons say so. Set `REDIS_URL` to run them against a real one.

To add an algorithm problem, add it to `problems.ts` and put a solution with the same name in `examples/algorithms/problems/`. The tests then check it. Readers' code runs in a Web Worker (`src/ui/runner.worker.ts`) and is stopped after 3 seconds.

Every step in `hops.ts` has one task (`do`). The machine for that step shows only what the task needs and calls `done()` when it is finished.
