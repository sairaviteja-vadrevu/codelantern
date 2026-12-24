// Does `work` for every item, but never more than `limit` at once
export async function mapLimit(items, limit, work) {
  const results = []
  let next = 0

  async function worker() {
    while (next < items.length) {
      const i = next++
      results[i] = await work(items[i])
    }
  }

  await Promise.all(Array.from({ length: limit }, worker))
  return results
}
