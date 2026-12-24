// No server to look after. The platform runs this when a request arrives.
export default {
  async fetch(request) {
    const url = new URL(request.url)

    if (url.pathname === '/api/hello') {
      const name = url.searchParams.get('name') ?? 'stranger'
      return Response.json({ message: `Hello ${name}` })
    }
    return new Response('Not found', { status: 404 })
  },
}
