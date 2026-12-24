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
- Thirty topics in seven groups, in the order they are best learned (`groups` in `src/data/stories.ts`). The owner's aim: W3Schools and GeeksforGeeks combined, but simpler.
- Every topic is one page (`/story/...`): what it is and why you need it, one chapter of the story, the same pictures beside the real request, command or code (`src/data/real.ts`), full code or problems, a quiz (`src/data/quizzes.ts` holds those for topics without a machine), and interview questions. A menu of all topics stays beside it.
- The chapters make three mysteries, "the missing stars", "the knocking in the walls" and "the dots under the picture", at Moonwell, a hidden school of magic. People only, no animal characters. The school, people and magic are our own: never borrow names, places or details from existing books or films. Each page is one picture, a line or two, and one thing to tap.
- My skills (`/me`): 30 skills in seven groups, three true-or-not statements each (`src/data/skills.ts`). A skill is a star: bright means you can explain it and build it, half lit means you have started. It suggests three topics, writes a short introduction, and turns the reader's own work into interview stories in four questions. Everything stays in the browser.
- Practice (`/deeper`): interview practice one question at a time (`/interview`), coding problems, a printable cheat sheet (`/cheatsheet`), and the ten lessons with machines and full code. Lessons show one part at a time.
- Ten chapters ("hops"), each with a stepped story, a machine with one task per step, related terms and a quiz.
- All ten chapters have real code to copy and five interview questions each.
- Algorithms: two pointers, sliding window and binary search, each with animations made by running the real code, a guess-the-move mode, three original problems with an in-page JavaScript runner, and interview questions.
- Python (FastAPI, psycopg, redis) is the main backend language. Every backend example, coding answer and short snippet opens in Python, with Node.js one switch away and remembered everywhere. Frontend examples and the coding problems that run in the browser are JavaScript.
- One guided project at `/project`: a link shortener in Python, nine steps from an empty folder to a server. Every step works, is tested, and has one main button.
- Planned, not built: a guided project (link shortener), more algorithm patterns, wider interview prep, learning paths and accounts.
- A pattern finder organised by symptom, and a searchable glossary.
- Simulators use simplified round numbers and say so. Never present them as benchmarks.
- The SSH terminal is simulated. It never connects anywhere.

## Brand Commitments
- Visual direction chosen by the owner: "Friendly blocks", a softer neubrutalism, with interaction and animation on par with designed-to-scale, learnsystem.design and SimuVeda.
- Name "Ten Hops" was chosen by Claude and is open to change.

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
