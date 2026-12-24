// .env.development   VITE_API_URL=http://localhost:3000
// .env.production    VITE_API_URL=https://api.shop.example
const API = import.meta.env.VITE_API_URL

export async function api(path, options = {}) {
  const res = await fetch(API + path, {
    ...options,
    credentials: 'include', // send the session cookie to the API too
  })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res.json()
}
