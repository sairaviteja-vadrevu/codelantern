import { WebSocketServer, WebSocket } from 'ws'

const server = new WebSocketServer({ port: process.env.PORT ?? 3000 })

server.on('connection', (socket) => {
  socket.on('error', console.error)

  socket.on('message', (data) => {
    const text = data.toString().slice(0, 500)

    // Pass it on to everyone who is still connected
    for (const client of server.clients) {
      if (client.readyState === WebSocket.OPEN) client.send(text)
    }
  })
})
