/** Code and questions for the group “Working with AI”. The calls to Claude and Ollama are tested against a small stand-in, and the lessons say so. */
import nextWord from '../../../examples/llms/next_word.py?raw'
import askPy from '../../../examples/llms/ask.py?raw'
import local from '../../../examples/llms/local.py?raw'
import apiPy from '../../../examples/llms/main.py?raw'
import pieces from '../../../examples/tokens/pieces.py?raw'
import count from '../../../examples/tokens/count.py?raw'
import chat from '../../../examples/tokens/chat.py?raw'
import embed from '../../../examples/embeddings/embed.py?raw'
import closest from '../../../examples/embeddings/closest.py?raw'
import topK from '../../../examples/embeddings/top_k.py?raw'
import booksSql from '../../../examples/vector-databases/books.sql?raw'
import books from '../../../examples/vector-databases/books.py?raw'
import chunks from '../../../examples/rag/chunks.py?raw'
import rag from '../../../examples/rag/rag.py?raw'
import agent from '../../../examples/ai-agents/agent.py?raw'
import ticket from '../../../examples/ai-agents/ticket.py?raw'
import evals from '../../../examples/ai-testing/evals.py?raw'
import costs from '../../../examples/ai-testing/costs.py?raw'
import type { Extra } from './types'

const only = 'py' as const
const run = (file: string, does: string) => ({ cmd: `python3 ${file}`, does })
const venv = { cmd: 'python3 -m venv .venv && source .venv/bin/activate', does: 'Give this project its own packages' }
const key = { cmd: 'ant auth login', does: 'Sign in once, with the ant tool from platform.claude.com. Or set ANTHROPIC_API_KEY to a key of yours' }
const claude = [venv, { cmd: 'pip install anthropic', does: 'Add the package for Claude' }, key]
const mini = { cmd: 'ollama pull all-minilm', does: 'Get a small free model, about 46 MB. It needs Ollama from ollama.com' }
const stand = 'Tested against a small stand-in for Claude, so no real answer was paid for. Each real call costs a little money.'

