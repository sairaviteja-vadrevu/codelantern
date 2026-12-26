import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const run = promisify(scrypt)
// Slow on purpose, so guessing millions of passwords takes far too long
const grind = (password, salt) => run(password, salt, 32, { N: 2 ** 17, maxmem: 2 ** 28 })

// The salt makes two people with the same password get different dust
export async function hash(password) {
  const salt = randomBytes(16)
  const dust = await grind(password, salt)
  return `${salt.toString('hex')}:${dust.toString('hex')}`
}

export async function matches(password, saved) {
  const [salt, dust] = saved.split(':').map((part) => Buffer.from(part, 'hex'))
  return timingSafeEqual(await grind(password, salt), dust)
}
