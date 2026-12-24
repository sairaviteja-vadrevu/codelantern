/** Code and questions for the frontend group. */
import pageHtml from '../../../examples/browser/index.html?raw'
import sameHeight from '../../../examples/browser/same-height.js?raw'
import order from '../../../examples/event-loop/order.js?raw'
import inPieces from '../../../examples/event-loop/in-pieces.js?raw'
import spell from '../../../examples/event-loop/Spell.jsx?raw'
import mapLimit from '../../../examples/event-loop/map-limit.js?raw'
import lanterns from '../../../examples/components/Lanterns.jsx?raw'
import useSaved from '../../../examples/components/useSaved.js?raw'
import settings from '../../../examples/components/Settings.jsx?raw'
import app from '../../../examples/web-performance/App.jsx?raw'
import starMap from '../../../examples/web-performance/StarMap.jsx?raw'
import vitals from '../../../examples/web-performance/vitals.js?raw'
import signUp from '../../../examples/accessibility/SignUp.jsx?raw'
import confirm from '../../../examples/accessibility/Confirm.jsx?raw'
import price from '../../../examples/testing/price.js?raw'
import priceTest from '../../../examples/testing/price.test.js?raw'
import basket from '../../../examples/testing/Basket.jsx?raw'
import basketTest from '../../../examples/testing/Basket.test.jsx?raw'
import buyTest from '../../../examples/testing/e2e/buy.e2e.js?raw'
import playwright from '../../../examples/testing/playwright.config.js?raw'
import retry from '../../../examples/testing/retry.js?raw'
import type { Extra } from './types'

const react = { cmd: 'npm install react react-dom', does: 'Add React, if your app does not have it yet' }
const inNode = 'Tested with a page that runs inside Node, not in every browser.'

