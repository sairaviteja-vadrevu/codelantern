// Keeps one connection open, and opens a new one if it drops
export function openChat(url, onMessage) {
  let socket
  let tries = 0
  let timer
  let closed = false

  function connect() {
    socket = new WebSocket(url)
    socket.onopen = () => { tries = 0 }
    socket.onmessage = (event) => onMessage(event.data)
    socket.onclose = () => {
      if (closed) return
      // Wait 1s, then 2s, 4s and so on, up to 30s
      const wait = Math.min(1000 * 2 ** tries++, 30_000)
      timer = setTimeout(connect, wait)
    }
  }
  connect()

  return {
    send(text) {
      if (socket.readyState !== WebSocket.OPEN) return false
      socket.send(text)
      return true
    },
    close() {
      closed = true
      clearTimeout(timer)
      socket.close()
    },
  }
}