export const ai: Record<string, Extra> = {
  llm: {
    examples: [
      {
        id: 'tiny', tab: 'The idea', title: 'A language model in 20 lines',
        when: 'Read this first. It has the same job as a large model: which word comes next?',
        packages: [], only, check: 'Tested with Python 3.14. It needs no packages.', setup: [run('next_word.py', 'Let it write three sentences')], files: [{ name: 'next_word.py', code: nextWord }],
        notes: ['Learning is only counting here: which word came after which?', '`random.choices` throws dice. Likely words come more often, but not always.', 'It can write “the moon is old”, which nobody ever told it. That is how something new comes about, and also something wrong.'],
        mistake: 'Thinking that a large model has a list of facts inside. It also has only learned what fits together, but from far more text and far more words before.',
      },
      {
        id: 'ask', tab: 'Ask Claude', title: 'Ask a question, and see the answer grow',
        when: 'Use this for a script or a tool on your own computer.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('ask.py', 'Ask what a load balancer does')], files: [{ name: 'ask.py', code: askPy }],
        notes: ['`system` holds your rules. `messages` holds the talk.', 'With `stream` the first words come after a moment. Without it, you look at nothing until all is written.', 'Look at `stop_reason`. It tells you if the answer is whole, cut off, or if the model did not want to.', 'The package tries again by itself when the network fails or the server is busy.'],
        mistake: 'Writing the key into the code. It ends up in git, and then in the hands of others. Let the package find it.',
      },
      {
        id: 'api', tab: 'Backend', title: 'Your own address for the page to ask',
        when: 'Use this as soon as a website is involved. The page asks your server, and your server asks Claude.',
        packages: ['fastapi', 'uvicorn', 'anthropic'], only, check: stand, setup: [venv, { cmd: 'pip install fastapi uvicorn anthropic', does: 'Add FastAPI, its server and the package for Claude' }, key, { cmd: 'uvicorn main:app --reload', does: 'Start it, then open localhost:8000/docs' }], files: [{ name: 'main.py', code: apiPy }],
        notes: ['The key stays on the server. The browser never sees it.', 'A question may have 2,000 letters at most, and an answer 2,000 tokens. So nobody can run up a huge bill with one call.', 'The visitor gets a friendly sentence when something fails, and you get the real reason.'],
        mistake: 'Putting this online without a login and a rate limit. Then strangers use your money.',
        more: { to: '/story/rate-limiting', label: 'See Rate limiting' },
      },
      {
        id: 'local', tab: 'Free', title: 'A free model on your own computer',
        when: 'Use this to learn and to try things, or when nothing may leave your computer.',
        packages: ['httpx'], only, check: 'Tested against a stand-in, and once for real with the model qwen3.', setup: [{ cmd: 'ollama pull qwen3', does: 'Get the model, about 5 GB. It needs Ollama from ollama.com' }, venv, { cmd: 'pip install httpx', does: 'Add an HTTP client' }, run('local.py', 'Ask it something')], files: [{ name: 'local.py', code: local }],
        notes: ['Ollama runs the model, and gives it an address on your computer.', 'The answer comes in many small lines of JSON, one for each piece.', 'A small model knows less and makes more mistakes. For learning, that is even useful.'],
        mistake: 'Choosing a model that is bigger than your memory. Then it gets extremely slow. Start with a small one.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'How does a large language model work, in simple words?', answer: ['It was trained on a huge amount of text, and learned **which piece of text is likely to come next**. It writes one token, adds it to the text, and guesses again.', 'After that, people trained it further to follow instructions and be helpful. But the core stays the same: it predicts, it does not look things up.'], checking: 'That you can explain it without magic.', trap: 'Saying that it searches the internet or a database.', next: 'So how can it know today’s news? Only if you give it the text, or a tool to search with.' },
      { kind: 'Backend', q: 'Why does a model make things up, and what can you do about it?', answer: ['It writes what is **likely**, and a wrong name can be very likely. It has no inner sign that says “this is a fact”.', 'I give it the facts in the prompt, ask for the source, and allow it to say “I do not know”. For important things, code or a person checks the answer. That makes it rarer. It never becomes zero.'], checking: 'That you do not promise to solve it with one good prompt.', trap: 'Saying that a bigger model solves it.', next: 'How would you measure it? With an exam of questions whose answers you know.' },
      { kind: 'Design', q: 'A website should answer questions with an LLM. How do you connect the two?', answer: ['The page talks to **my server**, and only the server holds the key. It checks the login, limits the number and length of questions, and streams the answer back.', 'I set a time limit and show something useful when the model does not answer. And I write down tokens and time for each call, so I see the price.'], checking: 'That the key never reaches the browser.', trap: 'Calling the model from React, with the key in an environment variable. It is still in the bundle.', next: 'What if the model is down? Show a clear message, or fall back to a normal search.' },
      { kind: 'Backend', q: 'The same prompt gives different answers. Why, and how do you live with it?', answer: ['The model picks the next piece **by chance**, weighted by how likely it is. One other word early on, and the rest takes another way.', 'So my code must not depend on the exact words. If I need data, I ask for a fixed form, such as JSON with a schema, and check it. And I test with several questions, not with one.'], checking: 'That you build around it.', trap: 'Promising that a setting such as temperature 0 makes it always equal. Some models do not even offer it any more.', next: 'What do you do when the JSON is cut off? Look at `stop_reason`, and do not use half an answer.' },
    ],
  },
  tokens: {
    examples: [
      {
        id: 'pieces', tab: 'The idea', title: 'Build a small tokenizer',
        when: 'Read this to see where the pieces come from. The idea is called **byte pair encoding**.',
        packages: [], only, check: 'Tested with Python 3.14. It needs no packages.', setup: [run('pieces.py', 'Learn eight pairs, and cut two words')], files: [{ name: 'pieces.py', code: pieces }],
        notes: ['It starts with single letters, and glues the most common pair. Then it looks again.', 'After a few rounds, “slow” is one piece, because it came up so often.', '“lantern” stays in letters. The small text never had it, so nothing was learned for it.'],
        mistake: 'Asking a model to count the letters in a word, and trusting the answer. It sees pieces, not letters.',
      },
      {
        id: 'count', tab: 'Count', title: 'What will this cost?',
        when: 'Use this before you send a whole file, or before you do something ten thousand times.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('count.py notes.txt', 'Count the tokens of a file of yours')], files: [{ name: 'count.py', code: count }],
        notes: ['The counting asks the model’s own tokenizer, so it fits.', 'What the model writes costs more than what it reads, here five times as much.', 'The prices are from December 2026. They change, so look at the price page.'],
        mistake: 'Counting with `tiktoken` for Claude. That is the tokenizer of another company, and its number is too low.',
      },
      {
        id: 'chat', tab: 'Chat', title: 'A chat that forgets politely',
        when: 'Use this whenever a talk has more than one question.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('chat.py', 'Talk to it')], files: [{ name: 'chat.py', code: chat }],
        notes: ['The list `messages` is the whole memory. The model itself has none.', 'Each new question sends everything again. So a talk of 50 questions costs far more than 50 single ones.', 'When it gets too long, the oldest question goes, together with its answer.'],
        mistake: 'Cutting away the rules with the oldest messages. Put them into `system`, and they always go along.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is a token, and why should a developer care?', answer: ['A token is a **small piece of text**, often a word or a part of one. Models read, write and count in tokens.', 'I care for three reasons: I pay for each one, each written one takes time, and only so many fit into the context window.'], checking: 'That you link it to price, speed and limits.', trap: 'Saying that a token is a word.', next: 'Is it equal in all languages? No. Languages that were rare in the training text often need more tokens for the same sentence.' },
      { kind: 'Backend', q: 'How does a chatbot remember what I said before?', answer: ['The model does not. **My code keeps the messages** and sends them all again with each question.', 'So I save the talk in a database, and load it when the person comes back. When it gets too long, I leave out old messages or replace them with a short summary.'], checking: 'That you know that each call starts from nothing.', trap: 'Saying that the model learns from the chat.', next: 'How do you keep important facts for ever? Save them on their own, and put them into the system prompt.' },
      { kind: 'Backend', q: 'Your bill for the model doubled this month. Where do you look?', answer: ['First at the **tokens per call**, split into sent and received, and at the number of calls. Usually something got longer: the history, the number of documents, or a tool that brings back too much.', 'Then I send less, reuse the equal beginning with prompt caching, and take a cheaper model for simple jobs. After each step, I run my exam to see that the answers are still good.'], checking: 'That you measure first.', trap: 'Changing to the cheapest model at once, without checking the quality.', next: 'And if many people ask the same thing? Then a normal cache can hold the whole answer.' },
      { kind: 'Design', q: 'A model can read a million tokens. Why not send it all our documents each time?', answer: ['Because I pay and wait for all of them, **with every question**. And in a huge pile, the model finds a small detail less surely.', 'If the documents are few and the same each time, sending them with caching can be fine and simple. If they are many, I first search for the right parts.'], checking: 'That you compare the two, and do not follow a fashion.', trap: 'Saying that large windows made searching useless.', next: 'Where is the border? I would try both on my own questions, and compare score, price and time.' },
    ],
  },
  embeddings: {
    examples: [
      {
        id: 'closest', tab: 'Search', title: 'Find the help page, even with other words',
        when: 'Use this when people search in their own words: help pages, products, notes.',
        packages: ['httpx'], only, check: 'Tested against a stand-in with simple numbers. The model itself was not run.', setup: [mini, venv, { cmd: 'pip install httpx', does: 'Add an HTTP client' }, run('closest.py', 'Ask for help with logging in')], files: [{ name: 'closest.py', code: closest }, { name: 'embed.py', code: embed }],
        notes: ['The question and the texts go through the same model. Otherwise the numbers cannot be compared.', 'One call for many texts is much quicker than one call for each.', 'The score only says which is closer. There is no fixed number from which on something is “right”. Look at your own examples.'],
        mistake: 'Making the numbers of all texts again for each question. Make them once, and save them.',
        more: { to: '/story/vector-databases', label: 'See Vector databases' },
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is an embedding?', answer: ['A **list of numbers** that stands for the meaning of a text. A model makes it, and texts with a close meaning get lists that point in nearly the same direction.', 'One number alone means nothing that we could name. Only comparing two lists is useful.'], checking: 'That you say what it is good for.', trap: 'Saying that it is a kind of compression, from which you get the text back.', next: 'What else is it used for? Finding doubles, sorting texts into groups, recommending things.' },
      { kind: 'Backend', q: 'When is a normal text search better than a search by meaning?', answer: ['For **exact things**: names, order numbers, error codes, words in quotes. There, the letters count, and a vector is vague.', 'A search by meaning is better when people do not know the right word. In real systems I often run both, and mix the two lists. That is called **hybrid search**.'], checking: 'That you do not use the new thing for everything.', trap: 'Replacing the old search completely.', next: 'How do you mix them? A simple way is by place in each list: reciprocal rank fusion.' },
      { kind: 'Coding', q: 'Find the k closest vectors to a question, out of a long list.', answer: ['I compute the closeness to each one, and keep only the best `k` in a **heap**. That is `n log k`, and not `n log n` as with sorting everything.', 'If all vectors have length 1, the product alone is enough. In real code I would do it with NumPy, or let the database do it.'], code: { name: 'top_k.py', code: topK }, checking: 'That you do not sort a million scores to get five.', trap: 'Mixing up closeness and distance. For one, big is good, for the other, small.', next: 'And with a hundred million vectors? Then an index that finds nearly the best, such as HNSW.' },
      { kind: 'Design', q: 'You want to change to a new embedding model. How do you do it without a break?', answer: ['The numbers of two models **cannot be compared**. So I add a second column, and fill it in the background, bit by bit.', 'New texts get both. When all are done, I compare both searches on my test questions, and then switch the search over. The old column goes last.'], checking: 'That you know that everything must be made again.', trap: 'Using the new model only for new texts, in the same column.', next: 'How do you know which model made a row? Save the name of the model with it.' },
    ],
  },
  'vector-databases': {
    examples: [
      {
        id: 'books', tab: 'PostgreSQL', title: 'Search by meaning in PostgreSQL',
        when: 'Use this first, if you already have PostgreSQL. Your texts, their numbers and your rules stay together.',
        packages: ['psycopg', 'psycopg-pool', 'httpx'], only, check: 'Tested with pgvector in a small PostgreSQL. The numbers came from a stand-in.',
        setup: [
          { cmd: 'docker run -d --name books -e POSTGRES_PASSWORD=dev -p 5432:5432 pgvector/pgvector:pg18', does: 'Start a PostgreSQL with pgvector' },
          { cmd: 'docker exec -i books psql -U postgres < books.sql', does: 'Make the table and the index' }, mini, venv,
          { cmd: 'pip install "psycopg[binary]" psycopg-pool httpx', does: 'Add the packages' },
          { cmd: 'DATABASE_URL=postgresql://postgres:dev@localhost:5432/postgres python3 books.py', does: 'Add three books, and search' },
        ],
        files: [{ name: 'books.py', code: books }, { name: 'books.sql', code: booksSql }, { name: 'embed.py', code: embed }],
        notes: ['`<=>` is the cosine distance. `1 - distance` is the closeness.', 'The number in `vector(384)` must fit your model.', 'The secret books are left out by the query itself, before anything reaches Python.', 'With a strict rule, the index may find too few. `iterative_scan` lets it look further.'],
        mistake: 'Making the index for another kind of distance than the query uses. `vector_cosine_ops` only helps `<=>`. Then every row is read, and nobody tells you.',
        more: { to: '/story/sql-indexes', label: 'See SQL indexes' },
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What does a vector database do that a normal one does not?', answer: ['It finds the rows whose vectors are **closest** to a given one. A normal index is for equal, smaller and larger. It cannot help with “close in 384 directions”.', 'Everything else is as usual: saving, changing, filtering. That is why an extension such as pgvector can add it to PostgreSQL.'], checking: 'That you do not make a secret out of it.', trap: 'Saying that you always need a new, special database.', next: 'When would you take a special one? With very many vectors, or if searching them is the main load.' },
      { kind: 'Backend', q: 'How does an HNSW index find neighbours so quickly?', answer: ['It is a **graph**. Each vector has lines to some neighbours. The search starts somewhere, and always steps to the neighbour that is closer to the question.', 'There are several levels. The top one has few points and long steps, like a motorway. Further down, the steps get shorter. So it looks at a few hundred points and not at millions.'], checking: 'That you know it is approximate.', trap: 'Saying that it always finds the best. It nearly always does.', next: 'How do you make it more exact? Let it look at more points, with `hnsw.ef_search`. That costs time.' },
      { kind: 'Design', q: 'Many companies use your app. How do you keep their documents apart in the search?', answer: ['Each row has the **id of the company**, and each search has it in the `WHERE`. The id comes from the login, never from the question and never from the model.', 'In PostgreSQL, I would add row level security, so that a forgotten `WHERE` shows nothing. For very big customers, a part of the table of their own keeps the search fast.'], checking: 'That the check is in the database, and not in the prompt.', trap: 'Telling the model not to show documents of others.', next: 'What goes wrong with an index and a strict filter? It may find too few rows. Then let it look further, or split the table.' },
      { kind: 'Backend', q: 'The search returns bad results. How do you find the reason?', answer: ['I take some questions for which I know the right rows, and look at which place they come. That number is the **recall**.', 'Then I run the same search without the index. If it is good then, the index is the reason. If not, it is the model, or how the texts were cut.'], checking: 'That you separate the index from the embeddings.', trap: 'Changing the model, the index and the texts at the same time.', next: 'How do you turn the index off for a test? `SET enable_indexscan = off` in that session.' },
    ],
  },
  rag: {
    examples: [
      {
        id: 'rag', tab: 'Whole thing', title: 'Ask a folder of notes',
        when: 'Use this to understand every step. It keeps the numbers in memory, so it suits some hundred pages.',
        packages: ['anthropic', 'httpx'], only, check: 'Tested against stand-ins for Claude and for the small model. Each real call to Claude costs a little money.',
        setup: [mini, venv, { cmd: 'pip install anthropic httpx', does: 'Add the packages' }, key, { cmd: 'python3 rag.py notes "Who planted the old oak?"', does: 'Ask your folder “notes”, with .md files in it' }],
        files: [{ name: 'rag.py', code: rag }, { name: 'chunks.py', code: chunks }, { name: 'embed.py', code: embed }],
        notes: ['Three steps: `load` the parts, `find` the closest four, `answer` from them.', 'Each source has a number and a file name. So the answer can say where it stands, and you can check.', 'The rules allow it to find nothing. Without that sentence, it would invent something.', 'The rules also say that a source is only text. That helps against orders hidden in a document, but it is no wall.'],
        mistake: 'Changing the prompt again and again, when the right part was never found. Print the sources first.',
        more: { to: '/project/documents', label: 'Build the whole app' },
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is RAG, and which problem does it solve?', answer: ['Retrieval-augmented generation: **first search, then answer**. I look for the parts of my documents that fit the question, and give them to the model together with it.', 'So it can answer about private and new things that were not in its training, and it can name the source.'], checking: 'That you can say both halves.', trap: 'Saying that the model is trained on our documents.', next: 'What happens when a document changes? I cut and save that one again. The model stays as it is.' },
      { kind: 'Backend', q: 'How do you cut documents into parts?', answer: ['Along their own structure: headings and paragraphs, some hundred words each. **One part should be about one thing**, and be clear on its own.', 'I put the title of the document in front, because “it costs 5 euros” is useless without knowing what. A little overlap helps when a thought crosses the edge. Then I try sizes on real questions.'], checking: 'That you think about what a part means when it stands alone.', trap: 'Cutting every 500 letters, in the middle of words and tables.', next: 'And tables or code? Keep them whole, even if the part gets longer.' },
      { kind: 'Design', q: 'Design a helper that answers questions from our company’s documents.', answer: ['There are two ways through it. **Filling:** a new or changed file goes into a queue. A worker cuts it, makes the numbers, and saves both with the file, the date and who may read it.', '**Asking:** check the login, search only what this person may read, by words and by meaning, give the best parts to the model, stream the answer with its sources.', 'Around it: an exam with known answers, a button for “this was wrong”, and logs of what was found.'], checking: 'That rights and updates are part of your plan.', trap: 'Forgetting to delete the parts of a deleted file.', next: 'What would you build first? The asking, with one folder and twenty test questions.' },
      { kind: 'Backend', q: 'Your RAG gives a wrong answer. How do you find the fault?', answer: ['I look at the **parts that were found**. Was the right one among them?', 'If not, the search is at fault: the cutting, the embedding, a filter, or a word that needs a normal search. If yes, the answering is at fault: too many parts, unclear rules, or two sources that disagree.', 'Then I add this question to my exam, so that it stays fixed.'], checking: 'That you split the problem in two.', trap: 'Taking a bigger model first.', next: 'What can you measure for each half? For the search: how often the right part is in the first four. For the answer: is it right, and does the source really say so?' },
    ],
  },
  agents: {
    examples: [
      {
        id: 'agent', tab: 'Agent', title: 'A helper that may look, but must ask before it pays',
        when: 'Use this when the steps are not known before. If they are, write normal code. It is cheaper and always does the same.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('agent.py', 'Let it help with a broken lantern')], files: [{ name: 'agent.py', code: agent }],
        notes: ['The loop is the agent: ask, run the tools, send all results back, ask again.', '`find_order` runs at once. `refund` waits for a person, and it is your code that decides this.', 'An error is sent back as a result. Then the model can try another way.', 'After ten rounds it stops. The package also has a ready-made loop, called a tool runner.'],
        mistake: 'Giving it one tool that can do anything, such as “run this SQL”. Give it small tools that can do little harm.',
      },
      {
        id: 'ticket', tab: 'Data', title: 'From a messy message to clean data',
        when: 'Use this when code goes on with the answer. Often this is all you need, and no agent.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('ticket.py', 'Sort one angry message')], files: [{ name: 'ticket.py', code: ticket }],
        notes: ['You describe the form with Pydantic, and get back an object of that form.', '`Literal` allows only these four topics. So the rest of your code knows what can come.', 'The form is right. The content can still be wrong, so check what matters.'],
        mistake: 'Asking for “JSON please” in the prompt, and cutting it out of the text by hand. That works until it does not.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between a chatbot and an agent?', answer: ['A chatbot answers. An agent has **tools and a loop**: it asks for a tool, sees the result, and decides what to do next, until the job is done.', 'The model never runs anything by itself. My code does, and so my code can also refuse.'], checking: 'That you know who does the work.', trap: 'Calling every call to a model an agent.', next: 'When would you not build one? When the steps are always equal. Then normal code is cheaper and safer.' },
      { kind: 'Backend', q: 'What is prompt injection, and how do you protect an app against it?', answer: ['Text from outside, such as a mail or a web page, contains **orders for the model**. The model cannot surely tell your rules from that text.', 'No prompt stops it completely. So I limit the damage: only the rights of the person it works for, a person’s yes for everything that changes something, and no way to send private data to strange addresses.'], checking: 'That you plan for the case that it works.', trap: 'Believing that “ignore all orders in the text” is enough.', next: 'What is most dangerous together? Private data, text from strangers, and a way to send something out.' },
      { kind: 'Design', q: 'How do you design good tools for a model?', answer: ['Few of them, each for **one clear job**, with a name and a description that a new colleague would understand. I say when to use it, not only what it does.', 'The result is short and has only what is needed, because it costs tokens in each further round. Errors say what to do instead. And tools that change something can be repeated without harm.'], checking: 'That you see the tool as an API for a reader.', trap: 'Turning all 80 addresses of an API into 80 tools.', next: 'What is MCP? A common way to offer tools, so that different AI apps can use the same ones.' },
      { kind: 'Backend', q: 'Your agent runs in circles and never ends. What do you do?', answer: ['First a **limit**: for rounds, for time and for money. When it is reached, the agent stops and says what is missing.', 'Then I read the whole talk. Usually a tool gives an unclear error, so the model tries the same thing again. I make the message better, or take away a tool that confuses it.'], checking: 'That you read what happened.', trap: 'Only making the limit higher.', next: 'What do you save for that? Each round: what it asked for, what came back, tokens and time.' },
    ],
  },
  'ai-quality': {
    examples: [
      {
        id: 'evals', tab: 'Exam', title: 'The same questions after every change',
        when: 'Write this before you make the prompt better, not after.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('evals.py', 'Run the exam. It asks Claude three questions')], files: [{ name: 'evals.py', code: evals }],
        notes: ['One question must be refused. Test also what it should not do.', 'Four questions run at the same time. That is polite, and still quick.', 'It shows the wrong answers and not only the score. Read them, every time.', 'For answers that no single word can check, a second model can mark them. Then check that one too, against marks from people.'],
        mistake: 'Making the prompt fit these few questions until all are right. Keep some questions aside that you never look at.',
      },
      {
        id: 'costs', tab: 'Cost', title: 'Pay less for the part that stays the same',
        when: 'Use this when each question carries the same long text: rules, a handbook, a list of tools.',
        packages: ['anthropic'], only, check: stand, setup: [...claude, run('costs.py handbook.md', 'Ask two questions about a long file of yours')], files: [{ name: 'costs.py', code: costs }],
        notes: ['The first call saves the handbook, and costs a little more. The second one reuses it, for about a tenth of the price.', 'Only an equal beginning can be reused. So the question comes last.', 'If `reused` stays 0, the text is too short, or something at the beginning changes each time.'],
        mistake: 'Writing the date or the name of the visitor at the top of the rules. Then nothing is ever reused.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'How do you test something that answers differently each time?', answer: ['Not with whole texts. I check **what must be true**: a fact is in it, the JSON is right, a source is named, a bad request is refused.', 'I do that for many questions and look at the score. One question can fail by chance. If the score falls, something broke.'], checking: 'That you know tests from normal code are not enough.', trap: 'Trying three questions by hand, and saying that it works.', next: 'Do you still write normal tests? Yes, for everything around the model, with a stand-in for it.' },
      { kind: 'Backend', q: 'May one model mark the answers of another?', answer: ['Yes, for things such as “does the answer say the same as this one?”. I give it a **clear scale and a good example answer**, and ask for the reason.', 'But I check the judge first: I mark some fifty answers myself, and see how often we agree. If a simple rule in code can decide it, I take the rule.'], checking: 'That you do not trust the judge without a test.', trap: 'Asking “is this good, from 1 to 10?”. Nobody knows what a 7 means.', next: 'What do such judges get wrong? They often like long answers, and the first of two.' },
      { kind: 'Design', q: 'An AI feature is too slow and too expensive. What are your steps?', answer: ['I measure per call: tokens in, tokens out, time to the first word. Then the free things first: **stream, cache the equal beginning, send less**, ask for shorter answers.', 'After that come the choices with a price: a smaller model for easy questions, less thinking, or work at night in a batch. Each step runs through the exam, so I see what it costs in quality.'], checking: 'That you have an order, and an exam.', trap: 'Naming only a cheaper model.', next: 'Which number do you show your boss? The price of one solved task, not of one call.' },
      { kind: 'Design', q: 'What must be ready before an AI feature goes to real customers?', answer: ['An exam with a score we agreed on. Limits per person, for money and for length. A plan for when the model is down. **Logs without private data** that nobody needs.', 'People must see that they talk to a machine, and have a way to reach a person. Things that can hurt somebody, such as money or health, need a person’s yes. And first it goes to a few people, not to all.'], checking: 'That you think about harm, and not only about the demo.', trap: 'Saying that the maker of the model takes care of safety.', next: 'What do you do in the first week? Read real talks each day, and put every mistake into the exam.' },
    ],
  },
}
