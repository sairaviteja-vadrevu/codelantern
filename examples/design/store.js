// Stands in for your real database, so the example runs on its own
const links = new Map()

export async function saveLink(code, url) {
  links.set(code, { url, clicks: 0 })
}

export async function findLink(code) {
  return links.get(code)?.url
}

export async function addClicks(batch) {
  for (const [code, n] of batch) links.get(code).clicks += n
  console.log('Saved clicks:', Object.fromEntries(batch))
}