export const frontend: Record<string, Extra> = {
  browser: {
    examples: [
      {
        id: 'page', tab: 'HTML', title: 'A page that shows early and does not jump',
        when: 'Use it as the start of any page. Most of a fast page is decided in these few lines.',
        packages: [], check: 'We checked the HTML, but not how fast it loads. That depends on your files and your server.', setup: [], files: [{ name: 'index.html', code: pageHtml }],
        notes: ['The browser will not paint until the stylesheet has arrived. A small one shows the page sooner.', '`defer` keeps the order of your scripts and never stops the reading of the HTML.', 'With `width` and `height`, the browser knows the shape before the picture arrives.'],
        mistake: 'Putting `loading="lazy"` on the big picture at the top. It then starts loading later, and the page looks slower.',
      },
      {
        id: 'measure', tab: 'JavaScript', title: 'Measure first, change afterwards',
        when: 'Use it when your code reads sizes, such as `offsetHeight`, and changes the page in the same loop.',
        packages: [], check: 'Tested by counting how often it goes back to measuring.', setup: [], files: [{ name: 'same-height.js', code: sameHeight }],
        notes: ['If you change a size and then ask for one, the browser must do the layout right away.', 'Doing that in a loop is called **layout thrashing**. With 500 cards, you can feel it.', 'Look at the last lines. Often CSS can do it, and then there is nothing to go wrong.'],
        mistake: 'Reaching for JavaScript first. Grid and flexbox already know how to make things the same height.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What happens between the HTML arriving and the page showing?', answer: ['The browser reads the HTML and builds a tree, the **DOM**. It reads the CSS and builds a second tree with the rules. Together they say what is shown, and how.', 'Then comes **layout**, which works out sizes and places. Then **paint**, which fills in the colours. At the end, the layers are put on top of each other. This last step is called **compositing**.'], checking: 'That you know the steps, and which one your code disturbs.', trap: 'Stopping at “it shows the HTML”.', next: 'What holds it up? CSS holds up the painting. A normal script holds up the reading of the HTML.' },
      { kind: 'Frontend', q: 'What is the difference between `async` and `defer`?', answer: ['Both download the script while the HTML is being read. A `defer` script waits until the HTML is finished, and the scripts keep their order.', 'An `async` script runs as soon as it has arrived, in any order. I use `defer` for my app, and `async` for things that stand alone, such as visitor counting.'], checking: 'That you know when each one runs.', trap: 'Saying that they are the same.', next: 'And `type="module"`? It waits like `defer`, without writing it.' },
      { kind: 'Frontend', q: 'What are reflow and repaint?', answer: ['**Reflow**, or layout, means working out sizes and places again. One wider box can move many others, so it can be slow. **Repaint** means filling in the colours again. It is usually cheaper.', 'For animations I use `transform` and `opacity`. They usually need neither, because the graphics card moves a finished picture.'], checking: 'That you can choose the cheap way.', trap: 'Animating `top`, `left` or `width`.', next: 'How do you see it? In the Performance panel of the developer tools. Look for the purple layout blocks.' },
      { kind: 'Frontend', q: 'Server rendering or rendering in the browser: when do you use which?', answer: ['With **server rendering**, the HTML already has the content. People see it early, and search engines read it easily. I use it for shops, articles and landing pages.', 'With **client rendering**, the browser gets a nearly empty page and builds it with JavaScript. That is fine for a tool behind a login. Many frameworks mix both.'], checking: 'That you choose by what the page is for.', trap: 'Saying that server rendering is always faster. The page can be visible, and still not react to a click.', next: 'What is hydration? The browser adds your event handlers to HTML that came from the server.' },
    ],
  },
  'event-loop': {
    examples: [
      {
        id: 'order', tab: 'The order', title: 'Which line runs first?',
        when: 'Run it once and guess before you look. Interviewers love this question.',
        packages: [], check: 'Tested with Node. Browsers print the same order.', setup: [{ cmd: 'node order.js', does: 'Run it' }], files: [{ name: 'order.js', code: order }],
        notes: ['First all the normal code. Then **every** waiting promise. Only then one timer.', 'A promise that adds another promise still goes before the timer.', 'So `setTimeout(f, 0)` does not mean “now”. It means “after everything that is waiting”.'],
        mistake: 'Fixing a strange order with a longer `setTimeout`. It works on your laptop, and fails on a slow phone.',
      },
      {
        id: 'latest', tab: 'Frontend', title: 'Only the newest answer counts',
        when: 'Use it whenever an id or a search text can change while you are still loading.',
        packages: ['react'], check: 'The test uses a server that answers the first question last.', setup: [react], files: [{ name: 'Spell.jsx', code: spell }],
        notes: ['Without the clean-up, a slow old answer could replace the new one. That is a **race condition**.', '`abort()` also stops the download, so nothing is wasted.', 'Libraries such as TanStack Query do this for you. It is still good to know what they do.'],
        mistake: 'Making the effect itself `async`. An effect must give back a clean-up function, not a promise.',
      },
      {
        id: 'pieces', tab: 'JavaScript', title: 'A lot of work, and no frozen page',
        when: 'Use it when you must work through thousands of things in the browser.',
        packages: [], check: 'Tested with Node.', setup: [], files: [{ name: 'in-pieces.js', code: inPieces }],
        notes: ['After 10 ms of work, it lets clicks and painting have a turn.', '`scheduler.yield()` is made for this, but not every browser has it. The timer does the same job.', 'For really heavy work, use a **web worker**. That is a second thread, without access to the page.'],
        mistake: 'Pausing with `await Promise.resolve()`. Promises go before clicks and painting, so the page stays frozen.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'Explain the event loop in simple words.', answer: ['JavaScript has one worker. It does one job until the end, and then it takes the next one. Slow things, such as network and timers, are done by the browser. When they are ready, a note goes into a queue.', 'There are two queues. After each job, all the **microtasks** run, which are the promises. Then the browser may paint, and takes one **task**, such as a timer or a click.'], checking: 'That you know why slow code freezes the page.', trap: 'Saying that `await` blocks the page. It steps aside, and other code can run.', next: 'What if a promise keeps adding new promises? Then the timers, the clicks and the painting never get a turn.' },
      { kind: 'Coding', q: 'Load 100 things, but never more than five at once.', answer: ['I start five workers. Each one takes the next number, waits for its work, and takes another, until the list is empty. The results go in at their own place, so the order stays right.', 'No lock is needed. JavaScript does one thing at a time, so two workers can never take the same number.'], code: { name: 'map-limit.js', code: mapLimit }, checking: 'That you use promises with control.', trap: 'Groups of five with `Promise.all`. Each group then waits for its slowest one.', next: 'What if one fails? Here everything fails. You could catch the error inside, and save it as a result.' },
      { kind: 'Frontend', q: 'What is a closure, and when did you last use one?', answer: ['A function remembers the variables from the place where it was made, also later. A click handler in React uses `id` from its component. That is a closure.', 'It can surprise you. A timer that was made in the first render still sees the first value. In React this is called a **stale closure**. I write `setCount((c) => c + 1)`, or list the value in the effect.'], checking: 'That you know it from real work.', trap: 'Only giving the definition.', next: 'Can closures waste memory? Yes. What they remember stays, so remove listeners that you no longer need.' },
      { kind: 'Frontend', q: '`Promise.all` or `Promise.allSettled`?', answer: ['`Promise.all` gives me all the results, or fails as soon as one fails. I use it when I need everything, such as the user and their basket.', '`Promise.allSettled` waits for all, and tells me for each one whether it worked. I use it when each part can stand alone, such as the boxes on a dashboard.'], checking: 'That you think about what happens when one fails.', trap: 'Waiting for things one after another when they do not need each other.', next: 'Does `Promise.all` stop the others when one fails? No, they go on. You need an `AbortController` to stop them.' },
    ],
  },
  components: {
    examples: [
      {
        id: 'lanterns', tab: 'State', title: 'One place that knows what is on',
        when: 'Use this shape for filters, baskets, tabs and lists where people choose things.',
        packages: ['react'], setup: [react], files: [{ name: 'Lanterns.jsx', code: lanterns }],
        notes: ['`Lantern` only shows what it is told. That makes it easy to use again, and easy to test.', 'The number is worked out from the list, so it can never be wrong.', '`setLit((old) => …)` always starts from the newest value, also after two quick clicks.', 'It makes a new array each time. React only sees a change when the array itself is new.'],
        mistake: 'Using the index as the `key` in a list that can change. React then mixes up the rows, and a typed text jumps to the wrong one.',
      },
      {
        id: 'hook', tab: 'Your own hook', title: 'State that is still there tomorrow',
        when: 'Use it when two components need the same behaviour, but not the same look.',
        packages: ['react'], setup: [react], files: [{ name: 'useSaved.js', code: useSaved }, { name: 'Settings.jsx', code: settings }],
        notes: ['A hook is a function that uses other hooks. Its name starts with `use`.', 'The function inside `useState` runs only once, so the storage is not read on every draw.', 'Storage can be blocked, and people can change it. So it never trusts what it reads.'],
        mistake: 'Saving secrets or login tokens here. Every script on your page can read `localStorage`.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between props and state?', answer: ['Props come from outside, from the parent. The component reads them and does not change them. State lives inside, and the component can ask to change it.', 'When a component changes its state, React draws it and its children again. When two components need the same state, I move it up to their nearest parent.'], checking: 'That you know where state should live.', trap: 'Copying a prop into state. The copy does not follow when the prop changes.', next: 'And when many components need it? Context, or a small store. But data from the server belongs in a cache, such as TanStack Query.' },
      { kind: 'Frontend', q: 'Why does React draw a component again, and how do you avoid extra work?', answer: ['It happens when its state changes, when its parent is drawn, or when a context that it uses changes. Drawing again is usually cheap, because React only touches the parts of the page that really changed.', 'So I measure first, with the React Profiler. The best fix is often to move the state down, close to where it is used. Then come `memo` and `useMemo`. The React Compiler can add those for you.'], checking: 'That you measure before you add `memo` everywhere.', trap: 'Saying “it is drawn again when the props change”. Without `memo`, a drawn parent is enough.', next: 'When does `memo` not help? When you hand it a new object or function each time.' },
      { kind: 'Frontend', q: 'When do you need `useEffect`, and when not?', answer: ['I need it to keep something outside React in step: a network connection, a timer, the page title. It gives back a function that cleans up.', 'I do not need it to work out a value from other values. I just calculate it while drawing. And what happens because of a click belongs in the click handler.'], checking: 'That you do not use it for everything.', trap: 'An effect that sets state, which starts another effect, which sets state again.', next: 'Why does it run twice while developing? Strict Mode does that on purpose, to show you a missing clean-up.' },
      { kind: 'Design', q: 'Design a table component for the whole company.', answer: ['First I ask who will use it, and for what. How many rows? Sorting, filters, choosing rows? On a phone too?', 'Then I keep the core small: columns and rows go in, and events come out. The page decides about the data, so sorting can happen on the server. Special cells are handed in as components. For thousands of rows, I only draw the visible ones.', 'It is a real `<table>` that works with the keyboard. It has tests, examples, and a version number, because a change reaches every team.'], checking: 'That you ask first, and think about the teams who use it.', trap: 'A component with fifty props that tries to do everything.', next: 'How do you change it without breaking others? Add the new way, warn about the old one, and remove it in the next big version.' },
    ],
  },
  'web-performance': {
    examples: [
      {
        id: 'lazy', tab: 'Load it later', title: 'Do not send what nobody opened',
        when: 'Use it for heavy things that many visitors never see: maps, charts, editors and pop-ups.',
        packages: ['react'], check: 'Tested that the map only appears after the click. We did not measure any download.', setup: [react], files: [{ name: 'App.jsx', code: app }, { name: 'StarMap.jsx', code: starMap }],
        notes: ['`import()` with brackets tells your build tool to make a separate file.', '`Suspense` shows something while the file is on its way.', 'Begin with your pages. Most routers can load each page only when it is opened.', 'This site does it too. It made our main file less than half as big.'],
        mistake: 'Splitting everything into tiny files. Then each click waits for the network. Split big things that are used rarely.',
      },
      {
        id: 'vitals', tab: 'Measure', title: 'Measure real visits',
        when: 'Use it on every public site. It tells you what your visitors feel, and not what your laptop feels.',
        packages: ['web-vitals'], check: 'Tested that the report is sent. The numbers themselves need a real browser.', setup: [{ cmd: 'npm install web-vitals', does: 'Add Google’s small library for this' }], files: [{ name: 'vitals.js', code: vitals }],
        notes: ['**LCP**: when the biggest thing shows. **INP**: how fast the page reacts. **CLS**: how much it jumps.', 'Look at the 75th percentile: the value that three out of four visits stay under. An average hides the people who suffer.', 'You need an address of your own, here `/api/vitals`, that saves the numbers.'],
        mistake: 'Celebrating a Lighthouse score of 100. It is one visit, on one machine. Your visitors have other phones and other networks.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What are the Core Web Vitals?', answer: ['Three numbers for how a page feels. **LCP** is how long until the biggest thing shows: 2.5 seconds or less is good. **INP** is how fast the page reacts to taps and keys: 200 ms or less. **CLS** is how much things jump: 0.1 or less.', 'I look at real visits, at the 75th percentile, and separately for phones and computers.'], checking: 'That you know what each one feels like for a person.', trap: 'Naming FID. INP took its place in 2024.', next: 'Which one is hardest to fix? Often INP, because the cause is too much JavaScript.' },
      { kind: 'Frontend', q: 'A page takes eight seconds to load. What do you do?', answer: ['I measure first, with Lighthouse and the Network tab on a slow phone setting. Then I follow the time. Is the server slow to answer? Is something holding up the page? Is the big picture too heavy, or found too late?', 'I fix the biggest cause first and measure again. Common ones are heavy pictures, a huge JavaScript file, too many fonts, and scripts from other companies.'], checking: 'That you have a method, and do not guess.', trap: 'Starting with `useMemo`. It does nothing for a page that has not loaded yet.', next: 'How do you keep it fast? A limit for the file size in CI, and a chart with the numbers of real visits.' },
      { kind: 'Frontend', q: 'You must show 10,000 rows. How?', answer: ['First I ask whether anybody needs 10,000 rows. Pages, a search or a filter are often better for people too.', 'If they do, I only draw the rows that can be seen, and a few more. This is **virtualization**, and TanStack Virtual can do it. And I load the data in parts, not all at once.'], checking: 'That you question the task, and know the technique.', trap: 'Forgetting what it breaks: the browser’s own search on the page, printing, and screen readers that count rows.', next: 'What else can help? The CSS rule `content-visibility: auto`. It skips the work for parts that are off the screen.' },
      { kind: 'Frontend', q: 'How do you make a slow click feel fast?', answer: ['I show something at once, within 100 ms: a pressed button, a spinner, or the new state itself. With an **optimistic update**, I show the result first and go back if the server says no.', 'Then I look for the cause. If my own code is long, I split it into pieces, or move it to a web worker. In React, `startTransition` lets typing go before slow drawing.'], checking: 'That you think about the person, and about the cause.', trap: 'Optimistic updates for payments. Never show “paid” before it is true.', next: 'How do you find the slow part? Record the click in the Performance panel, and look for long tasks.' },
    ],
  },
  accessibility: {
    examples: [
      {
        id: 'form', tab: 'A form', title: 'A form that everybody can finish',
        when: 'Use it as the pattern for every field that can be wrong.',
        packages: ['react'], check: inNode + ' Try it with a real screen reader too.', setup: [react], files: [{ name: 'SignUp.jsx', code: signUp }],
        notes: ['`htmlFor` connects the name with the field. A click on the name then works as well.', '`aria-describedby` makes a screen reader say the error when the field gets the focus.', 'The focus goes to the problem. In a long form, that saves people from searching.', '`autoComplete` helps everybody who does not like typing.'],
        mistake: 'Showing an error only with a red line. Some people do not see red, and others do not see at all. Say it in words.',
      },
      {
        id: 'dialog', tab: 'A dialog', title: 'A dialog that keeps its promises',
        when: 'Use it when people must decide before they go on.',
        packages: ['react'], check: inNode + ' The browser’s own `showModal` was replaced by a stand-in.', setup: [react], files: [{ name: 'Confirm.jsx', code: confirm }],
        notes: ['`<dialog>` with `showModal` gives you a lot for free. Tab cannot reach the page behind, and Escape closes it.', 'When it closes, the focus goes back to where it was.', 'The buttons say what they do. “Yes, delete it” is clearer than “OK”.'],
        mistake: 'Building a dialog from a `div`. You must then write the focus, Escape and the names yourself, and something is nearly always missing.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'How do you check if a page is accessible?', answer: ['I put the mouse away. Can I reach and use everything with Tab, Enter, Space and Escape, and do I always see where I am?', 'Then I run a tool such as axe or Lighthouse. It finds missing names and weak colours, but only a part of the problems. So I also listen to the page with a screen reader. VoiceOver is on every Mac, and NVDA is free for Windows.'], checking: 'That you do more than run a tool.', trap: 'Saying “Lighthouse gives 100, so it is accessible”.', next: 'Which rules do you follow? WCAG 2.2, level AA. Most laws and companies ask for that level.' },
      { kind: 'Frontend', q: 'When do you use ARIA?', answer: ['Only when HTML has no element for it. A real `button` already has a role, works with keys and can be focused. With `<div role="button">`, I must build all of that myself.', 'I do use it for things that HTML cannot say: `aria-expanded` on a menu button, `aria-current` on the open page, or `aria-live` for a message that appears.'], checking: 'That you know the first rule of ARIA: do not use it if HTML can do it.', trap: 'Adding roles everywhere to be safe. Wrong ARIA is worse than none, because it tells people something false.', next: 'What does `aria-live="polite"` do? The screen reader finishes its sentence, and then reads the new text.' },
      { kind: 'Frontend', q: 'Button or link?', answer: ['A link goes somewhere: `<a href>`. A button does something: `<button>`. How it looks does not matter.', 'People can open a link in a new tab, copy its address, and press Enter on it. A button also works with Space. If I mix them up, those things break.'], checking: 'That you know they behave differently.', trap: '`<a href="#" onClick>`. That is a button in disguise.', next: 'And a card that you can click? Put a real link on its title, and let CSS make the whole card part of it.' },
      { kind: 'Design', q: 'Your team says there is no time for accessibility. What do you say?', answer: ['I do not begin with rules. I show the page without a mouse, for two minutes. That usually changes the talk.', 'Then I make it cheap: good base components, a check in CI, and one line in our list for reviews. Most of it costs nothing if we use the right HTML from the start. Mending it later is what costs time.', 'It also helps many others: people with a broken arm, in bright sun, or with a slow connection. And in many places, the law asks for it.'], checking: 'That you can win people over, and be practical.', trap: 'Promising to do it at the end of the project.', next: 'What would you fix first? The path that matters most, such as signing up and paying.' },
    ],
  },
  testing: {
    examples: [
      {
        id: 'unit', tab: 'One piece', title: 'Test a calculation',
        when: 'Use it for code with rules in it: prices, dates, permissions. These tests are quick to write and quick to run.',
        packages: [], check: 'Tested with Vitest 5.', setup: [{ cmd: 'npm install -D vitest', does: 'Add Vitest, only for developing' }, { cmd: 'npx vitest', does: 'Run the tests, and again after each change' }], files: [{ name: 'price.test.js', code: priceTest }, { name: 'price.js', code: price }],
        notes: ['The name says what must be true. If it fails, you know what is broken without opening the file.', 'Look at the edges: nothing, one, very many, and below zero.', 'The last test was written for a bug. It fails if the bug comes back.'],
        mistake: 'Writing the same calculation again in the test. If the idea is wrong, both are wrong. Write the answer as a plain number.',
      },
      {
        id: 'component', tab: 'A component', title: 'Test it as a person would use it',
        when: 'Use it for anything that people press or fill in.',
        packages: ['react'], check: 'Tested with Vitest 5 and Testing Library.', setup: [{ cmd: 'npm install -D vitest jsdom @testing-library/react @testing-library/dom @testing-library/user-event', does: 'Add the test tools, and a small page inside Node' }], files: [{ name: 'Basket.test.jsx', code: basketTest }, { name: 'Basket.jsx', code: basket }],
        notes: ['It finds the button by its role and its name, as a screen reader does. So the test also checks a bit of accessibility.', 'There is no real server. The test decides what `fetch` answers, so it can try the bad day too.', '`findByText` waits until the text appears. No `sleep` is needed.'],
        mistake: 'Testing the inside, such as “state is now true”. Then every tidy-up breaks the tests, although nothing is broken.',
      },
      {
        id: 'e2e', tab: 'The whole app', title: 'Click through your real app',
        when: 'Use it for the few paths that must never break: sign up, log in, pay.',
        packages: [], check: 'Not run by us, because it needs your own app with these pages.', setup: [{ cmd: 'npm init playwright@latest', does: 'Add Playwright and its browsers' }, { cmd: 'npx playwright test', does: 'Run the tests' }], files: [{ name: 'e2e/buy.e2e.js', code: buyTest }, { name: 'playwright.config.js', code: playwright }],
        notes: ['It opens a real browser and goes the whole way, with your server and your database.', 'The names in the test are examples. Change them to the words on your own page.', 'The files have another ending, so that Vitest does not try to run them.'],
        mistake: 'Testing everything this way. These tests are slow, and they sometimes fail for no reason. Have a few, and trust them.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What kinds of tests do you write, and how many of each?', answer: ['Many small ones for the rules, because they are quick. A good number for components and API routes, where parts work together. And a few that click through the whole app.', 'Some teams draw this as a pyramid, others as a trophy with a thick middle. The idea is the same: use the cheapest test that would really find the problem.'], checking: 'That you know what each kind costs.', trap: 'Wanting 100% coverage. Coverage says that a line ran, not that its result was right.', next: 'What do you not test? Libraries that others test already, and code that only passes something on.' },
      { kind: 'Coding', q: 'Write a function that tries again after an error. How do you test it without waiting?', answer: ['I try, and on an error I wait a little longer each time. After the last try, I pass the error on.', 'The waiting comes in from outside. In the app it is a real timer. In the test it is a fake that only writes down how long it was asked to wait. So the test takes no time, and still checks the pauses.'], code: { name: 'retry.js', code: retry }, checking: 'That you write code which is easy to test.', trap: 'A real `sleep` in the test. It is slow, and it fails when the machine is busy.', next: 'What else can the test tools do? Vitest has fake timers: `vi.useFakeTimers()`.' },
      { kind: 'Frontend', q: 'A test fails sometimes, and passes when you run it again. What do you do?', answer: ['That is a **flaky** test. I do not just run it again, because soon nobody believes the tests any more.', 'I look for the usual causes. It waits a fixed time and not for a thing to appear. It uses data that another test left behind. Or it depends on today’s date. If I cannot fix it today, I take it out and write a ticket.'], checking: 'That you protect the trust in the tests.', trap: 'Letting CI try three times and forgetting about it. It may be a real bug in your app.', next: 'How do you find it? Run it 100 times, by itself and together with the others.' },
      { kind: 'Design', q: 'You get an old project with no tests. Where do you start?', answer: ['Not everywhere. First, one test through the most important path, such as buying. It protects a lot with little work.', 'Then I add tests where I am changing things. Before I touch old code, I write a test for what it does **today**, also if that looks odd. And each bug gets a test before I fix it.', 'The tests run by themselves on every pull request. A test that nobody runs is worth nothing.'], checking: 'That you are practical, and begin where it hurts.', trap: 'Asking for three months to write tests for everything.', next: 'And if the code is impossible to test? Take one small piece out into its own function, and test that.' },
    ],
  },
}
