import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { Client } from 'ssh2'

// Runs one command on a server and gives back what it printed
export async function run(command, { host, port = 22, username, keyFile, fingerprint }) {
  const privateKey = await readFile(keyFile)

  return new Promise((resolve, reject) => {
    const ssh = new Client()

    ssh.on('ready', () => {
      ssh.exec(command, (err, stream) => {
        if (err) return reject(err)
        let out = ''
        let problems = ''
        stream.on('data', (piece) => { out += piece })
        stream.stderr.on('data', (piece) => { problems += piece })
        stream.on('close', (code) => {
          ssh.end()
          if (code === 0) resolve(out)
          else reject(new Error(`Exit code ${code}: ${problems}`))
        })
      })
    })
    ssh.on('error', reject)

    ssh.connect({
      host, port, username, privateKey,
      // Without this check, you could be talking to an impostor
      hostVerifier: (key) => {
        const seen = createHash('sha256').update(key).digest('base64').replace(/=+$/, '')
        return `SHA256:${seen}` === fingerprint
      },
    })
  })
}
