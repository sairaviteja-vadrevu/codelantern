import server from '../../../examples/names-and-locks/server.js?raw'
import api from '../../../examples/names-and-locks/api.js?raw'
import check from '../../../examples/names-and-locks/check.js?raw'
import type { Extra } from './types'

export const names: Extra = {
  examples: [
    {
      id: 'backend', tab: 'Backend', title: 'Keep the login cookie safe',
      when: 'Use it when people log in, and when your page and your API have different names. HTTPS protects the trip. These settings protect what is left.',
      packages: ['express', 'helmet', 'cors'],
      setup: [
        { cmd: 'npm install express helmet cors', does: 'Add the packages' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
      ],
      files: [{ name: 'server.js', code: server }],
      notes: [
        '`httpOnly` hides the cookie from scripts. If somebody sneaks a script into your page, it cannot read the cookie.',
        '**CORS** is a rule browsers follow. It decides which other sites may read your replies. It does not stop anyone calling your API from outside a browser.',
        '`helmet()` includes a header that tells browsers to use HTTPS next time, even if somebody types `http://`.',
      ],
      mistake: 'Copying back whatever origin asked, together with `credentials: true`. Any website could then read your users’ data.',
    },
    {
      id: 'frontend', tab: 'Frontend', title: 'Call the right address',
      when: 'Use it when the API lives on another name, and that name is different on your laptop and online.',
      packages: [],
      setup: [
        { cmd: 'npm create vite@latest', does: 'Start a frontend project if you do not have one' },
        { cmd: 'echo "VITE_API_URL=http://localhost:3000" > .env.development', does: 'Say where the API is while you work' },
      ],
      files: [{ name: 'api.js', code: api }],
      notes: [
        '`credentials: \'include\'` sends the cookie to the other name. The server must allow it too, as in the Backend tab.',
        'Vite picks the right file by itself: development while you work, production when you build.',
        'When working locally, let the server allow your local page as well, such as `http://localhost:5173`.',
      ],
      mistake: 'Putting a secret key in a `VITE_` setting. Those values are copied into the page, where anyone can read them.',
      check: 'Tested by checking the address and options it sends.',
    },
    {
      id: 'check', tab: 'Check a site', title: 'Ask the name and the lock',
      when: 'Use it to see where a name points and how long its certificate has left. Run it daily and an expired one never surprises you.',
      packages: [],
      setup: [{ cmd: 'node check.js example.com', does: 'Everything it needs comes with Node' }],
      files: [{ name: 'check.js', code: check }],
      notes: [
        'The seconds are the **TTL**. Run it twice and watch the number go down, then start again.',
        'It fails when fewer than 14 days are left, so a daily job can warn you.',
        'Certbot renews certificates by itself. This checks that it really did.',
      ],
      mistake: 'Switching off certificate checks to make an error go away. That removes the lock and keeps the picture of it.',
      check: 'Tested against example.com.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'How does a name like shop.example become an IP address?',
      answer: [
        'The computer first checks whether it already knows. If not, it asks a **resolver**, usually run by the internet provider or a company such as Cloudflare or Google.',
        'The resolver asks a root server, which points to the servers for `.example`. Those point to the name server for `shop.example`, and that one has the address.',
        'Everyone on the way keeps the answer for as long as its TTL allows, so most lookups never take the whole trip.',
      ],
      checking: 'That you know the steps and that most of the time they are skipped.',
      trap: 'Saying the root server knows the address. It only knows who to ask next.',
      next: 'What is a CNAME? A record that says “this name is another name for that one”, instead of giving an address.',
    },
    {
      kind: 'Backend', q: 'How would you move a site to a new server without anyone noticing?',
      answer: [
        'A day or so before, I lower the TTL to about a minute. Old answers with the long TTL then have time to run out.',
        'I set up the new server fully and test it. Then I change the record. Both servers stay on while visitors move over, and I watch the old one until its traffic fades.',
        'Once everything is quiet, I raise the TTL again and switch the old server off.',
      ],
      checking: 'That you plan around copies you do not control.',
      trap: 'Lowering the TTL at the same moment as the move. People already hold the old answer with the old, long TTL.',
      next: 'What about the database? Both servers must use the same one during the move, or orders will end up in two places.',
    },
    {
      kind: 'Backend', q: 'What does HTTPS protect, and what does it not?',
      answer: [
        'It does three things. It hides the content from anyone on the way, it shows if something was changed, and the certificate proves you reached the right site.',
        'It does not hide which site you visit, and it says nothing about whether the site is honest. A scam site can have a perfectly good certificate.',
        'It also stops at the server. What happens to the data after that is up to us.',
      ],
      checking: 'That you know the limits, not only the benefits.',
      trap: 'Saying “the padlock means the site is safe”.',
      next: 'How do both sides agree on a key in public? They each send half of a sum that is easy to do and very hard to undo. It is called a Diffie-Hellman exchange.',
    },
    {
      kind: 'Frontend', q: 'The browser shows a CORS error. What is happening, and where do you fix it?',
      answer: [
        'My page asked a different origin for data, and that server did not say my page may read the reply. So the browser kept it from my code.',
        'The fix is on the server: send `Access-Control-Allow-Origin` with my page’s address. If I do not control the server, I call it from my own backend instead.',
        'For requests that could change things, the browser may ask permission first with an `OPTIONS` request. The server must answer that one too.',
      ],
      checking: 'That you know the browser enforces it and the server allows it.',
      trap: 'Using `mode: \'no-cors\'`. The error goes away, and so does the reply: you are not allowed to read it.',
      next: 'Does CORS protect the API? No. A script or a tool like curl ignores it, so the API still needs its own login checks.',
    },
    {
      kind: 'Frontend', q: 'Where would you keep a login token: a cookie or localStorage?',
      answer: [
        'I prefer a cookie marked `HttpOnly`, `Secure` and `SameSite`. Scripts on the page cannot read it, so an injected script cannot steal it and use it elsewhere.',
        'Anything in `localStorage` can be read by every script on the page, including one from a package I did not check.',
        'Cookies have their own risk: the browser sends them by itself, so another site may try to trigger actions. `SameSite` blocks most of that, and I add a CSRF token for important actions.',
      ],
      checking: 'That you know each choice has a different attack.',
      trap: 'Claiming a cookie makes you safe from injected scripts. They cannot read it, but they can still act as the user while the page is open.',
      next: 'How do you log somebody out everywhere? Keep sessions on the server, so you can delete them there.',
    },
  ],
}
