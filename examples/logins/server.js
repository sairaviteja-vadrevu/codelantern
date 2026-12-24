import express from 'express'
import session from 'express-session'
import { hash, matches } from './passwords.js'

// Use a database in a real app. This list is empty again after a restart.
const users = new Map([
  ['mira', { name: 'mira', role: 'pupil', password: await hash('letters-with-wings') }],
  ['alder', { name: 'alder', role: 'teacher', password: await hash('stars-over-moonwell') }],
])
const nobody = await hash('nobody has this password')

const app = express()
app.use(express.json())
app.use(session({
  secret: process.env.SESSION_SECRET ?? 'only-for-your-own-computer',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // scripts on the page cannot read the badge
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // HTTPS only
    maxAge: 60 * 60 * 1000, // one hour
  },
}))

app.post('/login', async (req, res) => {
  const { name, password } = req.body ?? {}
  if (typeof name !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Send a name and a password' })
  }
  const user = users.get(name)
  // Grind something even for an unknown name, so the time gives nothing away
  const ok = await matches(password, user?.password ?? nobody)
  if (!user || !ok) return res.status(401).json({ error: 'Wrong name or password' })

  await new Promise((done, fail) => req.session.regenerate((e) => (e ? fail(e) : done())))
  req.session.user = { name: user.name, role: user.role } // a new badge
  res.json(req.session.user)
})

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.status(204).end()) // the badge stops working
})

// Who are you?
const loggedIn = (req, res, next) =>
  req.session.user ? next() : res.status(401).json({ error: 'Log in first' })
// Are you allowed?
const only = (role) => (req, res, next) =>
  req.session.user.role === role ? next() : res.status(403).json({ error: 'Not for you' })

app.get('/me', loggedIn, (req, res) => res.json(req.session.user))
app.get('/tower', loggedIn, only('teacher'), (req, res) => res.json({ spell: 'shine' }))

app.listen(process.env.PORT ?? 3000)
