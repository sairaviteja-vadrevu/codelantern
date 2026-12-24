// node check.js example.com
import { resolve4 } from 'node:dns/promises'
import tls from 'node:tls'

const name = process.argv[2] ?? 'example.com'

// Where does the name point, and how long may others remember it?
for (const { address, ttl } of await resolve4(name, { ttl: true })) {
  console.log(`${name} is ${address}, remembered for ${ttl} more seconds`)
}

// When does the certificate run out?
const socket = tls.connect({ host: name, port: 443, servername: name }, () => {
  const ends = new Date(socket.getPeerCertificate().valid_to)
  const days = Math.floor((ends - Date.now()) / 86_400_000)
  console.log(`The certificate has ${days} days left`)
  socket.end()
  if (days < 14) process.exitCode = 1 // lets a daily job raise the alarm
})
socket.on('error', (err) => {
  console.error(`No safe connection: ${err.message}`)
  process.exitCode = 1
})
