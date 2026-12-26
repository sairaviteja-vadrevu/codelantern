/** Code and questions for what comes after a simple login: tokens, signing in with Google, and attacks. */
import tokensJs from '../../../examples/jwt/tokens.js?raw'
import jwtServer from '../../../examples/jwt/server.js?raw'
import jwtPasswords from '../../../examples/jwt/passwords.js?raw'
import jwtApi from '../../../examples/jwt/api.js?raw'
import byHand from '../../../examples/jwt/by_hand.py?raw'
import providerJs from '../../../examples/oauth/provider.js?raw'
import oauthServer from '../../../examples/oauth/server.js?raw'
import codes from '../../../examples/oauth/codes.py?raw'
import attacksServer from '../../../examples/web-attacks/server.js?raw'
import noteJsx from '../../../examples/web-attacks/Note.jsx?raw'
import broken from '../../../examples/web-attacks/broken.py?raw'
import type { Extra } from './types'

const modules = { cmd: 'npm pkg set type=module', does: 'Allow import in Node' }
const only = 'py' as const
const google = 'Tested against a small stand-in for Google that runs on our own computer. The real Google was not asked.'

export const safe: Record<string, Extra> = {
  jwt: {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'A short badge, and a ticket for the next one',
        when: 'Use this when several servers must know who somebody is without asking one place. For a single website, a normal session is simpler.',
        packages: ['express', 'jose'],
        setup: [{ cmd: 'npm install express jose', does: 'Add the packages' }, modules, { cmd: 'export JWT_SECRET=$(openssl rand -hex 32)', does: 'Make your own secret, and keep it out of Git' }, { cmd: 'node server.js', does: 'Start it on localhost:3000' }],
        files: [{ name: 'tokens.js', code: tokensJs }, { name: 'server.js', code: jwtServer }, { name: 'passwords.js', code: jwtPasswords }],
        notes: [
          'The access token lives for 15 minutes. The refresh token lives for 30 days, but works only once.',
          'If an old refresh token comes back, somebody has a copy. Then the whole login ends, for the thief too.',
          'After logging out, the access token still works until its 15 minutes are over. That is the price of not asking.',
          'The refresh cookie goes only to `/session`, so the other addresses never see it.',
        ],
        mistake: 'Letting the token choose how it is checked. Always say which algorithm you accept, or somebody sends a token with `"alg": "none"`.',
      },
      {
        id: 'browser', tab: 'Frontend', title: 'Get a new token without bothering anybody',
        when: 'Use this in any app that sends an access token. The rest of your code just calls `call()`.',
        packages: [], setup: [{ cmd: 'curl -O https://your-site/api.js', does: 'No packages needed. Copy the file into your project' }],
        files: [{ name: 'api.js', code: jwtApi }],
        notes: ['The access token is only in memory. A script that reads `localStorage` finds nothing.', 'Ten requests can fail at the same moment. They all wait for the same refresh.', 'It tries again once, never for ever. If that fails too, show the login page.'],
        mistake: 'Refreshing once for every failed request. The refresh token works only once, so the second call looks like a thief and ends the login.',
      },
      {
        id: 'hand', tab: 'By hand', title: 'Make and check a token yourself',
        when: 'Read it once to see that there is no magic. In a real app, use a tested package.',
        packages: [], only, check: 'Tested with Python 3.14. Its tokens were also checked with PyJWT, and the other way round.', setup: [{ cmd: 'python3 -i by_hand.py', does: "Then try: check(sign({'exp': 9999999999}, 'secret'), 'secret')" }],
        files: [{ name: 'by_hand.py', code: byHand }],
        notes: ['Base64 is not a secret code. It only makes the text safe to send.', '`compare_digest` always takes the same time. So nobody can guess the seal letter by letter with a stopwatch.', 'The seal is checked before anything in the text is believed.'],
        mistake: 'Reading the facts without checking the seal. `jwt.decode` with checking turned off is for looking, never for deciding.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is inside a JWT?', answer: ['Three parts with dots between them. The **header** says how it was signed. The **payload** holds the facts, such as who it is and until when. The **signature** proves that nobody changed them.', 'It is signed, not encrypted. Anybody can read it, so I never put a secret in it.'], checking: 'That you know the difference between signed and encrypted.', trap: 'Saying that a JWT is safe because it looks scrambled. It is only Base64.', next: 'HS256 or RS256? HS256 has one shared secret. With RS256, one server signs with a private key, and all the others check with a public one.' },
      { kind: 'Backend', q: 'Why are there an access token and a refresh token?', answer: ['The **access token** goes along with every request and is checked without a database. It cannot be cancelled, so it lives only for minutes.', 'The **refresh token** goes to one address only and is looked up in the database. There I can cancel it. So a stolen access token is soon useless, and people still stay logged in.'], checking: 'That you see it as a trade: fast to check against easy to cancel.', trap: 'Making the access token live for 30 days, because it is simpler.', next: 'What is rotation? Each refresh token works once and gives you the next. If an old one comes back, it was stolen, and I end that login.' },
      { kind: 'Backend', q: 'What do you check when a JWT comes in?', answer: ['First the **signature**, with an algorithm that I chose and not the one the token names. Then `exp`, so that it is not too old.', 'Then `iss` and `aud`: was it made by our login server, and for this API? A token for another app must not work here. Only then do I read who it is, and check what this person may do.'], checking: 'That you know more than the signature.', trap: 'Forgetting `aud`. Then a token for the newsletter also opens the bank.', next: 'What if the clocks of two servers differ? I allow a few seconds, and not more.' },
      { kind: 'Coding', q: 'Write a function that signs some facts, and one that checks them.', answer: ['I turn the header and the facts into Base64, join them with a dot, and make an HMAC over that text with the secret. That is the third part.', 'To check, I make the HMAC again and compare it in constant time. Only after that do I read the facts and look at the time.'], code: { name: 'by_hand.py', code: byHand }, checking: 'The order: first the seal, then the content. And that odd input gives “no” and not a crash.', trap: 'Comparing with `==`, or trusting the header.', next: 'Would you use this in a real app? No. I would use PyJWT or jose, because others have looked for the mistakes.' },
    ],
  },
  oauth: {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'Let Google say who it is',
        when: 'Use it when people should not need a new password for your app. It works the same way with Microsoft, GitLab and many others.',
        packages: ['express', 'jose'], check: google,
        setup: [{ cmd: 'npm install express jose', does: 'Add the packages' }, modules, { cmd: 'export CLIENT_ID=… CLIENT_SECRET=…', does: 'From the Google Cloud console. Allow http://localhost:3000/callback there' }, { cmd: 'node server.js', does: 'Start it, then open localhost:3000/login' }],
        files: [{ name: 'provider.js', code: providerJs }, { name: 'server.js', code: oauthServer }],
        notes: [
          '`state` proves that this answer belongs to a login that this browser began.',
          'PKCE: we send a hash first, and the real word later. A stolen code is worth nothing without that word.',
          '`nonce` ties the signed note to this one login, so an old note cannot be used again.',
          'After that, it is a normal session with a cookie. Google is not asked again.',
        ],
        mistake: 'Finding the user by email address. Addresses change, and can go to somebody else. Use `sub`, which stays the same for ever.',
      },
      {
        id: 'codes', tab: 'Two-step codes', title: 'The six numbers on your phone',
        when: 'Use this as a second step after the password. Then a stolen password alone opens nothing.',
        packages: [], only, check: 'Tested with the examples from the standard, RFC 6238.', setup: [{ cmd: 'python3 -c "import base64, secrets; print(base64.b32encode(secrets.token_bytes(20)).decode())"', does: 'Make a secret for one person. The phone gets it once, as a QR code' }],
        files: [{ name: 'codes.py', code: codes }],
        notes: ['Phone and server share a secret and a clock. So both can work out the same number, without the internet.', 'Keep the step that `check` gives back. A code must not work twice.', 'Six digits can be guessed. Allow only a few tries, and give people backup codes for a lost phone.', 'A **passkey** is better still: the phone signs a question from the server, and only for the real address. For that, use a tested package.'],
        mistake: 'Believing that these codes stop every trick. A false login page can ask for the code too, and use it at once. Passkeys stop that.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between OAuth and OpenID Connect?', answer: ['**OAuth** gives an app permission to do something for you, such as reading your calendar. It does not say who you are.', '**OpenID Connect** is a small layer on top. It adds the ID token, a signed note that says who logged in. “Sign in with Google” is OpenID Connect.'], checking: 'Permission against identity.', trap: 'Using an access token as proof of who somebody is. It may have been made for another app.', next: 'What is a scope? The list of things an app asks for. I ask for as little as I can.' },
      { kind: 'Backend', q: 'Walk me through “Sign in with Google”.', answer: ['I send the browser to Google with my client id, a `state` and a PKCE hash. The person logs in there and says yes. Google sends the browser back to me with a short **code**.', 'My server swaps that code for an ID token, straight from server to server, with my secret and the PKCE word. I check the signature, `iss`, `aud`, `exp` and `nonce`. Then I start my own session.'], checking: 'That the token does not travel through the address bar.', trap: 'Forgetting to check `state`, or believing the ID token without checking it.', next: 'Why a code, and not the token at once? Addresses end up in the history and in logs. A code is useless without the secret.' },
      { kind: 'Backend', q: 'What does `state` protect against?', answer: ['Without it, somebody can start a login with their own account, and send the last link to you. You click, and you are in **their** account without noticing. What you then save, they can read.', 'So I give each login a random `state`, tie it to the browser with a cookie, and accept only an answer that fits. And only once.'], checking: 'That you can tell the attack as a story.', trap: 'Comparing `state` with a list of all open logins, and not with the one of this browser.', next: 'And PKCE? It protects the code on its way. Today you use both.' },
      { kind: 'Backend', q: 'How would you make a login safer than a password?', answer: ['A second step, such as a code from an app. A text message is weaker, because a phone number can be taken over.', 'Better are **passkeys**. The private key stays on the phone or in a password manager. The browser uses it only on the right website, so a false login page gets nothing.'], checking: 'That you know which step still works against a false page.', trap: 'Forgetting how people get back in. A weak “I lost my phone” way makes the rest useless.', next: 'What does the server store for a passkey? Only a public key. If the database is stolen, nobody can log in with it.' },
    ],
  },
  'web-attacks': {
    examples: [
      {
        id: 'server', tab: 'Backend', title: 'A notice board that takes no orders',
        when: 'Read this before you put any form online. The three guards belong in every app that shows what people write.',
        packages: ['express'], check: 'The tests send a script, a form from another site and two SQL tricks. In Node, the SQLite module may print a warning that it is still new.',
        setup: [{ cmd: 'npm install express', does: 'Add Express. SQLite comes with Node' }, modules, { cmd: 'node server.js', does: 'Start it, then pin <script>alert(1)</script>' }],
        files: [{ name: 'server.js', code: attacksServer }],
        notes: [
          '**XSS:** `escape` turns `<` into `&lt;`. The browser shows the text and does not run it.',
          '**SQL injection:** the `?` keeps the query and the name apart. The name can say what it likes.',
          '**CSRF:** we take orders only from our own page. Also give your session cookie `SameSite=Lax`.',
          'The Content-Security-Policy is a second wall, for the day when somebody forgets the first.',
        ],
        mistake: 'Cleaning the text when you save it. You do not know yet where it will be shown. Save it as it is, and make it safe where it goes out.',
      },
      {
        id: 'react', tab: 'Frontend', title: 'What React does for you, and what not',
        when: 'Use this wherever people can write texts with formatting, or add links.',
        packages: ['react', 'dompurify'], setup: [{ cmd: 'npm install dompurify', does: 'Add the cleaner to your React app' }], files: [{ name: 'Note.jsx', code: noteJsx }],
        notes: ['Normal text in `{ }` is safe. React escapes it for you.', '`dangerouslySetInnerHTML` skips that. So the text goes through DOMPurify first.', 'A link can start with `javascript:`. Allow only `http` and `https`.'],
        mistake: 'Thinking that React makes XSS impossible. Raw HTML and links are the two doors that stay open.',
      },
      {
        id: 'sql', tab: 'See it happen', title: 'One name that opens the whole table',
        when: 'Run it once. After that, you will never again glue a query together.',
        packages: [], only, check: 'Tested with Python 3.14. It needs no packages.', setup: [{ cmd: 'python3 broken.py', does: 'See both answers. It only uses a table in memory' }],
        files: [{ name: 'broken.py', code: broken }],
        notes: ['The quote in the name ends the text. What follows is read as SQL.', '`1=1` is always true, so every row fits.', 'With `?`, the database gets the query first and the name later. It never mixes them.'],
        mistake: 'Removing quotes by hand. There is always a trick you did not think of. Let the database keep them apart.',
      },
    ],
    interview: [
      { kind: 'Warm-up', q: 'What is the difference between XSS and CSRF?', answer: ['With **XSS**, a stranger’s script runs **on my page**. It can do all that the person can do there.', 'With **CSRF**, nothing runs on my page. **Another** page makes the browser send me a request, and the cookie goes along by itself. Against XSS I escape the text. Against CSRF I check where the request came from.'], checking: 'Where the bad code runs in each case.', trap: 'Saying that a CSRF token helps against XSS. A script on my own page can simply read it.', next: 'Do you need CSRF protection with a token in the `Authorization` header? No, because the browser never adds that header by itself.' },
      { kind: 'Backend', q: 'How do you prevent SQL injection?', answer: ['The query and the values travel apart: `WHERE name = %s`, and the name as a second argument. The database never reads the name as SQL.', 'An ORM does this too, as long as I do not glue my own text into it. And the app’s database user gets only the rights it needs, so a mistake does less harm.'], checking: 'That you say parameters first, and not “I clean the input”.', trap: 'Using an f-string “only for this small query”.', next: 'What about a column name for sorting? That cannot be a parameter. I look it up in a fixed list of allowed names.' },
      { kind: 'Frontend', q: 'What does a Content-Security-Policy do?', answer: ['It is a header that tells the browser which scripts it may run, for example only files from my own site. Then a script that somebody sneaked into the text does nothing.', 'It is the second wall. The first is still to escape everything. I start with the report-only version, look at what it would block, and then turn it on.'], checking: 'That you do not use it in place of escaping.', trap: 'Adding `unsafe-inline` to make an old script work. That opens the door again.', next: 'And if you need one inline script? I give it a nonce, a random word that is new for every page.' },
      { kind: 'Backend', q: 'Somebody tries thousands of passwords on your login. What do you do?', answer: ['I count the failed tries for each account and for each address, and slow them down. The password hash is slow too. And I say only “wrong name or password”.', 'Often they use lists of passwords stolen elsewhere, one try for each account. So I also refuse passwords that are known to be stolen, and offer a second step or passkeys.'], checking: 'That you know both: many guesses for one person, and one guess for many people.', trap: 'Locking the account for ever after five tries. Then anybody can lock out anybody.', next: 'Where do you count? In Redis, because all servers must share the number.' },
    ],
  },
}
