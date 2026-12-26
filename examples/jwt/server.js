import express from 'express'
import { hash, matches } from './passwords.js'
import { logOut, makeAccess, MONTH, newTicket, readAccess, useTicket } from './tokens.js'

const users = new Map([
  ['mira', { name: 'mira', role: 'pupil', password: await hash('letters-with-wings') }],
  ['alder', { name: 'alder', role: 'teacher', password: await hash('stars-over-moonwell') }],
])
const nobody = await hash('nobody has this password')

const app = express()
app.use(express.json())

const options = { path: '/session', httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' }
const ticketOf = (req) => /(?:^|; )ticket=([^;]*)/.exec(req.headers.cookie ?? '')?.[1] ?? ''
async function give(res, user, ticket) {
  res.cookie('ticket', ticket, { ...options, maxAge: MONTH }) // sent only to /session
  res.json({ access: await makeAccess(user) })
}

app.post('/session', async (req, res) => {
  const { name, password } = req.body ?? {}
  if (typeof name !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Send a name and a password' })
  }
  const user = users.get(name)
  const ok = await matches(password, user?.password ?? nobody)
  if (!user || !ok) return res.status(401).json({ error: 'Wrong name or password' })
  await give(res, user, newTicket(user))
})

app.post('/session/refresh', async (req, res) => {
  const done = useTicket(ticketOf(req))
  if (!done) return res.status(401).json({ error: 'Log in again' })
  await give(res, done.user, done.next)
})

app.delete('/session', (req, res) => {
  logOut(ticketOf(req))
  res.clearCookie('ticket', options).status(204).end()
})

// Any server that knows the secret can do this, without a database
async function loggedIn(req, res, next) {
  try {
    req.me = await readAccess((req.headers.authorization ?? '').replace(/^Bearer /, ''))
  } catch {
    return res.status(401).set('WWW-Authenticate', 'Bearer').json({ error: 'Log in first' })
  }
  next()
}

app.get('/tower', loggedIn, (req, res) => {
  if (req.me.role !== 'teacher') return res.status(403).json({ error: 'Not for you' })
  res.json({ spell: 'shine', for: req.me.sub })
})

app.listen(process.env.PORT ?? 3000)
