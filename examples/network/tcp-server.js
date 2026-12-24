import net from 'node:net'

const server = net.createServer((socket) => {
  socket.setEncoding('utf8')
  let waiting = ''

  socket.on('data', (piece) => {
    // TCP delivers every letter in order, but it may cut the text anywhere.
    // So collect the pieces until a whole line has arrived.
    waiting += piece
    const lines = waiting.split('\n')
    waiting = lines.pop() // the last part may be unfinished

    for (const line of lines) socket.write(`You said: ${line}\n`)
  })

  socket.on('error', (err) => console.error(err.message))
})

server.listen(process.env.PORT ?? 4000)
