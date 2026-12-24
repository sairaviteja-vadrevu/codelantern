# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Assumed from the owner's sibling projects: React, Vite, TypeScript. Plain CSS, no backend. Progress lives in localStorage.

## Users
Developers only, from beginners to people preparing for interviews. It is not a children's site. The owner's test is about the explanation: say every concept as you would to a five-year-old.

## Product Purpose
Become one place where developers learn an idea, use it in real code and explain it in an interview. Today it covers systems (networking, DNS, HTTPS, VPS, SSH, deployment, databases, caching, scaling, system design) by letting people run and break small machines, one action at a time. Success is a reader who can explain each idea in their own words.

## Positioning
One idea carried all the way through: understand it, play with it, use it in frontend and backend code, then answer the interview question about it.

## Capabilities and Constraints
- Thirty-nine topics in nine groups, in the order they are best learned (`groups` in `src/data/stories.ts`). The owner's aim: W3Schools and GeeksforGeeks combined, but simpler.
- Every topic is one page (`/story/...`): what it is and why you need it, one chapter of the story, the same pictures beside the real request, command or code (`src/data/real.ts`), full code or problems, a quiz (`src/data/quizzes.ts` holds those for topics without a machine), and interview questions. A menu of all topics stays beside it.
- The chapters make five mysteries, "the missing stars", "the knocking in the walls", "the dots under the picture", "the bowl too many" and "the half map", at Moonwell, a hidden school of magic. People only, no animal characters. The school, people and magic are our own: never borrow names, places or details from existing books or films. Each page is one picture, a line or two, and one thing to tap.
- My skills (`/me`): 39 skills in eight groups, three true-or-not statements each (`src/data/skills.ts`). A skill is a star: bright means you can explain it and build it, half lit means you have started. It suggests three topics, writes a short introduction, and turns the reader's own work into interview stories in four questions. Everything stays in the browser.
- Practice (`/deeper`): interview practice one question at a time (`/interview`), coding problems, and a printable cheat sheet (`/cheatsheet`). Twenty questions for a database lead into the last group. The path comes first, then six choices, and never a second list of topics. A question put off comes back the next day.
- There is one kind of lesson page. Ten topics also have a machine with one task per step, and their words and commands folded away below it.
- The reader chooses if topics start with the story or the code, and the site remembers. The Backend tab comes first in code examples.
- Progress can be downloaded and restored on My skills.
- Algorithms: two pointers, sliding window, binary search, graphs, heaps, dynamic programming and backtracking, each with animations made by running the real code, a guess-the-move mode, three to five original problems (29 in all) that run on the page in Python or JavaScript, and interview questions.
- Python (FastAPI, psycopg, redis) is the main backend language. Every backend example, coding answer and short snippet opens in Python, with Node.js one switch away and remembered everywhere. Frontend examples are JavaScript.
- The backend path (`/path`): 66 stops in four parts, about a year at 8 to 10 hours a week. It shows one next thing, ticks off what is finished anywhere on the site, and offers to skip topics the reader is strong in. Skipped stops can come back. It is called “My path” everywhere, and is always in the top menu.
- One guided project at `/project`: a link shortener in Python, nine steps from an empty folder to a server. Every step works, is tested, and has one main button.
- Ask a database: five topics (SQL joins, grouping, indexes, MongoDB, MongoDB aggregation) with a free box and four questions each, run on the page. PostgreSQL is real, MongoDB is a small stand-in, and the page says so.
- Planned, not built: problems for hash maps, stacks and trees, accounts.
- Twelve problems, named by symptom, each on its best topic page. Words are found through search.
- Simulators use simplified round numbers and say so. Never present them as benchmarks.
- The SSH terminal is simulated. It never connects anywhere.

## Brand Commitments
- Visual direction chosen by the owner: "Friendly blocks", a softer neubrutalism, with interaction and animation on par with designed-to-scale, learnsystem.design and SimuVeda.
- Name: "Codelantern", chosen by the owner. The logo is a lit lantern between two code brackets. It was called "Ten Hops" before: the folder, the package names and the localStorage keys keep that name, so saved progress still works.

## Evidence on Hand
No users, testimonials or metrics exist. Do not invent any.

## Product Principles
0. One thing to do per screen. No rows of buttons.
1. Plain words first, then the proper term.
2. Every idea gets something to touch.
3. Breaking things is the lesson, not a mistake.
4. Say what a technique costs, not only what it fixes.

## Accessibility & Inclusion
Keyboard reachable, reduced motion respected, colour never the only signal, usable at 360px wide.
