import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { jwtVerify, SignJWT } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET) // long and random, and never in Git
const us = 'moonwell', api = 'moonwell-api'
export const MONTH = 30 * 24 * 60 * 60 * 1000

// Use a database in a real app. We keep only a hash, so a stolen list is useless.
const tickets = new Map()
const dust = (ticket) => createHash('sha256').update(ticket).digest('hex')

export const makeAccess = (user) =>
  new SignJWT({ role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(user.name)
    .setIssuer(us)
    .setAudience(api)
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(secret)

export async function readAccess(token) {
  // We say which algorithm is allowed. Never let the token decide that.
  const { payload } = await jwtVerify(token, secret, {
    algorithms: ['HS256'], issuer: us, audience: api, requiredClaims: ['exp', 'sub'],
  })
  return payload
}

export function newTicket(user, login = randomUUID()) {
  const ticket = randomBytes(32).toString('base64url')
  tickets.set(dust(ticket), { user, login, until: Date.now() + MONTH, used: false })
  return ticket
}

function endLogin(login) {
  for (const [key, t] of tickets) if (t.login === login) tickets.delete(key)
}

/** A ticket works once. Gives back the user and the next ticket, or null. */
export function useTicket(ticket) {
  const found = tickets.get(dust(ticket))
  if (!found || found.until < Date.now()) return null
  if (found.used) {
    endLogin(found.login) // somebody has a copy, so nobody may go on
    return null
  }
  found.used = true
  return { user: found.user, next: newTicket(found.user, found.login) }
}

export function logOut(ticket) {
  const found = tickets.get(dust(ticket))
  if (found) endLogin(found.login)
}
